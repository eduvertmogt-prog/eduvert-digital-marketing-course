"use client"

import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react"
import "./lead-form.css"

/*
 * The two-step lead form, used for every enquiry on the site.
 *
 * Plain words: step 1 asks for a name and WhatsApp number, step 2 asks the site's own questions
 * (see content.ts). Finishing opens WhatsApp with a ready-made message.
 * It comes in two forms:
 *   - the pop-up: one per site, in the root layout. Lead buttons open it: links to "#get-plan",
 *     links the site names (DM: "#enquiry"), anything marked data-lead-form, and openLeadForm().
 *   - built in: placed inside a page section where a form used to be.
 * Saving is the site's job (the `save` prop, see site-lead-form.tsx): step 1 is saved before step 2
 * opens, and step 2 before WhatsApp opens, with the CRM's reference in the message when it came back.
 * Tech words: the pop-up is a native <dialog> opened with showModal(); a bottom sheet on phones,
 * centred from 640px; the page behind is locked; Escape, × and a click outside close it.
 */

export type Option = { value: string; label: string }

export type Question = {
  key: string
  label: string
  hint?: string
  /** Tick any number of answers, instead of exactly one. */
  multiple?: boolean
  /** The answer that stands alone among ticked answers ("Not sure yet"). */
  alone?: string
  /** Two answers per line (short answers) or one per line (long answers). */
  columns: 1 | 2
  options: readonly Option[]
  /** Shown when the question is left unanswered. */
  missing: string
  /** The line's name in the WhatsApp message; questions without one are left out of it. */
  inMessage?: string
}

export type LeadFormContent = {
  title: string
  lede: string
  /** Step 1 note, followed by the Privacy Policy link. */
  consent: string
  stepTwoTitle: string
  stepTwoLede: string
  questions: readonly Question[]
  submitLabel: string
  doneText: string
  doneLabel: string
  /** International number without "+", e.g. 919619678085. */
  whatsappNumber: string
  /** First line of the WhatsApp message. */
  whatsappIntro: string
}

/** Step 2 answers by question key, e.g. { courses: ["sem-course"] }. */
export type Answers = Record<string, string[]>

/** What the form hands the site to save, once per step. `attemptId` is the same for both steps of one filled-in form. */
export type LeadSaveData = { step: 1 | 2; attemptId: string; fullName: string; whatsapp: string; answers: Answers; placement: string; note: string }
/** The site's answer: saved (with the CRM's case reference when it came back in time), or what to fix. */
export type LeadSaveResult = { ok: true; reference?: string } | { ok: false; error: string; field?: "fullName" | "whatsapp" | "answers" }

/** `opener`: the button pressed, when the caller knows it (a click made before the page finished loading is replayed
 * later, after this form's own click watcher would have seen it). */
type OpenRequest = { preset?: Answers; note?: string; opener?: HTMLElement | null }
type Values = { fullName: string; whatsapp: string; answers: Answers }
type Errors = Record<string, string>
type Step = 1 | 2

const EMPTY: Values = { fullName: "", whatsapp: "", answers: {} }
const STEP_ONE = ["fullName", "whatsapp"]
const HASH = "#get-plan"
const OPEN_EVENT = "eduvert:lead-form"

/**
 * Opens the pop-up, optionally with some answers already chosen (e.g. the course of the page) and a note of what the
 * visitor asked about (e.g. the budget guide's "a yearly budget of about ₹30 L"), which is saved with the enquiry.
 */
/** Fired on window each time a step is saved (detail: { step }), e.g. to hand over a download after step 1. */
export const LEAD_SAVED_EVENT = "eduvert:lead-saved"

export function openLeadForm(request: OpenRequest = {}) {
  window.dispatchEvent(new CustomEvent<OpenRequest>(OPEN_EVENT, { detail: request }))
}

const tidy = (text: string, max = 80) => text.trim().replace(/\s+/g, " ").slice(0, max)

/** The 10-digit Indian number, whether typed with +91, a leading 0, spaces or dashes. */
function nationalNumber(raw: string) {
  const digits = raw.replace(/\D/g, "")
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2)
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1)
  return digits
}

/**
 * The number box keeps what is typed (digits, spaces, + and -), so "+91 98765 43210" and
 * "098765 43210" can be typed in full; the 10-digit number is worked out when it is checked.
 */
const typedNumber = (raw: string) => raw.replace(/[^\d+\s-]/g, "").slice(0, 17)

