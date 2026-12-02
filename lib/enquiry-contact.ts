/**
 * The contact rules every enquiry form follows, in the browser and again on the server before an enquiry is saved.
 * The same file is used by both EduVert websites, and the EduVert CRM applies the same phone rule.
 *
 * Phone: an Indian mobile number, 10 digits starting with 6, 7, 8 or 9, optionally written with +91, 91 or 0 in
 * front, with spaces, hyphens, dots and brackets ignored. It is stored and sent as "+91XXXXXXXXXX". Anything else,
 * including every non-Indian number, is refused.
 *
 * The mobile number is the one thing an enquiry needs. A visitor who presses Submit with a valid mobile number and
 * leaves the name and/or email empty is accepted; the CRM marks that enquiry Incomplete because the name or email is
 * missing. A field the visitor did fill in but wrongly (a malformed email, say) still blocks the submission.
 *
 * Self-contained on purpose (no imports): it runs in the browser, in the Worker and in Node tests alike.
 */

export const MOBILE_MESSAGE = "Enter a 10-digit Indian mobile number starting with 6, 7, 8 or 9.";

const MOBILE = /^(?:\+91|91|0)?([6-9]\d{9})$/;

/** "+91XXXXXXXXXX" for a valid Indian mobile number, otherwise null. */
export function normalizeIndianMobile(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const compact = raw.trim().replace(/[\s.\-()[\]]/g, "");
  const match = MOBILE.exec(compact);
  return match ? `+91${match[1]}` : null;
}

/** "+91 98765 43210", for telling the visitor which number the team will call. */
export function displayIndianMobile(normalized: string): string {
  const digits = normalized.replace(/^\+91/, "");
  return /^\d{10}$/.test(digits) ? `+91 ${digits.slice(0, 5)} ${digits.slice(5)}` : normalized;
}

export type ContactField = "name" | "email" | "phone";

/** Each site keeps its own rules for a name or email the visitor typed; only the phone rule is shared. */
export type ContactRules = {
  nameMin: number;
  nameMessage: string;
  emailPattern: RegExp;
  emailMessage: string;
};

export type ContactCheck =
  | {
      ok: true;
      /** Tidied name, or "" when the visitor left it empty. */
      name: string;
      /** Trimmed email, or "" when the visitor left it empty. */
      email: string;
      /** "+91XXXXXXXXXX". */
      phone: string;
      /** True when the name or the email was left empty (the CRM files it as Incomplete). */
      incomplete: boolean;
    }
  | { ok: false; errors: Partial<Record<ContactField, string>> };

/**
 * Checks what the visitor submitted. Errors come back in form order (name, email, phone), so a form can focus the
 * first one. Only a submitted form is ever checked: nothing is captured while a visitor is still typing.
 */
export function checkContact(input: { name?: unknown; email?: unknown; phone?: unknown }, rules: ContactRules): ContactCheck {
  const name = typeof input.name === "string" ? input.name.trim().replace(/\s+/g, " ") : "";
  const email = typeof input.email === "string" ? input.email.trim() : "";
  const phone = normalizeIndianMobile(input.phone);
  const errors: Partial<Record<ContactField, string>> = {};
  if (name && name.length < rules.nameMin) errors.name = rules.nameMessage;
  if (email && !rules.emailPattern.test(email)) errors.email = rules.emailMessage;
  if (!phone) errors.phone = MOBILE_MESSAGE;
  if (!phone || Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, name, email, phone, incomplete: !name || !email };
}
