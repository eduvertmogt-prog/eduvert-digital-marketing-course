"use client"

import { useEffect } from "react"

/**
 * Site-wide motion: scroll entrances and the header's scrolled state.
 *
 * Plain words: as each section scrolls into view, its heading and content
 * rise and fade in once; card lists come in one after another. Anything
 * already on screen when the page loads is left alone, so nothing above the
 * fold flickers. The header gains a soft shadow once the page scrolls.
 *
 * Tech words: tags the direct content blocks of every top-level `main
 * section` (plus anything marked `data-reveal` / `data-reveal-stagger`),
 * then adds `.is-shown.is-animate` via one IntersectionObserver. The hidden
 * state only applies under `html.motion-ready` and prefers-reduced-motion:
 * no-preference (see globals.css "Site motion"), so without JS or with
 * reduced motion everything is simply visible. Opt out with `data-no-reveal`.
 */
export function Motion() {
  useEffect(() => {
    const root = document.documentElement

    // Header shadow once the page has scrolled.
    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => root.toggleAttribute("data-scrolled", window.scrollY > 8))
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || typeof IntersectionObserver === "undefined") {
      return () => window.removeEventListener("scroll", onScroll)
    }

    tagSections()
    const targets = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal], [data-reveal-stagger]"))
    const observer = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add("is-shown", "is-animate")
          observer.unobserve(entry.target)
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    )

    for (const target of targets) {
      // Already on screen at load: show without animating.
      if (target.getBoundingClientRect().top < window.innerHeight) target.classList.add("is-shown")
      else observer.observe(target)
    }
    root.classList.add("motion-ready")

    return () => {
      observer.disconnect()
      window.removeEventListener("scroll", onScroll)
      cancelAnimationFrame(frame)
    }
  }, [])

  return null
}

/** Parts that run their own entrance, or must never be hidden. */
const skip = ".reveal, .course-accordion, .course-reveal, [data-no-reveal], [data-enquiry-form]"

function tagSections() {
  for (const section of document.querySelectorAll<HTMLElement>("main section")) {
    if (section.parentElement?.closest("section") || section.matches("[data-no-reveal]")) continue
    const container = section.firstElementChild as HTMLElement | null
    if (!container) continue
    const wholeList = isList(container) && !container.matches(skip) && !container.querySelector(skip)
    const blocks = wholeList ? [container] : (Array.from(container.children) as HTMLElement[])
    for (const block of blocks) {
      if (block.matches(skip) || block.querySelector(skip)) continue
      if (block.hasAttribute("data-reveal") || block.hasAttribute("data-reveal-stagger")) continue
      tag(block)
    }
  }
  for (const list of document.querySelectorAll<HTMLElement>("[data-reveal-stagger]")) indexChildren(list)
}

function tag(block: HTMLElement) {
  if (isList(block)) {
    block.setAttribute("data-reveal-stagger", "")
  } else {
    block.setAttribute("data-reveal", "")
  }
}

function isList(element: HTMLElement) {
  const count = element.children.length
  if (count < 2 || count > 40) return false
  return element.matches("ul, ol, dl") || element.classList.contains("grid")
}

function indexChildren(list: HTMLElement) {
  Array.from(list.children).forEach((child, index) => (child as HTMLElement).style.setProperty("--i", String(index)))
}
