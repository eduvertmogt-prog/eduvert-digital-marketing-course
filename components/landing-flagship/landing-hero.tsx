import type { ReactNode } from "react"
import { EnquiryForm } from "@/components/enquiry-form"
import { IntakeAnnouncement } from "@/components/intake-announcement"
import { flagshipBooking } from "@/components/programs/flagship-booking"
import { demoHref, phoneHref } from "@/components/site-nav"
import { GoogleRatingBadge } from "@/components/google-rating"
import { flagshipFee } from "./landing-data"
import { ArrowIcon, CalendarIcon, CheckIcon, ClockIcon, PeopleIcon, PhoneIcon, PinIcon } from "./landing-icons"

const facts: { icon: ReactNode; label: string }[] = [
  { icon: <CalendarIcon size={16} />, label: "4 months" },
  { icon: <ClockIcon size={16} />, label: "120+ hours" },
  { icon: <PeopleIcon size={16} />, label: "Batches of 5–8 students" },
  { icon: <PinIcon size={16} />, label: "Navi Mumbai · Classroom & Live Online" },
]

const formPromises = ["Free demo class", "No payment needed", "Classroom or online"]

/**
 * First screen of the flagship ad landing page (Variation 2): the Google rating above the headline, the course facts,
 * the fee GST-inclusive first, and the two-step demo form beside them (under the fee on a phone). On a computer the
 * classroom photo (a class working through AI and marketing tools, supplied by EduVert) sits behind the content under
 * a dark scrim; phones keep the light hero and never load the photo.
 */
export function LandingHero() {
  return (
    <section aria-labelledby="landing-hero-heading" className="relative isolate overflow-hidden bg-eduvert-canvas-warm min-[1100px]:bg-eduvert-text-primary">
      <picture>
        <source media="(min-width: 1100px)" srcSet="/images/landing-hero-classroom-tools.webp" />
        <img src={transparentPixel} alt="" fetchPriority="high" className="absolute inset-0 -z-20 hidden h-full w-full object-cover min-[1100px]:block" />
      </picture>
      <div aria-hidden="true" className="landing-hero-scrim absolute inset-0 -z-10 hidden min-[1100px]:block" />

      <div className="mx-auto grid w-full max-w-[1440px] grid-cols-[minmax(0,1fr)] items-center gap-6 px-6 pt-6 pb-10 min-[1100px]:min-h-[min(calc(100svh-76px),860px)] min-[1100px]:grid-cols-[minmax(0,1fr)_minmax(0,440px)] min-[1100px]:gap-16 min-[1100px]:px-10 min-[1100px]:py-12 min-[1440px]:px-[120px]">
        <div className="flex flex-col gap-5 min-[1100px]:gap-6">
          <GoogleRatingBadge onDark />

          <div className="flex flex-col gap-3">
            <h1 id="landing-hero-heading" className="eduvert-h1 text-balance text-eduvert-text-primary min-[1100px]:text-white">
              Become a Job-Ready Digital Marketer in 4 Months
            </h1>
            <p className="max-w-[46ch] eduvert-body-large text-pretty text-eduvert-text-secondary min-[1100px]:text-white/85">
              Learn by doing. Run live campaigns, work on real projects and master industry-relevant digital marketing tools.
            </p>
          </div>

          <ul className="flex flex-wrap gap-2">
            {facts.map((fact) => (
              <li key={fact.label} className="inline-flex min-h-9 items-center gap-2 rounded-eduvert-8 border border-eduvert-border-subtle bg-eduvert-surface-white px-3 eduvert-support font-eduvert-600 text-eduvert-text-primary min-[1100px]:border-white/25 min-[1100px]:bg-[rgb(20_22_30/0.35)] min-[1100px]:text-white">
                <span className="text-eduvert-action-primary min-[1100px]:text-eduvert-brand-yellow">{fact.icon}</span>
                {fact.label}
              </li>
            ))}
          </ul>

          <HeroFee />

          <div className="hidden flex-wrap gap-3 min-[1100px]:flex">
            <a
              href={demoHref}
              data-demo-course-slug={flagshipBooking.courseSlug}
              data-demo-course-label={flagshipBooking.courseLabel}
              className="inline-flex h-12 items-center gap-2 rounded-eduvert-8 bg-eduvert-action-primary px-6 eduvert-button text-eduvert-surface-white hover:bg-eduvert-action-hover"
            >
              Book My Free Demo
              <ArrowIcon size={18} />
            </a>
            <a href={phoneHref} className="inline-flex h-12 items-center gap-2 rounded-eduvert-8 border border-white/40 px-5 eduvert-button text-white hover:bg-white/10">
              <PhoneIcon size={17} />
              Call us
            </a>
          </div>
        </div>

        <EnquiryForm
          className="hero-rise [--i:3]"
          courseSlug={flagshipBooking.courseSlug}
          courseLabel={flagshipBooking.courseLabel}
          header={<IntakeAnnouncement wording="program" />}
          footer={
            <ul className="flex flex-wrap gap-x-4 gap-y-1 pt-2">
              {formPromises.map((promise) => (
                <li key={promise} className="inline-flex items-center gap-1.5 eduvert-support font-eduvert-500 text-eduvert-text-secondary">
                  <CheckIcon size={15} className="text-eduvert-action-primary" />
                  {promise}
                </li>
              ))}
            </ul>
          }
        />
      </div>
    </section>
  )
}

