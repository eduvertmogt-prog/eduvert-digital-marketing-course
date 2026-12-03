"use client"

import { useEffect } from "react"
import { enquiryRequestEvent, type EnquiryRequest } from "@/components/enquiry-form"
import { demoHref } from "@/components/site-nav"

/**
 * Sends every lead button to the enquiry form on the same page.
 *
 * Plain words: "Book a Demo", "Talk to Our Counsellor", "Reserve My Seat" and
 * the rest all link to `#enquiry`, so they already work without JavaScript.
 * With JavaScript, this glides to the form instead of jumping, tells the form
 * which button was pressed, then puts the cursor in the Name field.
 * Tech words: one delegated click listener; scrollIntoView honours the
 * html scroll-padding-top for the sticky header; motion is skipped under
 * prefers-reduced-motion; focus waits for scrollend (timeout fallback).
 */
export function EnquiryScroll({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0) return
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const target = event.target as HTMLElement | null
      const anchor = target?.closest?.(`a[href="${demoHref}"]`)
      if (!(anchor instanceof HTMLAnchorElement)) return
      const form = document.querySelector<HTMLElement>("[data-enquiry-form]")
      if (!form) return

      event.preventDefault()
      form.dispatchEvent(new CustomEvent<Partial<EnquiryRequest>>(enquiryRequestEvent, { detail: requestFrom(anchor) }))
      scrollToForm(form)
    }

    document.addEventListener("click", onClick)
    return () => document.removeEventListener("click", onClick)
  }, [])

  return <>{children}</>
}

function requestFrom(anchor: HTMLAnchorElement): Partial<EnquiryRequest> {
  const intent = anchor.dataset.demoIntent
  return {
    intent:
      intent === "counsellor_callback" || intent === "course_enquiry" || intent === "admission_request"
        ? intent
        : "free_demo",
    courseSlug: anchor.dataset.demoCourseSlug || undefined,
    courseLabel: anchor.dataset.demoCourseLabel || undefined,
    liveClassSessionId: anchor.dataset.demoSessionId || undefined,
    liveClassLabel: anchor.dataset.demoSessionLabel || undefined,
  }
}

function scrollToForm(form: HTMLElement) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  const firstField = () => form.querySelector<HTMLInputElement>("input:not([type=hidden])")
  let done = false
  const focusField = () => {
    if (done) return
    done = true
    window.removeEventListener("scrollend", focusField)
    // On touch screens, focusing an input pops the keyboard over the form,
    // so focus the form card instead; screen readers still land on it.
    const touch = window.matchMedia("(pointer: coarse)").matches
    ;(touch ? form : firstField())?.focus({ preventScroll: true })
  }

  form.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" })
  if (reduceMotion) {
    focusField()
    return
  }
  window.addEventListener("scrollend", focusField, { once: true })
  // Browsers without scrollend, or no scroll needed because the form is already in view.
  window.setTimeout(focusField, 900)
}