/** On leaving the box, a valid number is shown as its plain 10 digits. */
function tidyNumber(raw: string) {
  const national = nationalNumber(raw)
  return /^[6-9]\d{9}$/.test(national) ? national : raw.trim()
}

/** Ticking: "Not sure yet" stands alone, so choosing it clears the others and choosing another clears it. */
function tick(question: Question, current: string[], value: string) {
  if (!question.multiple) return [value]
  if (value === question.alone) return current.includes(value) ? [] : [value]
  const rest = current.filter((v) => v !== question.alone && v !== value)
  return current.includes(value) ? rest : [...rest, value]
}

/** Keeps only preset answers that the questions actually offer. */
function validPreset(questions: readonly Question[], preset: Answers | undefined): Answers {
  const out: Answers = {}
  for (const q of questions) {
    const picked = (preset?.[q.key] ?? []).filter((v) => q.options.some((o) => o.value === v))
    if (picked.length > 0) out[q.key] = q.multiple ? picked : picked.slice(0, 1)
  }
  return out
}

function validate(step: Step, v: Values, questions: readonly Question[]): Errors {
  const errors: Errors = {}
  if (tidy(v.fullName).length < 2) errors.fullName = "Enter your full name."
  if (!v.whatsapp.trim()) errors.whatsapp = "Enter your WhatsApp number."
  else if (!/^[6-9]\d{9}$/.test(nationalNumber(v.whatsapp))) errors.whatsapp = "Enter a 10-digit WhatsApp number."
  if (step === 1) return errors
  for (const q of questions) {
    if ((v.answers[q.key] ?? []).length === 0) errors[q.key] = q.missing
  }
  return errors
}

/** The ready-made WhatsApp message: greeting, the main answers, next steps, and the CRM's case reference when known. */
function whatsappUrl(content: LeadFormContent, answers: Answers, reference: string | undefined) {
  const lines = content.questions
    .filter((q) => q.inMessage && answers[q.key]?.length)
    .map((q) => `${q.inMessage}: ${answers[q.key].map((v) => q.options.find((o) => o.value === v)?.label ?? v).join(", ")}`)
  const text = [content.whatsappIntro, "", ...lines, "", "I'd like to discuss the next steps.", ...(reference ? ["", `Reference: ${reference}`] : [])].join("\n")
  return `https://wa.me/${content.whatsappNumber}?text=${encodeURIComponent(text)}`
}

const SAVE_ERROR = "We couldn't save your details. Please try again."

type LeadFormProps = {
  content: LeadFormContent
  privacyHref: string
  /** Saves one step (the site's /api/lead). The form moves on only when it resolves with ok. */
  save: (data: LeadSaveData) => Promise<LeadSaveResult>
  /** "dialog" (the site's one pop-up) or "inline" (built into a page section). */
  mode?: "dialog" | "inline"
  /** Pop-up only: link targets besides "#get-plan" that open it, e.g. "#enquiry". */
  linkHrefs?: readonly string[]
  /** Pop-up only: answers to choose from the button that opened it, or the page (e.g. its course). */
  presetFromLink?: (opener: HTMLElement) => Answers | undefined
  /** Answers chosen before the visitor starts, e.g. the page's course or country. Later changes are applied too. */
  preset?: Answers
  /** Called whenever the step 2 answers change. */
  onAnswers?: (answers: Answers) => void
  /** Built-in form: what the visitor asked about elsewhere on the page, saved with the enquiry. */
  note?: string
}

