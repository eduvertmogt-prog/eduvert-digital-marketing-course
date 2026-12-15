"use client"

import { useEffect } from "react"
import { demoHref } from "@/components/site-nav"

/** The links that open the site-wide pop-up form elsewhere (see LeadFormPopUp in app/layout.tsx). */
const leadHrefs = new Set([demoHref, `/${demoHref}`, "#get-plan", "/#get-plan"])

/**
 * The ad landing page has no pop-up form (EduVert, 12 Dec): every lead button smooth-scrolls to an enquiry form on the
 * page instead. A button in a section with its own form ("Ready to start?") goes to that form; every other button goes
 * to the hero form (id="enquiry"). It listens before the pop-up does and marks the click handled, which the pop-up
 * respects. If no form is found, the click is left alone and the pop-up still opens, so a lead is never lost.
 */
export function ScrollToEnquiry() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const target = event.target as Element | null
      const marked = target?.closest?.("[data-lead-form]")
      const link = target?.closest?.("a")
      const opener = marked ?? (link && leadHrefs.has(link.getAttribute("href") ?? "") ? link : null)
      if (!opener) return
      const form = formFor(opener)
      if (!form) return
      event.preventDefault()
      scrollToForm(form)
    }

    // Arriving with #get-plan opens the pop-up elsewhere; here it scrolls to the hero form instead.
    if (window.location.hash === "#get-plan") {
      window.history.replaceState(null, "", window.location.pathname + window.location.search)
      const hero = document.getElementById("enquiry")
      if (hero) window.setTimeout(() => scrollToForm(hero), 0)
    }

    document.addEventListener("click", onClick, true)
    return () => document.removeEventListener("click", onClick, true)
  }, [])

  return null
}

function formFor(opener: Element) {
  const local = opener.closest("section")?.querySelector<HTMLElement>("[data-enquiry-form], .enquiry-card")
  return local ?? document.getElementById("enquiry")
}

export function scrollToForm(form: HTMLElement) {
  const header = document.querySelector(".eduvert-site-header")
  const offset = (header?.getBoundingClientRect().height ?? 0) + 16
  const top = form.getBoundingClientRect().top + window.scrollY - offset
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  window.scrollTo({ top: Math.max(0, top), behavior: reduceMotion ? "auto" : "smooth" })

  // With a mouse, put the cursor in the first field. On touch screens this would pop the keyboard up mid-scroll.
  if (window.matchMedia("(pointer: fine)").matches) {
    form.querySelector<HTMLElement>("input:not([type=hidden]), select, textarea")?.focus({ preventScroll: true })
  }
}
