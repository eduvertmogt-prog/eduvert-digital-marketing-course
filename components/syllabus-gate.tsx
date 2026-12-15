"use client"

import { useEffect, useRef, useState } from "react"
import { scrollToForm } from "@/components/landing-flagship/scroll-to-enquiry"
import { LEAD_SAVED_EVENT } from "@/components/lead-form/lead-form"
import { syllabusHref } from "@/components/site-nav"

/*
 * The syllabus is handed over for a filled-in form (EduVert, 15 Dec; both A/B versions of the ad landing page).
 *
 * Plain words: on a page with <SyllabusGate />, "Download syllabus" first takes the visitor to the enquiry form, where
 * <SyllabusNotice /> (inside EnquiryForm) says why. As soon as step 1 (name and WhatsApp number) is saved, which is
 * when the lead reaches the CRM, the PDF downloads. After that, and on later visits from the same browser, the link
 * downloads straight away. The PDF itself stays a public file: this asks for details, it does not lock the file.
 */

/** Fired on window when a visitor asks for the syllabus before filling in the form. */
export const SYLLABUS_REQUEST_EVENT = "eduvert:syllabus-request"
/** Fired on window when the syllabus download starts after the form. */
const SYLLABUS_READY_EVENT = "eduvert:syllabus-ready"
const UNLOCKED_KEY = "eduvert:syllabus-unlocked"

function unlocked() {
  try {
    return window.localStorage.getItem(UNLOCKED_KEY) === "1"
  } catch {
    return false
  }
}

function remember() {
  try {
    window.localStorage.setItem(UNLOCKED_KEY, "1")
  } catch {
    // Private mode: the next click asks again, which is harmless.
  }
}

function download() {
  const link = document.createElement("a")
  link.href = syllabusHref
  link.download = ""
  document.body.appendChild(link)
  link.click()
  link.remove()
}

function isSyllabusLink(target: EventTarget | null) {
  const link = (target as Element | null)?.closest?.("a")
  if (!link) return false
  const href = link.getAttribute("href") ?? ""
  return href === syllabusHref || href.endsWith(syllabusHref)
}

export function SyllabusGate() {
  useEffect(() => {
    let pending = false

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || !isSyllabusLink(event.target) || unlocked()) return
      const form = document.getElementById("enquiry")
      if (!form) return // No form on the page: the link works as before.
      event.preventDefault()
      pending = true
      window.dispatchEvent(new CustomEvent(SYLLABUS_REQUEST_EVENT))
      // Scroll once the notice is on screen: it makes the form taller, which moves a centred hero form up.
      requestAnimationFrame(() => requestAnimationFrame(() => scrollToForm(form)))
    }

    const onSaved = () => {
      remember()
      if (!pending) return
      pending = false
      download()
      window.dispatchEvent(new CustomEvent(SYLLABUS_READY_EVENT))
    }

    document.addEventListener("click", onClick, true)
    window.addEventListener(LEAD_SAVED_EVENT, onSaved)
    return () => {
      document.removeEventListener("click", onClick, true)
      window.removeEventListener(LEAD_SAVED_EVENT, onSaved)
    }
  }, [])

  return null
}

/** Inside the enquiry form: why the form came before the syllabus, then that it is on its way. Hidden otherwise. */
export function SyllabusNotice() {
  const [state, setState] = useState<"idle" | "asked" | "ready">("idle")
  const ref = useRef<HTMLDivElement>(null)

  // The form moves on to step 2 and scrolls to it, which can leave this note under the sticky header: bring it back.
  useEffect(() => {
    if (state !== "ready") return
    const timer = window.setTimeout(() => {
      const note = ref.current
      if (!note) return
      const offset = (document.querySelector(".eduvert-site-header")?.getBoundingClientRect().height ?? 0) + 16
      const top = note.getBoundingClientRect().top
      if (top >= offset && top < window.innerHeight - 80) return
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      window.scrollTo({ top: Math.max(0, top + window.scrollY - offset), behavior: reduceMotion ? "auto" : "smooth" })
    }, 450)
    return () => window.clearTimeout(timer)
  }, [state])

  useEffect(() => {
    const onAsked = () => setState("asked")
    const onReady = () => setState("ready")
    window.addEventListener(SYLLABUS_REQUEST_EVENT, onAsked)
    window.addEventListener(SYLLABUS_READY_EVENT, onReady)
    return () => {
      window.removeEventListener(SYLLABUS_REQUEST_EVENT, onAsked)
      window.removeEventListener(SYLLABUS_READY_EVENT, onReady)
    }
  }, [])

  return (
    <div ref={ref} role="status" aria-live="polite">
      {state === "asked" ? (
        <p className="mb-4 rounded-eduvert-8 bg-eduvert-tint-yellow px-4 py-3 eduvert-support font-eduvert-600 text-eduvert-text-primary">
          Share your name and WhatsApp number, and the syllabus will download straight away.
        </p>
      ) : null}
      {state === "ready" ? (
        <p className="mb-4 rounded-eduvert-8 bg-eduvert-tint-soft-blue px-4 py-3 eduvert-support font-eduvert-600 text-eduvert-text-primary">
          Thank you. Your syllabus is downloading.{" "}
          <a href={syllabusHref} download className="text-eduvert-link underline underline-offset-4">
            Download it again
          </a>
        </p>
      ) : null}
    </div>
  )
}
