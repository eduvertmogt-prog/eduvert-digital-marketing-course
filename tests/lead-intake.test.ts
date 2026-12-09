import assert from "node:assert/strict"
import { test } from "node:test"
import type { OutboxSql } from "../lib/crm-outbox.ts"
import { followUpId, leadPayload, parseLead, saveLead, STEP_ONE_HOLD_MINUTES } from "../lib/lead-intake.ts"
import { leadSite } from "../lib/lead-site.ts"

const attemptId = "6f1c2b0e-3d4a-4b5c-8d6e-7f8091a2b3c4"
const stepTwo = {
  step: 2,
  attemptId,
  fullName: "  Asha   Rao ",
  whatsapp: "+91 98765 43210",
  answers: { profile: ["working"], courses: ["not-sure"], mode: ["online"], start: ["1-3-months"] },
  attribution: { page_url: "/sem-course", utm_source: "google", cta: "Book a Demo Session", junk: "dropped" },
}

function fakeSql(answers: Record<string, unknown>[][]) {
  const seen: { text: string; params: unknown[] }[] = []
  const sql: OutboxSql = async (text, params = []) => {
    seen.push({ text, params })
    return (answers.shift() ?? []) as Record<string, unknown>[]
  }
  return { sql, seen }
}

test("step 1 needs only a name and an Indian WhatsApp number", () => {
  const ok = parseLead({ step: 1, attemptId, fullName: "Asha", whatsapp: "098765 43210" }, leadSite)
  assert.ok(ok.ok && ok.lead.phone === "+919876543210" && Object.keys(ok.lead.answers).length === 0)
  assert.deepEqual(parseLead({ step: 1, attemptId, fullName: "A", whatsapp: "9876543210" }, leadSite), { ok: false, error: "Enter your full name.", field: "fullName" })
  assert.deepEqual(parseLead({ step: 1, attemptId, fullName: "Asha", whatsapp: "12345" }, leadSite), { ok: false, error: "Enter a 10-digit WhatsApp number.", field: "whatsapp" })
  assert.equal(parseLead({ step: 1, attemptId: "nope", fullName: "Asha", whatsapp: "9876543210" }, leadSite).ok, false)
})

test("step 2 needs every question answered with the form's own choices", () => {
  assert.ok(parseLead(stepTwo, leadSite).ok)
  const missing = parseLead({ ...stepTwo, answers: { ...stepTwo.answers, mode: [] } }, leadSite)
  assert.deepEqual(missing, { ok: false, error: "Choose how you'd like to learn.", field: "answers" })
  assert.equal(parseLead({ ...stepTwo, answers: { ...stepTwo.answers, mode: ["online", "classroom"] } }, leadSite).ok, false, "one answer only")
  assert.equal(parseLead({ ...stepTwo, answers: { ...stepTwo.answers, courses: ["sem-course", "not-sure"] } }, leadSite).ok, false, "not sure stands alone")
  assert.equal(parseLead({ ...stepTwo, answers: { ...stepTwo.answers, courses: ["made-up"] } }, leadSite).ok, false, "unknown course")
})

test("the CRM gets the answers as worded on the form, filed under the first course ticked", () => {
  const checked = parseLead({ ...stepTwo, answers: { ...stepTwo.answers, courses: ["sem-course", "smm-course"] } }, leadSite)
  assert.ok(checked.ok)
  const payload = leadPayload(checked.lead, leadSite, attemptId, "2026-12-09T10:00:00.000Z")
  assert.deepEqual(payload.program, { kind: "course", slug: "sem-course", label: "SEM & Performance Marketing" })
  assert.deepEqual(payload.contact, { name: "Asha Rao", phone: "+919876543210" })
  assert.equal(payload.intake, null, "a start like 'In 1–3 months' is not an intake month")
  assert.deepEqual(payload.answers, [
    { question: "Which describes you?", answer: "Working professional" },
    { question: "Which course interests you?", answer: "SEM & Performance Marketing, Social Media Marketing & Meta Ads" },
    { question: "How would you like to learn?", answer: "Live online" },
    { question: "When would you like to start?", answer: "In 1–3 months" },
  ])
  assert.equal(payload.formComplete, true)
  assert.deepEqual(payload.attribution, { page_url: "/sem-course", utm_source: "google", cta: "Book a Demo Session" })
  assert.deepEqual([payload.site, payload.formId, payload.intent], ["dm", "lead-form", "free_demo"])
  const notSure = parseLead(stepTwo, leadSite)
  assert.ok(notSure.ok)
  assert.equal(leadPayload(notSure.lead, leadSite, attemptId, "2026-12-09T10:00:00.000Z").program, null)
})

