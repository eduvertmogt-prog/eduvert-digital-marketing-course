import type { CSSProperties } from "react"
import { EnquiryForm } from "@/components/enquiry-form"
import { IntakeAnnouncement } from "@/components/intake-announcement"
import { coursesHref, syllabusHref } from "@/components/site-nav"

interface CourseHeroProps {
  headingId: string
  eyebrow: string
  title: string
  subtitle: string
  highlights: string[]
  location: string
  courseSlug: string
  courseLabel: string
  /** The flagship program has an intake announcement and a syllabus PDF. */
  showIntake?: boolean
  showSyllabus?: boolean
  /** Landing pages hide "← All Programs" so visitors stay on the page. */
  backLink?: boolean
  /** Desktop-only photo behind the hero (phones keep the plain light hero and never download it). */
  backgroundImage?: string
}

/**
 * Hero for program and course pages.
 *
 * Plain words: a short headline, a few highlights and
 * the location on the left, and the enquiry form on the right. On phones the
 * form follows the highlights. No price here: fees live lower on the page.
 */
export function CourseHero({
  headingId,
  eyebrow,
  title,
  subtitle,
  highlights,
  location,
  courseSlug,
  courseLabel,
  showIntake = false,
  showSyllabus = false,
  backLink = true,
  backgroundImage,
}: CourseHeroProps) {
  // With a photo, desktop switches to white text over a dark overlay.
  const dark = (classes: string) => (backgroundImage ? classes : "")

  return (
    <section aria-labelledby={headingId} className={`relative isolate overflow-hidden bg-eduvert-canvas-warm ${dark("min-[1100px]:bg-eduvert-text-primary")}`}>
      {backgroundImage ? (
        <>
          <picture>
            <source media="(min-width: 1100px)" srcSet={backgroundImage} />
            <img src={transparentPixel} alt="" fetchPriority="high" className="absolute inset-0 -z-20 hidden h-full w-full object-cover min-[1100px]:block" />
          </picture>
          <div aria-hidden="true" className="landing-hero-scrim absolute inset-0 -z-10 hidden min-[1100px]:block" />
        </>
      ) : null}
      <div className="mx-auto grid w-full max-w-[1440px] items-center gap-8 px-6 pt-6 pb-10 min-[1100px]:min-h-[min(calc(100svh-76px),860px)] min-[1100px]:grid-cols-[minmax(0,1fr)_minmax(0,440px)] min-[1100px]:gap-16 min-[1100px]:px-10 min-[1100px]:py-12 min-[1440px]:px-[120px]">
        <div className="grid gap-5 min-[1100px]:gap-6">
          {backLink ? (
            <a href={coursesHref} className="inline-flex min-h-11 w-fit items-center eduvert-support font-eduvert-600 text-eduvert-link">
              ← All Programs
            </a>
          ) : null}
          <div className="grid gap-3">
            <p className={`w-fit rounded-full bg-eduvert-tint-blue px-3 py-1.5 eduvert-support font-eduvert-700 text-eduvert-action-primary ${dark("min-[1100px]:bg-white/15 min-[1100px]:text-eduvert-brand-yellow min-[1100px]:backdrop-blur-sm")}`}>
              {eyebrow}
            </p>
            <h1 id={headingId} className={`eduvert-h1 text-balance text-eduvert-text-primary ${dark("min-[1100px]:text-white")}`}>
              {title}
            </h1>
            <p className={`max-w-[46ch] eduvert-body-large text-pretty text-eduvert-text-secondary ${dark("min-[1100px]:text-white/85")}`}>{subtitle}</p>
          </div>
          <ul className="grid gap-2.5 min-[600px]:grid-cols-2 min-[600px]:gap-x-6 min-[1100px]:max-w-[640px] min-[1100px]:grid-cols-1 min-[1280px]:grid-cols-2">
            {highlights.map((highlight, index) => (
              <li key={highlight} style={{ "--i": index } as CSSProperties} className={`hero-rise flex items-start gap-2.5 eduvert-body font-eduvert-500 text-eduvert-text-primary ${dark("min-[1100px]:text-white")}`}>
                <CheckIcon />
                <span>{highlight}</span>
              </li>
            ))}
          </ul>
          <p className={`hero-rise flex w-fit items-center gap-2 eduvert-support font-eduvert-600 text-eduvert-text-secondary [--i:5] ${dark("min-[1100px]:text-white/85")}`}>
            <PinIcon />
            {location}
          </p>
        </div>
        <EnquiryForm
          className="hero-rise [--i:3]"
          courseSlug={courseSlug}
          courseLabel={courseLabel}
          header={showIntake ? <IntakeAnnouncement wording="program" /> : undefined}
          footer={
            showSyllabus ? (
              <a href={syllabusHref} download className="inline-flex min-h-11 items-center eduvert-support font-eduvert-600 text-eduvert-link underline underline-offset-4">
                Download Syllabus (PDF)
              </a>
            ) : undefined
          }
        />
      </div>
    </section>
  )
}

const transparentPixel = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"

function CheckIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true" className="mt-0.5 shrink-0">
      <circle cx="10" cy="10" r="10" className="fill-eduvert-action-primary" />
      <path d="m6 10.2 2.6 2.6L14 7.4" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function PinIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="shrink-0">
      <path d="M8 14.5s4.5-4.2 4.5-8a4.5 4.5 0 1 0-9 0c0 3.8 4.5 8 4.5 8Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      <circle cx="8" cy="6.5" r="1.6" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  )
}
