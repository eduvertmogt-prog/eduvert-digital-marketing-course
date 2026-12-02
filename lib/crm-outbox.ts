/**
 * Sends website enquiries to the EduVert CRM without ever losing one.
 *
 * The enquiry route saves the enquiry AND an outbox row in one database statement and answers the visitor; sending is
 * started only after that answer, in the background (the platform's after()/waitUntil), so the visitor never waits on
 * the CRM. Anything not yet accepted by the CRM stays in `crm_outbox` and is retried with backoff by
 * drainOutbox() (after later enquiries, and from the scheduled drain endpoint). The submission ID travels with every
 * attempt, so a retry after a lost reply is recognised by the CRM as the same enquiry and never duplicated.
 *
 * Self-contained on purpose (Web Crypto and fetch only): it runs in the Cloudflare Worker and in Node tests alike, and
 * the same file is used by both EduVert websites.
 */

export type OutboxSql = (text: string, params?: unknown[]) => Promise<Record<string, unknown>[]>;
export type CrmTarget = { url: string; site: "dm" | "sa"; secret: string };
export type SendResult = { kind: "sent" | "retry" | "rejected"; status: number | null; outcome: string; reference?: string };
export type QueueReport = { pending: number; oldestPendingAt: string | null; rejected: number; lastError: string | null; reported: boolean };
export type DrainResult = { sent: number; retried: number; rejected: number };

/** Waits after the 1st, 2nd, ... failed attempt. After the last, every 6 hours until it goes through. */
export const RETRY_DELAYS_SECONDS = [60, 300, 900, 3600, 21600];

export function retryDelaySeconds(attempts: number): number {
  return RETRY_DELAYS_SECONDS[Math.min(Math.max(attempts, 1), RETRY_DELAYS_SECONDS.length) - 1];
}

/** The CRM target from the environment, or null while the CRM is not configured (rows then wait, unsent). */
export function crmTargetFromEnv(site: "dm" | "sa", env: Record<string, string | undefined>): CrmTarget | null {
  const url = env.CRM_INTAKE_URL?.trim() ?? "";
  const secret = env.CRM_INTAKE_SECRET?.trim() ?? "";
  if (!/^https?:\/\//.test(url) || secret.length < 32) return null;
  return { url, site, secret };
}

export async function signBody(secret: string, timestamp: string, body: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(`${timestamp}.${body}`));
  return Array.from(new Uint8Array(signature), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

/**
 * One signed attempt. 200/201: accepted (new, or already received). 202: received but held by the CRM for a manager to
 * correct (it is in the CRM's "Needs correction" queue, so it is delivered and never resent). 400/413/422: the CRM will
 * never accept this body, so retrying is pointless and a person must look. Anything else, including no answer: try
 * again later.
 */
export async function sendToCrm(
  target: CrmTarget,
  payload: Record<string, unknown>,
  options: { fetchImpl?: typeof fetch; timeoutMs?: number; now?: number } = {},
): Promise<SendResult> {
  const body = JSON.stringify(payload);
  const timestamp = String(options.now ?? Date.now());
  const signature = await signBody(target.secret, timestamp, body);
  let response: Response;
  try {
    response = await (options.fetchImpl ?? fetch)(target.url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-eduvert-site": target.site,
        "x-eduvert-timestamp": timestamp,
        "x-eduvert-signature": signature,
        "idempotency-key": String(payload.submissionId),
      },
      body,
      signal: AbortSignal.timeout(options.timeoutMs ?? 8000),
    });
  } catch (error) {
    const name = error instanceof Error ? error.name : "";
    return { kind: "retry", status: null, outcome: name === "TimeoutError" ? "timeout" : "network" };
  }
  const reply = (await response.json().catch(() => null)) as { outcome?: string; reference?: string; field?: string } | null;
  const outcome = [reply?.outcome ?? `http_${response.status}`, reply?.field].filter(Boolean).join(":").slice(0, 120);
  if (response.status === 200 || response.status === 201 || response.status === 202) return { kind: "sent", status: response.status, outcome, reference: reply?.reference };
  if (response.status === 400 || response.status === 413 || response.status === 422) return { kind: "rejected", status: response.status, outcome };
  return { kind: "retry", status: response.status, outcome };
}

/**
 * Sends due rows (all pending rows whose time has come, oldest first, or one row by submission ID). Each row is leased
 * for two minutes in the same statement that selects it, so two drains running at once never send the same row; a
 * drain that dies mid-send leaves the lease to expire and the row is picked up again.
 */
