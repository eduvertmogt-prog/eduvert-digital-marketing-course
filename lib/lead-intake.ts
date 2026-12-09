/**
 * The two-step lead form (components/lead-form) on its way to the EduVert CRM. Server side; used by POST /api/lead.
 *
 * Plain words: step 1 (name and WhatsApp number) is saved at once, so a visitor who stops there is still a lead, but it
 * waits STEP_ONE_HOLD_MINUTES before going to the CRM. Step 2 (the answers) fills in that same saved enquiry and sends it
 * straight away, so the CRM normally receives one complete enquiry, and the visitor's WhatsApp message can carry the
 * CRM's reference. If the visitor stops after step 1, the scheduled send delivers the name and number alone, marked as
 * not finished. If step 2 comes in after step 1 has already gone, it goes as a second enquiry that names step 1, and the
 * CRM adds it to step 1's case (whichever of the two reaches it first).
 * Tech words: rows live in crm_outbox like every other enquiry (lib/crm-outbox.ts), so retries, the queue report and
 * the drain work unchanged; holding is only a later next_attempt_at. Step 2 rewrites a row only while the CRM has never
 * been asked for it (attempts = 0), so a reply lost in transit can never hide the answers behind a "duplicate".
 *
 * The same file is used by both EduVert websites.
 */
import type { Answers, LeadFormContent, Question } from "../components/lead-form/lead-form";
import { cleanAttribution, drainOutbox, type CrmTarget, type OutboxSql } from "./crm-outbox";
import { normalizeIndianMobile } from "./enquiry-contact";

export const LEAD_FORM_ID = "lead-form";
export const LEAD_FORM_VERSION = "2026-12";
/** The note under step 1: the details are used to contact the visitor, even if they don't finish step 2. */
export const LEAD_CONSENT_VERSION = "lead-form-v1";
/** How long a step 1 waits for its step 2 before it is sent on its own. */
export const STEP_ONE_HOLD_MINUTES = 15;

export type LeadProgram = { kind: "course" | "destination"; slug: string; label: string };

/** What differs between the two websites. */
export type LeadSite = {
  site: "dm" | "sa";
  /** How the CRM names this kind of enquiry ("free_demo", "counselling"). */
  intent: string;
  content: LeadFormContent;
  /** The course or destination the CRM files the case under (the first one chosen), if any. */
  program: (answers: Answers) => LeadProgram | null;
  /** The intake as text, if the site asks for one. */
  intake?: (answers: Answers) => string | null;
};

export type LeadRequest = {
  step: 1 | 2;
  /** One per filled-in form, made by the browser; steps 1 and 2 share it. */
  attemptId: string;
  name: string;
  /** "+91XXXXXXXXXX". */
  phone: string;
  answers: Answers;
  /**
   * Step 1: what the form already had chosen before the visitor reached the questions (the country of the page they
   * are on, a country picked on the landing page, the course of a course page). It only files the case under that
   * country or course; it is never reported as their answer.
   */
  context: Answers;
  attribution: Record<string, string>;
  /** What the visitor asked about elsewhere on the page (the budget guide's "Plan around ₹X"), if anything. */
  note: string;
};

export type LeadField = "fullName" | "whatsapp" | "answers";
export type LeadCheck = { ok: true; lead: LeadRequest } | { ok: false; error: string; field?: LeadField };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const RETRY = "Please check the form and try again.";

