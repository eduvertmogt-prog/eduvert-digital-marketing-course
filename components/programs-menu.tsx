"use client"

import { useEffect, useId, useRef, useState } from "react"
import { coursesHref, programNavigation } from "@/components/site-nav"

/**
 * "Programs" in the desktop header: the link still goes to /programs; pointing at it (or the arrow button, for keyboard
 * and touch) opens a list of the five courses. Escape, leaving the menu or clicking elsewhere closes it.
 */
export function ProgramsMenu({ label, pathname }: { label: string; pathname: string | null }) {
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const current = pathname === coursesHref || programNavigation.some((item) => pathname === item.href)

  const show = () => {
    clearTimeout(closeTimer.current)
    setOpen(true)
  }
  // A short delay, so moving the pointer from the link to the list doesn't close it.
  const hideSoon = () => {
    clearTimeout(closeTimer.current)
    closeTimer.current = setTimeout(() => setOpen(false), 160)
  }

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener("pointerdown", onPointerDown)
    return () => document.removeEventListener("pointerdown", onPointerDown)
  }, [open])

  useEffect(() => () => clearTimeout(closeTimer.current), [])

  return (
    <div
      ref={root}
      className="relative"
      onMouseEnter={show}
      onMouseLeave={hideSoon}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.stopPropagation()
          setOpen(false)
          button.current?.focus()
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false)
      }}
    >
      <div
        data-current={current ? "true" : undefined}
        data-open={open ? "true" : undefined}
        className="group flex h-10 items-center rounded-full text-sm font-eduvert-600 text-eduvert-text-primary hover:bg-eduvert-tint-blue hover:text-eduvert-link data-[current=true]:bg-eduvert-tint-blue data-[current=true]:text-eduvert-link data-[open=true]:bg-eduvert-tint-blue data-[open=true]:text-eduvert-link"
      >
        <a
          href={coursesHref}
          aria-current={pathname === coursesHref ? "page" : undefined}
          className="flex h-full items-center whitespace-nowrap rounded-l-full pl-3 pr-0.5 min-[1280px]:pl-3.5"
        >
          {label}
        </a>
        <button
          ref={button}
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((value) => !value)}
          className="grid h-full place-items-center rounded-r-full pl-0.5 pr-2.5 min-[1280px]:pr-3"
        >
          <span className="sr-only">{open ? "Hide the courses" : "Show the courses"}</span>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="transition-transform duration-200 group-data-[open=true]:rotate-180 motion-reduce:transition-none">
            <path d="m3 4.5 3 3 3-3" />
          </svg>
        </button>
      </div>

      <div id={panelId} hidden={!open} className="absolute -left-1 top-full z-50 w-[440px] pt-3">
        <div className="overflow-hidden rounded-[20px] border border-eduvert-border-subtle bg-eduvert-surface-white p-2 shadow-[0_18px_48px_rgb(36_37_43/14%)]">
          <ul className="flex flex-col">
            {programNavigation.map((item, index) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  aria-current={pathname === item.href ? "page" : undefined}
                  className={`group/course flex flex-col gap-0.5 rounded-eduvert-12 px-4 py-3 hover:bg-eduvert-tint-soft-blue aria-[current=page]:bg-eduvert-tint-soft-blue ${index === 0 ? "mb-1 bg-eduvert-tint-blue hover:bg-eduvert-tint-blue/70" : ""}`}
                >
                  <span className="eduvert-body font-eduvert-600 text-eduvert-text-primary group-hover/course:text-eduvert-link">{item.label}</span>
                  <span className="eduvert-support text-eduvert-text-secondary">{item.detail}</span>
                </a>
              </li>
            ))}
          </ul>
          <a
            href={coursesHref}
            className="mt-1 flex items-center justify-between rounded-eduvert-12 border-t border-eduvert-border-subtle px-4 py-3 text-sm font-eduvert-600 text-eduvert-link hover:bg-eduvert-tint-soft-blue"
          >
            Compare all programs
            <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </div>
  )
}

/**
 * "Programs" in the phone menu: an accordion. Tapping the row shows or hides the courses (plus a link to the overview);
 * it starts open on the programs pages.
 */
export function MobileProgramsAccordion({ label, pathname, onNavigate }: { label: string; pathname: string | null; onNavigate: () => void }) {
  const current = pathname === coursesHref || programNavigation.some((item) => pathname === item.href)
  const [open, setOpen] = useState(current)
  const panelId = useId()
  const links = [{ href: coursesHref, label: "All programs" }, ...programNavigation]

  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        data-current={current ? "true" : undefined}
        className="group flex min-h-12 w-full items-center justify-between rounded-eduvert-8 px-1 text-left text-base font-eduvert-600 text-eduvert-text-primary hover:bg-eduvert-tint-blue hover:text-eduvert-link data-[current=true]:text-eduvert-link"
      >
        {label}
        <svg width="16" height="16" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="mr-1 transition-transform duration-200 group-aria-expanded:rotate-180 motion-reduce:transition-none">
          <path d="m3 4.5 3 3 3-3" />
        </svg>
      </button>
      {/* Height animates from 0 to the list's own height; closed, the links can't be reached by keyboard. */}
      <div
        id={panelId}
        inert={!open}
        className={`grid transition-[grid-template-rows] duration-250 ease-out motion-reduce:transition-none ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
      >
        <div className="overflow-hidden">
          <ul className="mb-2 ml-1 flex flex-col border-l-2 border-eduvert-tint-blue pl-3">
            {links.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={pathname === item.href ? "page" : undefined}
                  className="flex min-h-11 items-center rounded-eduvert-8 px-2 py-1.5 text-[15px] font-eduvert-500 text-eduvert-text-secondary hover:bg-eduvert-tint-blue hover:text-eduvert-link aria-[current=page]:text-eduvert-link"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  )
}
