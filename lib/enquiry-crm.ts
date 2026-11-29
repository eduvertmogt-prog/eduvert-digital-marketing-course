/**
 * How a Digital Marketing enquiry is described to the EduVert CRM. The CRM keeps the form, page and campaign details
 * with the submission and files it under the Digital Marketing team.
 */
export function crmPayload(input: {
  submissionId: string
  originForm: string
  intent: string
  submittedAt: string
  fullName: string
  email: string
  phone: string
  courseSlug?: string
  courseLabel?: string
  preferredTime: string | null
  message?: string
  liveClassSessionId?: string
  attribution: Record<string, string>
}): Record<string, unknown> {
  // "demo-dialog v1" → form "demo-dialog", version "v1".
  const [formId, ...version] = input.originForm.trim().split(/\s+/)
  const slug = input.courseSlug && /^[a-z0-9][a-z0-9-]{0,79}$/.test(input.courseSlug) ? input.courseSlug : null
  return {
    site: "dm",
    submissionId: input.submissionId,
    formId: formId || "demo-dialog",
    formVersion: version.join(" ") || undefined,
    intent: input.intent,
    submittedAt: input.submittedAt,
    contact: { name: input.fullName, phone: input.phone, email: input.email },
    program: slug ? { kind: "course", slug, label: (input.courseLabel ?? slug).slice(0, 120) } : null,
    preferredTime: input.preferredTime,
    message: input.message ?? null,
    liveClassSessionId: input.liveClassSessionId ?? null,
    attribution: input.attribution,
  }
}