/** Checks a request the way the form does (the form checks first; this is the server's own guarantee). */
export function parseLead(body: unknown, site: LeadSite): LeadCheck {
  if (!body || typeof body !== "object" || Array.isArray(body)) return { ok: false, error: RETRY };
  const b = body as Record<string, unknown>;
  const step = b.step === 1 || b.step === 2 ? b.step : null;
  const attemptId = typeof b.attemptId === "string" && UUID.test(b.attemptId) ? b.attemptId.toLowerCase() : null;
  if (!step || !attemptId) return { ok: false, error: RETRY };

  const name = typeof b.fullName === "string" ? b.fullName.trim().replace(/\s+/g, " ") : "";
  if (name.length < 2 || name.length > 120) return { ok: false, error: "Enter your full name.", field: "fullName" };
  const phone = normalizeIndianMobile(b.whatsapp);
  if (!phone) return { ok: false, error: "Enter a 10-digit WhatsApp number.", field: "whatsapp" };

  const answers: Answers = {};
  const context: Answers = {};
  const raw = b.answers && typeof b.answers === "object" && !Array.isArray(b.answers) ? (b.answers as Record<string, unknown>) : {};
  if (step === 1) {
    for (const question of site.content.questions) {
      const picked = pickedFor(question, raw[question.key]);
      if (picked) context[question.key] = picked;
    }
  }
  if (step === 2) {
    for (const question of site.content.questions) {
      const picked = pickedFor(question, raw[question.key]);
      if (!picked) return { ok: false, error: question.missing, field: "answers" };
      answers[question.key] = picked;
    }
  }
  const note = typeof b.note === "string" ? b.note.trim().replace(/\s+/g, " ").slice(0, 300) : "";
  return { ok: true, lead: { step, attemptId, name, phone, answers, context, attribution: cleanAttribution(b.attribution), note } };
}

/** The answers chosen for one question, if they are a valid choice: known options, one unless several are allowed. */
function pickedFor(question: Question, raw: unknown): string[] | null {
  if (!Array.isArray(raw) || raw.length === 0) return null;
  const picked = [...new Set(raw.filter((value): value is string => typeof value === "string"))];
  if (picked.length !== raw.length || picked.some((value) => !question.options.some((option) => option.value === value))) return null;
  if (!question.multiple && picked.length > 1) return null;
  if (question.alone && picked.includes(question.alone) && picked.length > 1) return null;
  return picked;
}

/** Each question with the answers chosen, worded as the visitor saw them (for the CRM's case page). */
export function answerLines(content: LeadFormContent, answers: Answers): { question: string; answer: string }[] {
  return content.questions
    .filter((question) => (answers[question.key] ?? []).length > 0)
    .map((question) => ({
      question: question.label,
      answer: answers[question.key].map((value) => question.options.find((option) => option.value === value)?.label ?? value).join(", "),
    }));
}

/** The answer value every question uses for "Not sure yet". */
const NOT_SURE = "not-sure";

/** The first real choice for a question ("Not sure yet" skipped), with its label. */
export function firstChoice(content: LeadFormContent, answers: Answers, key: string): { value: string; label: string } | null {
  const question = content.questions.find((item) => item.key === key);
  const value = (answers[key] ?? []).find((item) => item !== NOT_SURE && item !== question?.alone);
  const option = question?.options.find((item) => item.value === value);
  return option ? { value: option.value, label: option.label } : null;
}

/**
 * The enquiry as the CRM receives it (see the CRM's lib/intake/validate.ts). Step 1 alone has no answers, but is filed
 * under the country or course its page had already chosen. A step 2 saved
 * under its own ID (step 1 had already gone) names step 1 in continuesSubmissionId.
 */
export function leadPayload(lead: LeadRequest, site: LeadSite, submissionId: string, submittedAt: string): Record<string, unknown> {
  const complete = lead.step === 2;
  return {
    site: site.site,
    submissionId,
    formId: LEAD_FORM_ID,
    formVersion: LEAD_FORM_VERSION,
    intent: site.intent,
    submittedAt,
    contact: { name: lead.name, phone: lead.phone },
    // Step 1 alone: filed under the country or course the page had chosen, if any (lead.context).
    program: site.program(complete ? lead.answers : lead.context),
    intake: complete ? (site.intake?.(lead.answers) ?? null) : null,
    answers: complete ? answerLines(site.content, lead.answers) : null,
    formComplete: complete,
    ...(submissionId !== lead.attemptId ? { continuesSubmissionId: lead.attemptId } : {}),
    message: lead.note ? `I'd like to talk about: ${lead.note}` : null,
    attribution: lead.attribution,
    consent: { given: true, textVersion: LEAD_CONSENT_VERSION },
  };
}

/**
 * Saves one step in the outbox and returns the submission ID it was saved under. Step 1: held for STEP_ONE_HOLD_MINUTES
 * (saving step 1 again, after the visitor went back to fix it, replaces it). Step 2: replaces the held step 1 and is due
 * at once; when step 1 has already gone to the CRM (or been tried), step 2 is saved as an enquiry of its own.
 */