export function LeadForm({ content, privacyHref, save, mode = "dialog", linkHrefs = [], presetFromLink, preset, onAnswers, note = "" }: LeadFormProps) {
  const id = useId()
  const inline = mode === "inline"
  const dialogRef = useRef<HTMLDialogElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const openerRef = useRef<HTMLElement | null>(null)
  const scrollYRef = useRef(0)
  const busyRef = useRef(false)
  /** Built-in form: only move the cursor after the visitor has used the form (never on page load). */
  const movedRef = useRef(false)
  /** One ID per filled-in form, shared by its two steps; a fresh one after a finished form. */
  const attemptRef = useRef("")

  const { questions } = content
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState<Step>(1)
  const [values, setValues] = useState<Values>(() => ({ ...EMPTY, answers: validPreset(questions, preset) }))
  const [errors, setErrors] = useState<Errors>({})
  const [sending, setSending] = useState(false)
  const [message, setMessage] = useState("")
  const [savedUrl, setSavedUrl] = useState("")
  /** Pop-up: the note it was opened with (each opening replaces it). */
  const [openNote, setOpenNote] = useState("")

  const onAnswersRef = useRef(onAnswers)
  onAnswersRef.current = onAnswers
  const presetFromLinkRef = useRef(presetFromLink)
  presetFromLinkRef.current = presetFromLink

  /** Adds preset answers on top of what is already chosen (only for questions the preset names). */
  const applyPreset = useCallback(
    (extra: Answers | undefined) => {
      const valid = validPreset(questions, extra)
      if (Object.keys(valid).length === 0) return
      setValues((current) => ({ ...current, answers: { ...current.answers, ...valid } }))
    },
    [questions],
  )

  // A changed preset (e.g. a country picked elsewhere on the page) is applied to the form.
  const presetKey = JSON.stringify(preset ?? {})
  const firstPreset = useRef(true)
  useEffect(() => {
    if (firstPreset.current) {
      firstPreset.current = false
      return
    }
    applyPreset(JSON.parse(presetKey) as Answers)
  }, [presetKey, applyPreset])

  const reset = useCallback(() => {
    attemptRef.current = ""
    setOpenNote("")
    setMessage("")
    setSavedUrl("")
    setValues({ ...EMPTY, answers: validPreset(questions, JSON.parse(presetKey) as Answers) })
    setErrors({})
    setStep(1)
  }, [questions, presetKey])

  const openForm = useCallback(
    (opener: HTMLElement | null, extra?: Answers, withNote = "") => {
      openerRef.current = opener
      setOpenNote(withNote)
      scrollYRef.current = window.scrollY
      setMessage("")
      setOpen(true)
      applyPreset(extra)
      if (window.location.hash !== HASH) {
        const url = new URL(window.location.href)
        url.hash = HASH
        window.history.pushState(null, "", url)
      }
    },
    [applyPreset],
  )

  // Closing keeps unfinished answers for a second try; after a finished form it starts afresh.
  const closeForm = useCallback(() => {
    setOpen(false)
    if (savedUrl) reset()
  }, [savedUrl, reset])

  // Pop-up: lead links and openLeadForm() open it; so does arriving at the page with #get-plan.
  const hrefsKey = linkHrefs.join(" ")
  useEffect(() => {
    if (inline) return
    const hrefs = new Set([HASH, `/${HASH}`, ...hrefsKey.split(" ").filter(Boolean)])
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const target = event.target as HTMLElement | null
      const marked = target?.closest?.<HTMLElement>("[data-lead-form]")
      const link = target?.closest?.("a")
      const opener = marked ?? (link && hrefs.has(link.getAttribute("href") ?? "") ? link : null)
      if (!opener) return
      event.preventDefault()
      openForm(opener, presetFromLinkRef.current?.(opener))
    }
    // The button or link pressed last, for pop-ups opened from code (openLeadForm): a clicked button is not always
    // focused (Safari), so focus alone cannot say which one it was.
    let lastPress: { el: HTMLElement; at: number } | null = null
    const onPress = (event: MouseEvent) => {
      const el = (event.target as HTMLElement | null)?.closest?.<HTMLElement>("a, button")
      if (el) lastPress = { el, at: Date.now() }
    }
    const onRequest = (event: Event) => {
      const detail = (event as CustomEvent<OpenRequest>).detail
      const focused = document.activeElement instanceof HTMLElement && document.activeElement.matches("a, button") ? document.activeElement : null
      const active = detail?.opener ?? (lastPress && Date.now() - lastPress.at < 2000 ? lastPress.el : focused)
      const preset = detail?.preset ?? presetFromLinkRef.current?.(active ?? document.body)
      openForm(active, preset, detail?.note ?? "")
    }
    const onHash = () => window.location.hash === HASH && openForm(null)
    document.addEventListener("click", onClick)
    document.addEventListener("click", onPress, true)
    window.addEventListener(OPEN_EVENT, onRequest)
    window.addEventListener("hashchange", onHash)
    const first = window.setTimeout(onHash, 0)
    return () => {
      window.clearTimeout(first)
      document.removeEventListener("click", onClick)
      document.removeEventListener("click", onPress, true)
      window.removeEventListener(OPEN_EVENT, onRequest)
      window.removeEventListener("hashchange", onHash)
    }
  }, [inline, hrefsKey, openForm])

  // Pop-up: show the dialog, hold the page still behind it, and put everything back on close.
  useEffect(() => {
    const dialog = dialogRef.current
    if (inline || !open || !dialog) return
    if (!dialog.open) dialog.showModal()
    const body = document.body.style
    const saved = { position: body.position, top: body.top, left: body.left, right: body.right, width: body.width }
    const y = scrollYRef.current
    Object.assign(body, { position: "fixed", top: `-${y}px`, left: "0", right: "0", width: "100%" })

    // Phones: keep the sheet inside the part of the screen the keyboard leaves visible.
    const viewport = window.visualViewport
    const fit = () => {
      if (!viewport) return
      dialog.style.height = `${viewport.height}px`
      dialog.style.top = `${viewport.offsetTop}px`
    }
    fit()
    viewport?.addEventListener("resize", fit)
    viewport?.addEventListener("scroll", fit)

    return () => {
      viewport?.removeEventListener("resize", fit)
      viewport?.removeEventListener("scroll", fit)
      dialog.style.height = ""
      dialog.style.top = ""
      if (dialog.open) dialog.close()
      Object.assign(body, saved)
      const html = document.documentElement.style
      const behaviour = html.scrollBehavior
      html.scrollBehavior = "auto"
      window.scrollTo(0, y)
      html.scrollBehavior = behaviour
      openerRef.current?.focus({ preventScroll: true })
      if (window.location.hash === HASH) {
        const url = new URL(window.location.href)
        url.hash = ""
        window.history.replaceState(null, "", url)
      }
    }
  }, [inline, open])

  // Start each step at its top: the cursor in the name box, or on the first answer of step 2.
  useEffect(() => {
    if (savedUrl || (inline ? !movedRef.current : !open)) return
    bodyRef.current?.scrollTo({ top: 0 })
    const first =
      step === 1
        ? document.getElementById(`${id}-fullName`)
        : document.getElementById(`${id}-${questions[0]?.key}`)?.querySelector<HTMLElement>('[tabindex="0"]')
    first?.focus({ preventScroll: true })
    if (inline) rootRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" })
  }, [id, inline, open, step, savedUrl, questions])

  function change(next: Values) {
    setValues(next)
    if (next.answers !== values.answers) onAnswersRef.current?.(next.answers)
    if (Object.keys(errors).length > 0) setErrors(validate(step, next, questions))
  }

  function focusField(field: string) {
    const el = document.getElementById(`${id}-${field}`)
    el?.focus()
    el?.scrollIntoView({ block: "center" })
  }

  function goTo(next: Step) {
    movedRef.current = true
    setStep(next)
  }

  async function submit() {
    if (busyRef.current) return
    const found = validate(step, values, questions)
    setErrors(found)
    setMessage("")
    // A step 1 answer that no longer passes sends the visitor back to step 1 to fix it.
    const earlier = step === 2 ? STEP_ONE.find((f) => found[f]) : undefined
    if (earlier) {
      goTo(1)
      requestAnimationFrame(() => focusField(earlier))
      return
    }
    const firstBad = (step === 1 ? STEP_ONE : questions.map((q) => q.key)).find((f) => found[f])
    if (firstBad) return focusField(firstBad)
    busyRef.current = true
    setSending(true)
    attemptRef.current ||= crypto.randomUUID()
    const placement = inline ? "Form on page" : openerRef.current?.textContent?.replace(/\s+/g, " ").trim().slice(0, 80) || "Pop-up"
    let result: LeadSaveResult
    try {
      result = await save({ step, attemptId: attemptRef.current, fullName: tidy(values.fullName, 120), whatsapp: values.whatsapp, answers: values.answers, placement, note: inline ? note : openNote })
    } catch {
      result = { ok: false, error: SAVE_ERROR }
    }
    busyRef.current = false
    setSending(false)
    if (!result.ok) {
      // The site refused a detail: show it at its box (back on step 1 for the name or number), otherwise above the button.
      if (result.field === "fullName" || result.field === "whatsapp") {
        const field = result.field
        setErrors({ [field]: result.error })
        if (step === 2) goTo(1)
        requestAnimationFrame(() => focusField(field))
        return
      }
      setMessage(result.error || SAVE_ERROR)
      return
    }
    window.dispatchEvent(new CustomEvent(LEAD_SAVED_EVENT, { detail: { step } }))
    if (step === 1) return goTo(2)
    // Show the "saved" screen and open WhatsApp in a new tab with the message filled in.
    const url = whatsappUrl(content, values.answers, result.reference)
    setSavedUrl(url)
    const tab = window.open(url, "_blank", "noopener,noreferrer")
    if (tab) tab.opener = null
  }

  const describedBy = (field: string) => (errors[field] ? `${id}-${field}-error` : undefined)
  const close = inline ? null : (
    <button type="button" className="lf-close lf-close--float" aria-label="Close" onClick={closeForm}>
      ×
    </button>
  )

  const form = (
    <div ref={rootRef} className={inline ? "lf-inline" : step === 2 && !savedUrl ? "lf-sheet lf-sheet--split" : "lf-sheet"}>
      {step === 1 || savedUrl ? (
        <>
          {close}
          <h2 id={`${id}-title`} className="lf-title">
            {content.title}
          </h2>
          <p className="lf-lede">{content.lede}</p>
          {savedUrl ? null : <p className="lf-step">Step 1 of 2</p>}
        </>
      ) : null}

      {savedUrl ? (
        <div className="lf-done" role="status">
          <p>{content.doneText}</p>
          <a className="lf-submit lf-submit--spaced" href={savedUrl} target="_blank" rel="noopener noreferrer">
            {content.doneLabel}
          </a>
          {inline ? (
            <button type="button" className="lf-again" onClick={reset}>
              Start again
            </button>
          ) : null}
        </div>
      ) : (
        <form
          noValidate
          className={step === 2 ? "lf-form lf-form--split" : "lf-form"}
          onSubmit={(event) => {
            event.preventDefault()
            void submit()
          }}
        >
          {step === 1 ? (
            <div className="lf-fields lf-fields--first">
              <TextField id={`${id}-fullName`} label="Your name" error={errors.fullName}>
                <input
                  id={`${id}-fullName`}
                  name="name"
                  autoComplete="name"
                  autoCapitalize="words"
                  placeholder="Enter your full name"
                  value={values.fullName}
                  aria-invalid={Boolean(errors.fullName) || undefined}
                  aria-describedby={describedBy("fullName")}
                  className={errors.fullName ? "lf-input lf-invalid" : "lf-input"}
                  onChange={(event) => change({ ...values, fullName: event.target.value })}
                />
              </TextField>
              <TextField id={`${id}-whatsapp`} label="WhatsApp number" error={errors.whatsapp}>
                <div className={errors.whatsapp ? "lf-phone lf-invalid" : "lf-phone"}>
                  <span className="lf-phone-code">+91</span>
                  <input
                    id={`${id}-whatsapp`}
                    name="tel"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    placeholder="10-digit WhatsApp number"
                    value={values.whatsapp}
                    aria-invalid={Boolean(errors.whatsapp) || undefined}
                    aria-describedby={describedBy("whatsapp")}
                    onChange={(event) => change({ ...values, whatsapp: typedNumber(event.target.value) })}
                    onBlur={(event) => change({ ...values, whatsapp: tidyNumber(event.target.value) })}
                  />
                </div>
              </TextField>
            </div>
          ) : (
            <>
              <div className="lf-head">
                <div className="lf-head-row">
                  <button type="button" className="lf-back" onClick={() => goTo(1)}>
                    ← Back
                  </button>
                  {inline ? null : (
                    <button type="button" className="lf-close" aria-label="Close" onClick={closeForm}>
                      ×
                    </button>
                  )}
                </div>
                <h2 id={`${id}-title`} className="lf-title lf-title--small">
                  {content.stepTwoTitle}
                </h2>
                <p className="lf-sub">{content.stepTwoLede}</p>
                <p className="lf-step lf-step--caps">STEP 2 OF 2</p>
              </div>

              <div ref={bodyRef} className="lf-body">
                <div className="lf-fields lf-fields--second">
                  {questions.map((q) => (
                    <Choices
                      key={q.key}
                      id={`${id}-${q.key}`}
                      question={q}
                      picked={values.answers[q.key] ?? []}
                      error={errors[q.key]}
                      onPick={(value) => change({ ...values, answers: { ...values.answers, [q.key]: tick(q, values.answers[q.key] ?? [], value) } })}
                    />
                  ))}
                </div>
              </div>
            </>
          )}

          <div className={step === 2 ? "lf-foot" : undefined}>
            {message ? (
              <p role="alert" className="lf-alert">
                {message}
              </p>
            ) : null}
            <button type="submit" disabled={sending} className={step === 1 ? "lf-submit lf-submit--spaced" : "lf-submit"}>
              {sending ? "Sending" : step === 1 ? "Continue →" : content.submitLabel}
            </button>
            {step === 1 ? (
              <p className="lf-note">
                {content.consent}{" "}
                <a href={privacyHref} target="_blank" rel="noopener noreferrer">
                  Privacy Policy
                </a>
              </p>
            ) : (
              <p className="lf-note">Your contact details are already saved.</p>
            )}
          </div>
        </form>
      )}
    </div>
  )

  if (inline) {
    return (
      <section className="lf-inline-wrap" aria-labelledby={`${id}-title`}>
        {form}
      </section>
    )
  }

  return (
    <dialog
      ref={dialogRef}
      className="lf-dialog"
      aria-labelledby={`${id}-title`}
      onCancel={(event) => {
        event.preventDefault()
        closeForm()
      }}
      onClick={(event) => event.target === event.currentTarget && closeForm()}
    >
      {open ? (
        <div className="lf-overlay" onClick={(event) => event.target === event.currentTarget && closeForm()}>
          {form}
        </div>
      ) : null}
    </dialog>
  )
}