export async function drainOutbox(
  sql: OutboxSql,
  target: CrmTarget | null,
  options: { limit?: number; submissionId?: string; fetchImpl?: typeof fetch; timeoutMs?: number } = {},
): Promise<DrainResult> {
  const result: DrainResult = { sent: 0, retried: 0, rejected: 0 };
  if (!target) return result;
  const rows = await sql(
    `update crm_outbox set lease_until = now() + interval '2 minutes', attempts = attempts + 1
     where submission_id in (
       select submission_id from crm_outbox
       where status = 'pending' and next_attempt_at <= now() and (lease_until is null or lease_until < now())
         and ($2::uuid is null or submission_id = $2::uuid)
       order by created_at
       limit $1
       for update skip locked
     )
     returning submission_id::text as submission_id, payload, attempts`,
    [Math.max(1, Math.min(options.limit ?? 10, 50)), options.submissionId ?? null],
  );
  for (const row of rows) {
    const payload = typeof row.payload === "string" ? (JSON.parse(row.payload) as Record<string, unknown>) : (row.payload as Record<string, unknown>);
    const sent = await sendToCrm(target, payload, { fetchImpl: options.fetchImpl, timeoutMs: options.timeoutMs });
    if (sent.kind === "sent") {
      result.sent += 1;
      await sql(
        `update crm_outbox set status = 'sent', sent_at = now(), lease_until = null, last_status = $2, last_error = null,
           crm_outcome = $3, crm_reference = $4 where submission_id = $1::uuid`,
        [row.submission_id, sent.status, sent.outcome, sent.reference ?? null],
      );
    } else if (sent.kind === "rejected") {
      result.rejected += 1;
      await sql(
        `update crm_outbox set status = 'rejected', lease_until = null, last_status = $2, last_error = $3 where submission_id = $1::uuid`,
        [row.submission_id, sent.status, sent.outcome],
      );
    } else {
      result.retried += 1;
      await sql(
        `update crm_outbox set lease_until = null, last_status = $2, last_error = $3,
           next_attempt_at = now() + make_interval(secs => $4) where submission_id = $1::uuid`,
        [row.submission_id, sent.status, sent.outcome, retryDelaySeconds(Number(row.attempts))],
      );
    }
  }
  return result;
}

/**
 * Sends one enquiry that has just been saved and, when the CRM answered, a few older ones still waiting. Meant to run
 * after the visitor has had their answer (the route hands it to after()/waitUntil), so it never delays them. Never
 * throws: whatever is not sent stays in the outbox for the scheduled drain, with the usual retries.
 */
export async function sendSavedEnquiry(
  sql: OutboxSql,
  target: CrmTarget | null,
  submissionId: string,
  options: { fetchImpl?: typeof fetch; timeoutMs?: number } = {},
): Promise<void> {
  try {
    const timeoutMs = options.timeoutMs ?? 3000;
    const now = await drainOutbox(sql, target, { submissionId, limit: 1, timeoutMs, fetchImpl: options.fetchImpl });
    if (now.sent) await drainOutbox(sql, target, { limit: 5, timeoutMs, fetchImpl: options.fetchImpl });
  } catch {
    // The outbox keeps it; the scheduled drain sends it later.
  }
}