export async function saveLead(sql: OutboxSql, lead: LeadRequest, site: LeadSite, now = new Date()): Promise<string> {
  const payload = (id: string) => JSON.stringify(leadPayload(lead, site, id, now.toISOString()));
  const untouched = `crm_outbox.status = 'pending' and crm_outbox.attempts = 0 and (crm_outbox.lease_until is null or crm_outbox.lease_until < now())`;
  if (lead.step === 1) {
    await sql(
      `insert into crm_outbox (submission_id, payload, next_attempt_at) values ($1::uuid, $2::jsonb, now() + make_interval(mins => $3))
       on conflict (submission_id) do update set payload = excluded.payload where ${untouched}`,
      [lead.attemptId, payload(lead.attemptId), STEP_ONE_HOLD_MINUTES],
    );
    return lead.attemptId;
  }
  const replaced = await sql(
    `update crm_outbox set payload = $2::jsonb, next_attempt_at = now() where submission_id = $1::uuid and ${untouched} returning submission_id`,
    [lead.attemptId, payload(lead.attemptId)],
  );
  if (replaced.length) return lead.attemptId;
  const fresh = await sql(
    `insert into crm_outbox (submission_id, payload) values ($1::uuid, $2::jsonb) on conflict (submission_id) do nothing returning submission_id`,
    [lead.attemptId, payload(lead.attemptId)],
  );
  if (fresh.length) return lead.attemptId;
  // Step 2 already saved under this ID (its answer was lost on the way back, and the visitor pressed Submit again):
  // nothing new to send.
  const [saved] = await sql(`select payload->>'formComplete' as complete from crm_outbox where submission_id = $1::uuid`, [lead.attemptId]);
  if (saved?.complete === "true") return lead.attemptId;
  // Step 1 is already with the CRM: step 2 goes as its own enquiry, under an ID fixed by the form's, so pressing Submit
  // twice still saves it once.
  const followUp = await followUpId(lead.attemptId);
  await sql(
    `insert into crm_outbox (submission_id, payload) values ($1::uuid, $2::jsonb)
     on conflict (submission_id) do update set payload = excluded.payload, next_attempt_at = now() where ${untouched}`,
    [followUp, payload(followUp)],
  );
  return followUp;
}

/** A UUID derived from the form's ID, for a step 2 sent separately from its step 1. */
export async function followUpId(attemptId: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`eduvert-lead-step-2:${attemptId}`));
  const hex = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-5${hex.slice(13, 16)}-${((parseInt(hex[16], 16) & 3) | 8).toString(16)}${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}

/**
 * Sends a just-finished form now, waiting at most a few seconds, and returns the CRM's case reference if it came back
 * in time. Never throws: anything not sent stays in the outbox and is retried as usual.
 */
export async function sendNow(sql: OutboxSql, target: CrmTarget | null, submissionId: string, timeoutMs = 4000): Promise<string | null> {
  try {
    await drainOutbox(sql, target, { submissionId, limit: 1, timeoutMs });
    const [row] = await sql(`select crm_reference from crm_outbox where submission_id = $1::uuid`, [submissionId]);
    const reference = row?.crm_reference;
    return typeof reference === "string" && reference ? reference : null;
  } catch {
    return null;
  }
}

/**
 * Handles POST /api/lead once the site has its database and CRM settings. Answers 400 with the field to fix, or
 * 200 with the CRM reference (step 2, when the CRM answered in time). `later` runs after the answer has gone: it sends
 * anything else that is due, such as a step 1 whose wait is over.
 */
export async function receiveLead(
  body: unknown,
  site: LeadSite,
  deps: { sql: OutboxSql; target: CrmTarget | null; later: (task: () => Promise<unknown>) => void },
): Promise<{ status: number; body: Record<string, unknown> }> {
  const checked = parseLead(body, site);
  if (!checked.ok) return { status: 400, body: { ok: false, error: checked.error, ...(checked.field ? { field: checked.field } : {}) } };
  const submissionId = await saveLead(deps.sql, checked.lead, site);
  const reference = checked.lead.step === 2 ? await sendNow(deps.sql, deps.target, submissionId) : null;
  deps.later(() => drainOutbox(deps.sql, deps.target, { limit: 5, timeoutMs: 3000 }).catch(() => null));
  return { status: 200, body: { ok: true, ...(reference ? { reference } : {}) } };
}