function TextField({ id, label, error, children }: { id: string; label: string; error?: string; children: ReactNode }) {
  return (
    <div className="lf-field">
      <label htmlFor={id} className="lf-label">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="lf-error">
          {error}
        </p>
      ) : null}
    </div>
  )
}

/** One step 2 question: tick boxes when several answers are allowed, round buttons when only one is. */
function Choices({ id, question, picked, error, onPick }: { id: string; question: Question; picked: string[]; error?: string; onPick: (value: string) => void }) {
  const { multiple, options } = question
  const layout = question.columns === 2 ? "lf-chips" : "lf-chips lf-chips--one"
  return (
    <fieldset id={id} tabIndex={-1} aria-invalid={Boolean(error) || undefined} aria-describedby={error ? `${id}-error` : undefined} className="lf-field lf-group">
      <legend id={`${id}-label`} className="lf-label">
        {question.label}
      </legend>
      {question.hint ? (
        <p id={`${id}-hint`} className="lf-hint">
          {question.hint}
        </p>
      ) : null}
      <div
        role={multiple ? "group" : "radiogroup"}
        aria-labelledby={`${id}-label`}
        aria-describedby={question.hint ? `${id}-hint` : undefined}
        className={layout}
        onKeyDown={multiple ? undefined : (event) => moveRadio(event, options, picked[0] ?? "", onPick)}
      >
        {options.map((option, index) => {
          const on = picked.includes(option.value)
          const tabbable = multiple || on || (picked.length === 0 && index === 0)
          return (
            <button
              key={option.value}
              type="button"
              role={multiple ? "checkbox" : "radio"}
              aria-checked={on}
              tabIndex={tabbable ? 0 : -1}
              className={on ? "lf-choice lf-choice--on" : "lf-choice"}
              onClick={() => onPick(option.value)}
            >
              {multiple ? (
                <span aria-hidden="true" className="lf-box">
                  {on ? "✓" : ""}
                </span>
              ) : (
                <span aria-hidden="true" className="lf-dot" />
              )}
              <span>{option.label}</span>
            </button>
          )
        })}
      </div>
      {error ? (
        <p id={`${id}-error`} className="lf-error">
          {error}
        </p>
      ) : null}
    </fieldset>
  )
}

/** Arrow keys move a one-answer question's choice, as in any radio group. */
function moveRadio(event: KeyboardEvent<HTMLDivElement>, options: readonly Option[], current: string, choose: (value: string) => void) {
  const forward = event.key === "ArrowDown" || event.key === "ArrowRight"
  const back = event.key === "ArrowUp" || event.key === "ArrowLeft"
  if (!forward && !back) return
  event.preventDefault()
  const index = Math.max(0, options.findIndex((o) => o.value === current))
  const next = options[(index + (forward ? 1 : -1) + options.length) % options.length]
  choose(next.value)
  const group = event.currentTarget
  requestAnimationFrame(() => group.querySelector<HTMLElement>('[role="radio"][aria-checked="true"]')?.focus())
}
