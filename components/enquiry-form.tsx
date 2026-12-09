"use client"

import { useEffect, useId, useRef, useState, type ReactNode } from "react"
import { enquiryAttribution } from "@/lib/enquiry-context"
import { checkContact } from "@/lib/enquiry-contact"
import { demoContactRules, type DemoIntent, type PreferredTime } from "@/lib/demo-request"

/**
 * Inline enquiry form, used in place of the old pop-up.
 *
 * Plain words: every page carries one of these. Lead buttons ("Book a Demo",
 * "Talk to Our Counsellor", a chosen live class…) scroll the visitor here and
 * tell the form what they asked for, so the heading and the saved enquiry
 * match the button they pressed.
 * Tech words: the wrapper is marked `data-enquiry-form`; EnquiryScroll
 * dispatches `enquiryRequestEvent` on it with a partial EnquiryRequest.
 * Enquiries go to the EduVert CRM (app/api/demo → crm_outbox): only the mobile number is required (the shared rules
 * in lib/enquiry-contact.ts, checked again on the server), and each one carries a submission ID so a retry is saved once.
 */
export const enquiryFormId = "enquiry"
export const enquiryRequestEvent = "eduvert:enquiry-request"

export interface EnquiryRequest {
  intent: DemoIntent
  courseSlug?: string
  courseLabel?: string
}

interface EnquiryFormProps {
  courseSlug?: string
  courseLabel?: string
  /** Shown above the form, e.g. the intake announcement. */
  header?: ReactNode
  /** Shown under the consent line, e.g. the syllabus link. */
  footer?: ReactNode
  /** Hide the small capitals label above the form title (course pages lead with the title alone). */
  hideEyebrow?: boolean
  className?: string
}

export function EnquiryForm({ courseSlug, courseLabel, header, footer, hideEyebrow = false, className = "" }: EnquiryFormProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const titleId = useId()
  const defaults: EnquiryRequest = { intent: "free_demo", courseSlug, courseLabel }
  const [request, setRequest] = useState<EnquiryRequest>(defaults)
  const [status, setStatus] = useState<FormStatus>("idle")
  const [serverError, setServerError] = useState("")
  const [successName, setSuccessName] = useState("")
  /** One ID per enquiry: kept across a retry after an error, so the enquiry is saved once; cleared once it is sent. */
  const submissionRef = useRef<string | null>(null)
  const [formKey, setFormKey] = useState(0)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    function onRequest(event: Event) {
      const detail = (event as CustomEvent<Partial<EnquiryRequest>>).detail ?? {}
      setRequest({
        intent: detail.intent ?? "free_demo",
        // A button that names a course wins; otherwise keep this page's course.
        courseSlug: detail.courseSlug ?? courseSlug,
        courseLabel: detail.courseLabel ?? courseLabel,
      })
      setStatus(current => (current === "sending" ? current : "idle"))
      setServerError("")
    }
    root.addEventListener(enquiryRequestEvent, onRequest)
    return () => root.removeEventListener(enquiryRequestEvent, onRequest)
  }, [courseSlug, courseLabel])

  async function submit(values: EnquiryValues) {
    setStatus("sending")
    setServerError("")
    try {
      const response = await fetch("/api/demo", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...values,
          intent: request.intent,
          courseSlug: request.courseSlug,
          courseLabel: request.courseLabel,
          originPage: window.location.pathname,
          submissionId: (submissionRef.current ??= crypto.randomUUID()),
          attribution: enquiryAttribution(),
        }),
      })
      const payload = (await response.json()) as { ok: boolean; error?: string }
      if (!payload.ok) throw new Error(payload.error || "Please try again.")
      setSuccessName(values.fullName.trim().split(/\s+/)[0] ?? "")
      submissionRef.current = null
      setStatus("success")
    } catch (error) {
      setServerError(error instanceof Error ? error.message : "Please try again.")
      setStatus("error")
    }
  }

  return (
    <div
      ref={rootRef}
      id={enquiryFormId}
      data-enquiry-form=""
      aria-labelledby={titleId}
      role="region"
      tabIndex={-1}
      className={`enquiry-card outline-none ${className}`}
    >
      {status === "success" ? (
        <EnquirySuccess
          titleId={titleId}
          request={request}
          name={successName}
          onReset={() => {
            setRequest(defaults)
            setStatus("idle")
            setFormKey(key => key + 1)
          }}
        />
      ) : (
        <EnquiryFields
          key={formKey}
          titleId={titleId}
          request={request}
          status={status}
          serverError={serverError}
          header={header}
          hideEyebrow={hideEyebrow}
          onSubmit={submit}
        />
      )}
      {footer ? <div className="enquiry-footer">{footer}</div> : null}
    </div>
  )
}