/* Attribution sent by the browser: only these keys, each at most 500 characters. */
export const ATTRIBUTION_KEYS = ["page_url", "referrer", "cta", "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "utm_id", "gclid", "gbraid", "wbraid", "fbclid", "fbp", "fbc"] as const;

export function cleanAttribution(raw: unknown): Record<string, string> {
  const out: Record<string, string> = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
  for (const key of ATTRIBUTION_KEYS) {
    const value = (raw as Record<string, unknown>)[key];
    if (typeof value === "string" && value.trim()) out[key] = value.trim().slice(0, 500);
  }
  return out;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The browser's submission ID when it is a UUID, otherwise a fresh one (an old page without the new script). */
export function submissionIdFrom(raw: unknown): string {
  return typeof raw === "string" && UUID.test(raw.trim()) ? raw.trim().toLowerCase() : crypto.randomUUID();
}

/** The queue-status endpoint sits next to the submissions endpoint: …/api/intake/v1/queue-status. */
export function queueStatusUrl(intakeUrl: string): string {
  return intakeUrl.replace(/\/submissions\/?$/, "/queue-status");
}

/**
 * Tells the CRM how this site's queue looks: how many enquiries are waiting, since when, how many were refused, and the
 * last error. The CRM shows staff a warning when one waits too long or when the site stops reporting, so a stuck
 * enquiry is never retried silently. Best effort: a failed report changes nothing here.
 */
export async function reportQueueStatus(
  sql: OutboxSql,
  target: CrmTarget | null,
  options: { fetchImpl?: typeof fetch; timeoutMs?: number } = {},
): Promise<QueueReport> {
  // A refused enquiry that a person has looked at and resolved (resolve-rejected script) keeps its record but is no
  // longer reported, so the CRM's warning clears once every refused enquiry has been dealt with.
  const [row] = await sql(
    `select count(*) filter (where status = 'pending')::int as pending,
       min(created_at) filter (where status = 'pending') as oldest,
       count(*) filter (where status = 'rejected' and resolved_at is null)::int as rejected,
       (select last_error from crm_outbox
         where (status = 'pending' or (status = 'rejected' and resolved_at is null)) and last_error is not null
         order by created_at desc limit 1) as last_error
     from crm_outbox`,
  );
  const oldest = row?.oldest == null ? null : new Date(String(row.oldest)).toISOString();
  const report: QueueReport = { pending: Number(row?.pending ?? 0), oldestPendingAt: oldest, rejected: Number(row?.rejected ?? 0), lastError: row?.last_error ? String(row.last_error).slice(0, 200) : null, reported: false };
  if (!target) return report;
  const body = JSON.stringify({ site: target.site, pending: report.pending, oldestPendingAt: report.oldestPendingAt, rejected: report.rejected, lastError: report.lastError });
  const timestamp = String(Date.now());
  try {
    const response = await (options.fetchImpl ?? fetch)(queueStatusUrl(target.url), {
      method: "POST",
      headers: { "content-type": "application/json", "x-eduvert-site": target.site, "x-eduvert-timestamp": timestamp, "x-eduvert-signature": await signBody(target.secret, timestamp, body) },
      body,
      signal: AbortSignal.timeout(options.timeoutMs ?? 5000),
    });
    report.reported = response.ok;
  } catch {
    report.reported = false;
  }
  return report;
}

export type ResolveResult =
  | { done: true; submissionId: string; lastStatus: number | null; lastError: string | null; createdAt: string; resolvedAt: string }
  | { done: false; reason: "invalid_id" | "reason_too_short" | "not_found" | "not_rejected" | "already_resolved"; status?: string; resolvedAt?: string; note?: string };

/**
 * Marks one refused (rejected) enquiry as resolved, with the reason a person gives (at least 3 characters). The record
 * and its original refusal stay as they were; only resolved_at and resolution_note are set. Nothing is deleted, and an
 * enquiry already resolved is left alone. Resolved enquiries are no longer counted in the queue-status report.
 */
export async function resolveRejected(sql: OutboxSql, submissionId: string, reason: string): Promise<ResolveResult> {
  const id = submissionId.trim().toLowerCase();
  const note = reason.trim();
  if (!UUID.test(id)) return { done: false, reason: "invalid_id" };
  if (note.length < 3) return { done: false, reason: "reason_too_short" };
  const [updated] = await sql(
    `update crm_outbox set resolved_at = now(), resolution_note = $2
     where submission_id = $1::uuid and status = 'rejected' and resolved_at is null
     returning submission_id::text as submission_id, last_status, last_error, created_at, resolved_at`,
    [id, note.slice(0, 1000)],
  );
  if (updated) {
    return {
      done: true,
      submissionId: String(updated.submission_id),
      lastStatus: updated.last_status == null ? null : Number(updated.last_status),
      lastError: updated.last_error == null ? null : String(updated.last_error),
      createdAt: new Date(String(updated.created_at)).toISOString(),
      resolvedAt: new Date(String(updated.resolved_at)).toISOString(),
    };
  }
  const [existing] = await sql(
    `select status, resolved_at, resolution_note from crm_outbox where submission_id = $1::uuid`,
    [id],
  );
  if (!existing) return { done: false, reason: "not_found" };
  if (existing.status !== "rejected") return { done: false, reason: "not_rejected", status: String(existing.status) };
  return {
    done: false,
    reason: "already_resolved",
    resolvedAt: existing.resolved_at == null ? undefined : new Date(String(existing.resolved_at)).toISOString(),
    note: existing.resolution_note == null ? undefined : String(existing.resolution_note),
  };
}