/** The fee, GST-inclusive first. Amounts come from the fee table the CRM also uses (data-ve-fixed keeps them out of the editor). */
function HeroFee() {
  return (
    <div className="grid gap-3 rounded-eduvert-12 border border-eduvert-border-subtle bg-eduvert-surface-white p-4 min-[480px]:grid-cols-[auto_minmax(0,1fr)] min-[480px]:gap-x-8 min-[1100px]:max-w-[560px] min-[1100px]:border-white/20 min-[1100px]:bg-[rgb(20_22_30/0.45)] min-[1100px]:px-5">
      <p className="flex flex-col">
        <span className="eduvert-h2 font-eduvert-700 tracking-[-0.025em] tabular-nums text-eduvert-text-primary min-[1100px]:text-white" data-ve-fixed="fee">
          {flagshipFee.total}
        </span>
        <span className="eduvert-support text-eduvert-text-secondary min-[1100px]:text-white/75">(Inclusive of GST)</span>
      </p>
      <dl className="grid content-center gap-1 border-t border-eduvert-border-subtle pt-3 eduvert-support min-[480px]:border-t-0 min-[480px]:border-l min-[480px]:pt-0 min-[480px]:pl-6 min-[1100px]:border-white/20">
        <div className="flex items-baseline justify-between gap-4">
          <dt className="text-eduvert-text-secondary min-[1100px]:text-white/75">GST 18%</dt>
          <dd className="font-eduvert-600 tabular-nums text-eduvert-text-primary min-[1100px]:text-white" data-ve-fixed="fee">{flagshipFee.gst}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-4">
          <dt className="text-eduvert-text-secondary min-[1100px]:text-white/75">Course fee (excl. GST)</dt>
          <dd className="font-eduvert-600 tabular-nums text-eduvert-text-primary min-[1100px]:text-white" data-ve-fixed="fee">{flagshipFee.base}</dd>
        </div>
      </dl>
      {flagshipFee.emiLabel ? (
        <p className="inline-flex items-center gap-2 eduvert-support font-eduvert-600 text-eduvert-action-primary min-[480px]:col-span-2 min-[1100px]:text-eduvert-brand-yellow" data-ve-fixed="fee">
          <CalendarIcon size={15} />
          {flagshipFee.emiLabel}
        </p>
      ) : null}
    </div>
  )
}

const transparentPixel = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