type FormStatus = "idle" | "sending" | "success" | "error"

interface EnquiryValues {
  fullName: string
  email: string
  phone: string
  preferredTime: PreferredTime | null
}

function EnquiryFields({
  titleId,
  request,
  status,
  serverError,
  header,
  hideEyebrow = false,
  onSubmit,
}: {
  titleId: string
  request: EnquiryRequest
  status: FormStatus
  serverError: string
  header?: ReactNode
  hideEyebrow?: boolean
  onSubmit: (values: EnquiryValues) => Promise<void>
}) {
  const fieldId = useId()
  const [fullName, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [preferredTime, setPreferredTime] = useState<PreferredTime | null>(null)
  const [touched, setTouched] = useState(false)
  const sending = status === "sending"

  const copy = enquiryCopy(request)
  // Only the mobile number is required. A name or email the visitor typed must still be valid.
  const contact = checkContact({ name: fullName, email, phone }, demoContactRules)
  const errors = contact.ok ? {} : contact.errors
  const nameError = errors.name ?? ""
  const emailError = errors.email ?? ""
  const phoneError = errors.phone ?? ""

  return (
    <form
      className="demo-form"
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        setTouched(true)
        if (nameError || emailError || phoneError) {
          const firstInvalid = event.currentTarget.querySelector<HTMLInputElement>(
            nameError ? "[name=fullName]" : emailError ? "[name=email]" : "[name=phone]",
          )
          firstInvalid?.focus()
          return
        }
        if (!contact.ok) return
        void onSubmit({ fullName: contact.name, email: contact.email, phone: contact.phone, preferredTime })
      }}
    >
      {header}
      <div className="grid gap-1">
        {hideEyebrow ? null : <p className="eduvert-support font-eduvert-700 tracking-[0.09em] text-eduvert-action-primary">{copy.eyebrow}</p>}
        <h2 id={titleId} className="eduvert-h3 tracking-[-0.02em] text-eduvert-text-primary">{copy.title}</h2>
        <p className="eduvert-support text-eduvert-text-secondary">{copy.sub}</p>
      </div>
      <p className="eduvert-support text-eduvert-text-secondary">Only your mobile number is needed. Your name and email help us prepare for the call.</p>
      <div className="demo-fields">
        <label className="demo-field eduvert-field">
          <span>Name</span>
          <input
            name="fullName"
            type="text"
            autoComplete="name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            aria-invalid={touched && Boolean(nameError)}
            aria-describedby={touched && nameError ? `${fieldId}-name-error` : undefined}
          />
          {touched && nameError ? <em id={`${fieldId}-name-error`}>{nameError}</em> : null}
        </label>
        <label className="demo-field eduvert-field">
          <span>Email</span>
          <input
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            aria-invalid={touched && Boolean(emailError)}
            aria-describedby={touched && emailError ? `${fieldId}-email-error` : undefined}
          />
          {touched && emailError ? <em id={`${fieldId}-email-error`}>{emailError}</em> : null}
        </label>
        <label className="demo-field eduvert-field">
          <span>Mobile number</span>
          <input
            name="phone"
            type="tel"
            required
            autoComplete="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="98765 43210"
            inputMode="tel"
            aria-invalid={touched && Boolean(phoneError)}
            aria-describedby={touched && phoneError ? `${fieldId}-phone-error` : undefined}
          />
          {touched && phoneError ? <em id={`${fieldId}-phone-error`}>{phoneError}</em> : null}
        </label>
        {(
          <fieldset className="demo-times">
            <legend>
              Preferred time to call <i>(optional)</i>
            </legend>
            <div role="group" aria-label="Preferred time to call">
              {timeChips.map((chip) => {
                const selected = preferredTime === chip.value
                return (
                  <button
                    key={chip.value}
                    type="button"
                    aria-pressed={selected}
                    className={selected ? "is-selected" : ""}
                    onClick={() => setPreferredTime(selected ? null : chip.value)}
                  >
                    {chip.label}
                  </button>
                )
              })}
            </div>
          </fieldset>
        )}
      </div>
      {serverError ? (
        <p className="demo-error" role="alert">
          {serverError}
        </p>
      ) : null}
      <button type="submit" className="demo-submit" disabled={sending}>
        {sending ? "Sending…" : copy.submit}
      </button>
      <p className="demo-consent">EduVert uses these details only to respond to your enquiry.</p>
    </form>
  )
}

