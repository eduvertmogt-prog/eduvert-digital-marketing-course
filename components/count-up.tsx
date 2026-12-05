"use client"

import { useEffect, useRef, useState } from "react"

/**
 * Counts a stat like "5,000+" up from zero the first time it scrolls into view.
 *
 * Plain words: the real figure is in the page from the start (for search
 * engines, no-JS visitors and reduced-motion users); only when the number is
 * not fully on screen at load does it reset to 0 and count up as it appears.
 */
export function CountUp({ value, duration = 1200 }: { value: string; duration?: number }) {
  const match = value.match(/^(\D*)([\d,]+)(.*)$/)
  const target = match ? Number(match[2].replace(/,/g, "")) : NaN
  const [shown, setShown] = useState<number | null>(null)
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || !Number.isFinite(target)) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    // Fully on screen at load: show the figure as-is rather than reset it in view.
    if (el.getBoundingClientRect().bottom <= window.innerHeight) return

    setShown(0)
    let frame = 0
    const observer = new IntersectionObserver(
      entries => {
        if (!entries[0].isIntersecting) return
        observer.disconnect()
        const start = performance.now()
        const tick = (now: number) => {
          const progress = Math.min((now - start) / duration, 1)
          const eased = 1 - Math.pow(1 - progress, 3)
          setShown(Math.round(target * eased))
          if (progress < 1) frame = requestAnimationFrame(tick)
        }
        frame = requestAnimationFrame(tick)
      },
      { rootMargin: "0px 0px -10% 0px" },
    )
    observer.observe(el)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [target, duration])

  if (!match) return <span>{value}</span>
  const [, prefix, digits, suffix] = match
  const text = shown === null ? digits : formatLike(shown, digits)

  return (
    <span ref={ref}>
      <span aria-hidden="true">
        {prefix}
        {text}
        {suffix}
      </span>
      <span className="sr-only">{value}</span>
    </span>
  )
}

/** Keeps the thousands separator if the original had one. */
function formatLike(n: number, original: string) {
  return original.includes(",") ? n.toLocaleString("en-US") : String(n)
}
