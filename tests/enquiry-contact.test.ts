import assert from "node:assert/strict"
import { test } from "node:test"
import { MOBILE_MESSAGE, checkContact, displayIndianMobile, normalizeIndianMobile } from "../lib/enquiry-contact.ts"
import { demoContactRules } from "../lib/demo-request.ts"

test("valid Indian mobile numbers are normalised to +91XXXXXXXXXX", () => {
  for (const raw of ["9876543210", "+91 98765-43210", "919876543210", "09876543210", "(+91) 98765.43210", " 6123456789 ", "7000000000", "8123456789"]) {
    const expected = `+91${raw.replace(/\D/g, "").slice(-10)}`
    assert.equal(normalizeIndianMobile(raw), expected, raw)
  }
  // A 10-digit number that itself starts with 91 is not mistaken for a prefix.
  assert.equal(normalizeIndianMobile("9198765432"), "+919198765432")
})

test("anything else is refused, including every non-Indian number", () => {
  for (const raw of ["5876543210", "12345", "+44 20 7946 0958", "98765432101", "", "   ", "+1 415 555 0100", "0091 98765 43210", "+91 58765 43210", "98765 4321x", "98765/43210", "+9198765432100"]) {
    assert.equal(normalizeIndianMobile(raw), null, raw)
  }
  assert.equal(normalizeIndianMobile(undefined), null)
  assert.equal(normalizeIndianMobile(9876543210), null)
})

test("the refusal message is the agreed sentence", () => {
  assert.equal(MOBILE_MESSAGE, "Enter a 10-digit Indian mobile number starting with 6, 7, 8 or 9.")
  const checked = checkContact({ name: "Asha Rao", email: "asha@example.com", phone: "+44 20 7946 0958" }, demoContactRules)
  assert.equal(checked.ok, false)
  if (!checked.ok) assert.equal(checked.errors.phone, MOBILE_MESSAGE)
})

test("displays a normalised number for the confirmation", () => {
  assert.equal(displayIndianMobile("+919876543210"), "+91 98765 43210")
})

test("a complete enquiry: name, email and mobile", () => {
  const checked = checkContact({ name: "  Asha   Rao ", email: " asha@example.com ", phone: "098765 43210" }, demoContactRules)
  assert.deepEqual(checked, { ok: true, name: "Asha Rao", email: "asha@example.com", phone: "+919876543210", incomplete: false })
})

test("phone only is accepted as incomplete", () => {
  assert.deepEqual(checkContact({ name: "", email: "", phone: "9876543210" }, demoContactRules), {
    ok: true, name: "", email: "", phone: "+919876543210", incomplete: true,
  })
  const nameOnly = checkContact({ name: "Asha", email: "", phone: "9876543210" }, demoContactRules)
  assert.equal(nameOnly.ok && nameOnly.incomplete, true)
  const emailOnly = checkContact({ email: "asha@example.com", phone: "9876543210" }, demoContactRules)
  assert.equal(emailOnly.ok && emailOnly.incomplete, true)
})

test("no phone, or an invalid phone, always blocks", () => {
  const none = checkContact({ name: "Asha Rao", email: "asha@example.com", phone: "" }, demoContactRules)
  assert.deepEqual(none, { ok: false, errors: { phone: MOBILE_MESSAGE } })
  const bad = checkContact({ name: "", email: "", phone: "12345" }, demoContactRules)
  assert.deepEqual(bad, { ok: false, errors: { phone: MOBILE_MESSAGE } })
})

test("a malformed email that was typed blocks, even with a valid phone", () => {
  const checked = checkContact({ name: "", email: "asha@example", phone: "9876543210" }, demoContactRules)
  assert.deepEqual(checked, { ok: false, errors: { email: "That email doesn't look right." } })
})

test("a name that was typed but too short blocks", () => {
  const checked = checkContact({ name: "A", email: "", phone: "9876543210" }, demoContactRules)
  assert.equal(checked.ok, false)
  if (!checked.ok) assert.ok(checked.errors.name)
})