test("step 1 is held; step 2 replaces it while the CRM has never been asked, else goes as its own enquiry", async () => {
  const one = parseLead({ ...stepTwo, step: 1 }, leadSite)
  assert.ok(one.ok)
  let fake = fakeSql([[]])
  assert.equal(await saveLead(fake.sql, one.lead, leadSite), attemptId)
  assert.match(fake.seen[0].text, /next_attempt_at\) values [\s\S]*make_interval\(mins => \$3\)/)
  assert.equal(fake.seen[0].params[2], STEP_ONE_HOLD_MINUTES)
  assert.equal(JSON.parse(String(fake.seen[0].params[1])).formComplete, false)
  assert.equal(JSON.parse(String(fake.seen[0].params[1])).answers, null)

  const two = parseLead(stepTwo, leadSite)
  assert.ok(two.ok)
  fake = fakeSql([[{ submission_id: attemptId }]])
  assert.equal(await saveLead(fake.sql, two.lead, leadSite), attemptId)
  assert.match(fake.seen[0].text, /attempts = 0/)
  assert.equal(fake.seen.length, 1)

  fake = fakeSql([[], [], [{ complete: "true" }]])
  assert.equal(await saveLead(fake.sql, two.lead, leadSite), attemptId, "step 2 saved already: a second press sends nothing new")
  assert.equal(fake.seen.length, 3)

  fake = fakeSql([[], [], [{ complete: "false" }], []])
  const followUp = await saveLead(fake.sql, two.lead, leadSite)
  assert.equal(followUp, await followUpId(attemptId))
  assert.notEqual(followUp, attemptId)
  assert.match(followUp, /^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
  assert.equal(JSON.parse(String(fake.seen[3].params[1])).submissionId, followUp)
  assert.equal(JSON.parse(String(fake.seen[3].params[1])).continuesSubmissionId, attemptId, "names step 1, so the CRM keeps one case")
  assert.equal(JSON.parse(String(fake.seen[0].params[1])).continuesSubmissionId, undefined, "step 2 replacing step 1 names nothing")
})

test("step 1 is filed under the course its page had chosen, without reporting it as an answer", () => {
  const one = parseLead({ ...stepTwo, step: 1, answers: { courses: ["sem-course"], mode: ["made-up"] } }, leadSite)
  assert.ok(one.ok)
  const payload = leadPayload(one.lead, leadSite, attemptId, "2026-12-09T10:00:00.000Z")
  assert.deepEqual(payload.program, { kind: "course", slug: "sem-course", label: "SEM & Performance Marketing" })
  assert.equal(payload.answers, null)
  assert.equal(payload.formComplete, false)
  const bare = parseLead({ ...stepTwo, step: 1, answers: {} }, leadSite)
  assert.ok(bare.ok)
  assert.equal(leadPayload(bare.lead, leadSite, attemptId, "2026-12-09T10:00:00.000Z").program, null)
})

test("what the visitor asked about on the page goes to the CRM as the message, from step 1 on", () => {
  const one = parseLead({ ...stepTwo, step: 1, note: "  a yearly budget of about ₹30 L   for tuition " }, leadSite)
  assert.ok(one.ok)
  assert.equal(leadPayload(one.lead, leadSite, attemptId, "2026-12-09T10:00:00.000Z").message, "I'd like to talk about: a yearly budget of about ₹30 L for tuition")
  const none = parseLead(stepTwo, leadSite)
  assert.ok(none.ok)
  assert.equal(leadPayload(none.lead, leadSite, attemptId, "2026-12-09T10:00:00.000Z").message, null)
})
