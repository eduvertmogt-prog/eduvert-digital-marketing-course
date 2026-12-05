import assert from "node:assert/strict"
import { test } from "node:test"
import { CONSENT_TEXT_VERSION, demoOutboxPayload, parseDemoRequest, receiveDemoRequest, type DemoEnquiryInput } from "../lib/demo-request.ts"
import { MOBILE_MESSAGE } from "../lib/enquiry-contact.ts"

const submissionId = "6f1c2b0e-3d4a-4b5c-8d6e-7f8091a2b3c4"

function harness() {
  const calls: string[] = []
  const saved: DemoEnquiryInput[] = []
  return {
    calls,
    saved,
    deps: {
      save: async (input: DemoEnquiryInput) => {
        calls.push("save")
        saved.push(input)
        return { submissionId: input.submissionId }
      },
      sendLater: (id: string) => {
        calls.push(`sendLater:${id}`)
      },
    },
  }
}

test("a complete enquiry is saved, answered, and only then handed to the background send", async () => {
  const h = harness()
  const reply = await receiveDemoRequest(
    { fullName: "Asha Rao", email: "Asha@Example.com", phone: "+91 98765-43210", intent: "course_enquiry", courseSlug: "sem-course", courseLabel: "SEM Course", submissionId, attribution: { utm_source: "google" } },
    h.deps,
  )
  assert.equal(reply.status, 200)
  assert.deepEqual(reply.body, { ok: true, submissionId, incomplete: false })
  assert.deepEqual(h.calls, ["save", `sendLater:${submissionId}`])
  assert.equal(h.saved[0].phone, "+919876543210")
  assert.equal(h.saved[0].email, "asha@example.com")
})

test("phone only: accepted, saved like any other enquiry, and sent with name empty and email left out", async () => {
  const h = harness()
  const reply = await receiveDemoRequest({ fullName: "", email: "", phone: "09876543210", submissionId, attribution: { page_url: "/sem-course" } }, h.deps)
  assert.equal(reply.status, 200)
  assert.deepEqual(reply.body, { ok: true, submissionId, incomplete: true })
  assert.deepEqual(h.calls, ["save", `sendLater:${submissionId}`])

  const payload = demoOutboxPayload(h.saved[0], "2026-12-02T10:00:00.000Z") as Record<string, any>
  assert.deepEqual(payload.contact, { name: "", phone: "+919876543210" })
  assert.equal("email" in payload.contact, false)
  // Otherwise identical to a complete enquiry.
  assert.equal(payload.site, "dm")
  assert.equal(payload.submissionId, submissionId)
  assert.equal(payload.formId, "enquiry-form")
  assert.equal(payload.intent, "free_demo")
  assert.equal(payload.submittedAt, "2026-12-02T10:00:00.000Z")
  assert.deepEqual(payload.attribution, { page_url: "/sem-course" })
  assert.deepEqual(payload.consent, { given: true, textVersion: CONSENT_TEXT_VERSION })
  assert.equal("liveClassSessionId" in payload, false)
})

test("blocked without a phone: nothing is saved or sent", async () => {
  const h = harness()
  const reply = await receiveDemoRequest({ fullName: "Asha Rao", email: "asha@example.com", phone: "" }, h.deps)
  assert.equal(reply.status, 400)
  assert.deepEqual(reply.body, { ok: false, error: MOBILE_MESSAGE, field: "phone" })
  assert.deepEqual(h.calls, [])
})

test("blocked with a non-Indian phone", async () => {
  const h = harness()
  const reply = await receiveDemoRequest({ fullName: "Asha Rao", email: "asha@example.com", phone: "+44 20 7946 0958" }, h.deps)
  assert.equal(reply.status, 400)
  assert.equal(reply.body.error, MOBILE_MESSAGE)
  assert.deepEqual(h.calls, [])
})

test("blocked with a malformed email that was typed, even with a valid phone", async () => {
  const h = harness()
  const reply = await receiveDemoRequest({ fullName: "", email: "asha@", phone: "9876543210" }, h.deps)
  assert.equal(reply.status, 400)
  assert.equal(reply.body.field, "email")
  assert.deepEqual(h.calls, [])
})

test("the contact page's form keeps its form ID and message; no live-class session is accepted", () => {
  const checked = parseDemoRequest({ fullName: "Asha", phone: "9876543210", source: "contact-live-class", message: " Weekend please ", liveClassSessionId: "6f1c2b0e-3d4a-4b5c-8d6e-7f8091a2b3c4" })
  assert.equal(checked.ok, true)
  if (!checked.ok) return
  assert.equal(checked.input.originForm, "contact-live-class v1")
  assert.equal(checked.input.originPage, "/contact")
  assert.equal(checked.input.message, "Weekend please")
  const payload = demoOutboxPayload(checked.input, "2026-12-02T10:00:00.000Z")
  assert.equal("liveClassSessionId" in payload, false)
  assert.equal(payload.formId, "contact-live-class")
})
