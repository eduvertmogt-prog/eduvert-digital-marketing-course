"use client"

import { useRef, useState, type FormEvent } from "react"
import { enquiryAttribution } from "@/lib/enquiry-context"
import { checkContact, displayIndianMobile, type ContactField } from "@/lib/enquiry-contact"
import { demoContactRules } from "@/lib/demo-request"

export function ContactForm() {
  const [status, setStatus] = useState<FormStatus>("idle")
  /** One ID per enquiry: kept across a retry after an error, so the enquiry is saved once; cleared once it is sent. */
  const submissionRef = useRef<string | null>(null)
  const [error, setError] = useState("")
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<ContactField, string>>>({})
  /** Set for a phone-only enquiry: the number the team will call. */
  const [callNumber, setCallNumber] = useState("")

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status === "sending") return
    const form = event.currentTarget
    const data = new FormData(form)
    // Only the mobile number is required. A name or email the visitor typed must still be valid.
    const contact = checkContact({ name: data.get("name"), email: data.get("email"), phone: data.get("phone") }, demoContactRules)
    if (!contact.ok) {
      setFieldErrors(contact.errors)
      setStatus("idle")
      const first = (["name", "phone", "email"] as const).find(field => contact.errors[field])
      if (first) form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
      return
    }
    setFieldErrors({})
    setStatus("sending")
    setError("")
    try {
      const response = await fetch("/api/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: contact.name,
          phone: contact.phone,
          email: contact.email,
          message: data.get("message"),
          intent: "free_demo",
          source: "contact-live-class",
          submissionId: (submissionRef.current ??= crypto.randomUUID()),
          attribution: enquiryAttribution(),
        }),
      })
      const result = await response.json().catch(() => null) as { ok?: boolean; error?: string } | null
      if (!response.ok || !result?.ok) throw new Error(result?.error || "Unable to send your request. Please try again.")
      submissionRef.current = null
      form.reset()
      setCallNumber(contact.incomplete ? displayIndianMobile(contact.phone) : "")
      setStatus("sent")
    } catch (error) {
      setStatus("idle")
      setError(error instanceof Error ? error.message : "Unable to send your request. Please try again.")
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <h2 className="eduvert-h3 text-eduvert-text-primary">Request a Demo Session</h2>
      <p className="eduvert-body text-eduvert-text-secondary">Share your details and we’ll contact you to arrange your session.</p>
      <p id="contact-fields-note" className="eduvert-support text-eduvert-text-secondary">
        Only your mobile number is needed. Your name and email help us prepare for the call.
      </p>
      <fieldset disabled={status === "sending"} className="grid gap-4">
        <div className="grid gap-3 min-[700px]:grid-cols-2">
          <Field label="Name" name="name" autoComplete="name" error={fieldErrors.name} />
          <Field label="Mobile number" name="phone" type="tel" autoComplete="tel" required error={fieldErrors.phone} />
        </div>
        <Field label="Email" name="email" type="email" autoComplete="email" error={fieldErrors.email} />
        <Field label="Message (optional)" name="message" multiline />
        <button type="submit" className="flex h-12 w-full items-center justify-center rounded-eduvert-8 bg-eduvert-action-primary px-5 eduvert-button text-eduvert-surface-white hover:bg-eduvert-action-hover disabled:opacity-50 min-[1100px]:w-fit">
          {status === "sending" ? "Sending…" : "Request My Demo Session"}
        </button>
      </fieldset>
      {error ? <p role="alert" className="eduvert-support text-eduvert-text-primary">{error}</p> : null}
      {status === "sent" ? (
        <p className="eduvert-support text-eduvert-text-secondary" role="status">
          {callNumber
            ? <>Request received. EduVert will call you on <strong>{callNumber}</strong> to arrange your demo session.</>
            : "Request received. EduVert will contact you to arrange your demo session."}
        </p>
      ) : null}
    </form>
  )
}

function Field({ label, name, type = "text", autoComplete, multiline = false, required = false, error }: FieldProps) {
  const controlClass = "w-full bg-transparent eduvert-body text-eduvert-text-primary outline-none placeholder:text-eduvert-text-secondary"
  const errorId = `contact-${name}-error`

  return (
    <label className="eduvert-field flex flex-col gap-1 rounded-eduvert-8 border border-eduvert-border-subtle bg-eduvert-surface-white px-3.5 py-2.5">
      <span className="eduvert-support font-eduvert-500 text-eduvert-text-secondary">{label}</span>
      {multiline ? (
        <textarea name={name} maxLength={1000} rows={3} className={`${controlClass} resize-y`} />
      ) : (
        <input
          name={name}
          type={type}
          required={required}
          autoComplete={autoComplete}
          inputMode={type === "tel" ? "tel" : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={[error ? errorId : "", required ? "contact-fields-note" : ""].filter(Boolean).join(" ") || undefined}
          className={controlClass}
        />
      )}
      {error ? <em id={errorId} className="eduvert-support not-italic text-eduvert-text-primary">{error}</em> : null}
    </label>
  )
}

type FormStatus = "idle" | "sending" | "sent"

interface FieldProps {
  label: string
  name: string
  type?: "text" | "tel" | "email"
  autoComplete?: string
  multiline?: boolean
  required?: boolean
  error?: string
}
