"use client"

import { useEffect, useState } from "react"
import { ButtonLink } from "@/components/button-link"
import { demoHref } from "@/components/site-nav"

interface CourseDemoLinkProps {
  id?: string
  courseSlug: string
  courseLabel: string
  label?: string
  /** Visual-editor attributes (data-ve…) for this button. */
  veAttrs?: Record<string, string>
}

interface StickyCourseDemoProps extends Omit<CourseDemoLinkProps, "id" | "veAttrs"> {
  /** The hero enquiry form: the bar shows once it has scrolled out of view. */
  triggerId: string
  bookingId: string
}

export function CourseDemoLink({ id, courseSlug, courseLabel, label = "Start Your Learning Journey", veAttrs }: CourseDemoLinkProps) {
  return (
    <ButtonLink
      id={id}
      href={demoHref}
      size="course"
      className="w-full px-5 min-[1100px]:w-fit"
      data-demo-course-slug={courseSlug}
      data-demo-course-label={courseLabel}
      {...veAttrs}
    >
      {label}
    </ButtonLink>
  )
}

export function StickyCourseDemo({ triggerId, bookingId, courseSlug, courseLabel }: StickyCourseDemoProps) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const heroDemo = document.getElementById(triggerId)
    const enrolment = document.getElementById(bookingId)
    if (!heroDemo || !enrolment) return

    function updateVisibility() {
      if (!heroDemo || !enrolment) return
      setVisible(
        heroDemo.getBoundingClientRect().bottom <= 0 &&
          enrolment.getBoundingClientRect().top >= window.innerHeight,
      )
    }

    const observer = new IntersectionObserver(updateVisibility)
    observer.observe(heroDemo)
    observer.observe(enrolment)
    window.addEventListener("scroll", updateVisibility, { passive: true })
    window.addEventListener("resize", updateVisibility)
    updateVisibility()
    return () => {
      observer.disconnect()
      window.removeEventListener("scroll", updateVisibility)
      window.removeEventListener("resize", updateVisibility)
    }
  }, [triggerId, bookingId])

  if (!visible) return null

  return (
    <div className="course-sticky-demo fixed inset-x-0 z-30 border-t border-eduvert-border-subtle bg-eduvert-surface-white px-4 py-2 min-[1100px]:hidden">
      <div className="mx-auto flex max-w-md">
        <CourseDemoLink courseSlug={courseSlug} courseLabel={courseLabel} label="Start Your Learning Journey" />
      </div>
    </div>
  )
}