function EnquirySuccess({
  titleId,
  request,
  name,
  onReset,
}: {
  titleId: string
  request: EnquiryRequest
  name: string
  onReset: () => void
}) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => headingRef.current?.focus(), [])

  return (
    <div className="demo-success" role="status">
      <span className="demo-tick" aria-hidden="true">
        <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <circle cx="14" cy="14" r="13" stroke="currentColor" strokeWidth="2" />
          <path d="M9 14.5l3.5 3.5L19 11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <h2 ref={headingRef} id={titleId} tabIndex={-1} className="eduvert-h3 tracking-[-0.02em] text-eduvert-text-primary outline-none">
        Request received
      </h2>
      {request.intent === "admission_request" ? (
        <p className="eduvert-body text-eduvert-text-secondary">
          Thanks{name ? ` ${name}` : ""}. Admissions will contact you about availability and next steps.
        </p>
      ) : (
        <p className="eduvert-body text-eduvert-text-secondary">
          Thanks{name ? ` ${name}` : ""}. We&apos;ll call you within 24 hours
          {request.courseLabel ? (
            <>{" "}about <strong>{request.courseLabel}</strong></>
          ) : (
            " about your demo session"
          )}
          .
        </p>
      )}
      <button type="button" className="min-h-11 eduvert-button text-eduvert-link underline underline-offset-4" onClick={onReset}>
        Send another enquiry
      </button>
    </div>
  )
}

function enquiryCopy(request: EnquiryRequest): EnquiryCopy {
  if (request.intent === "admission_request") {
    return {
      eyebrow: "ADMISSIONS",
      title: "Request Admission",
      sub: "Share your details and the admissions team will contact you about seat availability and next steps.",
      submit: "Send Admission Request",
    }
  }
  if (request.intent === "counsellor_callback") {
    return {
      eyebrow: "COUNSELLOR",
      title: "Talk to Our Counsellor",
      sub: "Share your details and a counsellor will call you back.",
      submit: "Request a Callback",
    }
  }
  if (request.intent === "course_enquiry") {
    return {
      eyebrow: "ENQUIRY",
      title: "Enquire About This Course",
      sub: "Share your details and we'll send you fees, batches and syllabus.",
      submit: "Send Enquiry",
    }
  }
  return {
    eyebrow: "FREE DEMO SESSION",
    title: "Schedule a Demo Session",
    sub: "Share your details, and we'll get in touch to schedule your session.",
    submit: "Book My Free Demo",
  }
}

interface EnquiryCopy {
  eyebrow: string
  title: string
  sub: string
  submit: string
}

const timeChips: { value: PreferredTime; label: string }[] = [
  { value: "morning", label: "Morning" },
  { value: "afternoon", label: "Afternoon" },
  { value: "evening", label: "Evening" },
]
