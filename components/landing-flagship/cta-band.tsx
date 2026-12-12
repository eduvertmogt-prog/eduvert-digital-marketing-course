import { flagshipBooking } from "@/components/programs/flagship-booking"
import { demoHref, syllabusHref, whatsAppHref } from "@/components/site-nav"
import { ArrowIcon, DownloadIcon, WhatsAppIcon } from "./landing-icons"

/**
 * The next step, offered right after the seven modules (Variation 2): book a free demo, WhatsApp the team, or
 * download the syllabus. All three are links the page already has.
 */
export function CtaBand() {
  return (
    <section aria-labelledby="cta-band-heading" className="bg-eduvert-action-primary text-eduvert-surface-white">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-6 py-10 min-[1100px]:flex-row min-[1100px]:items-center min-[1100px]:justify-between min-[1100px]:gap-12 min-[1100px]:px-10 min-[1100px]:py-12 min-[1440px]:px-[120px]">
        <div className="flex max-w-[560px] flex-col gap-2">
          <h2 id="cta-band-heading" className="eduvert-h3 text-balance">Want to see a class before you decide?</h2>
          <p className="eduvert-body text-white/85">Book a free demo. Attend in Seawoods, Navi Mumbai or live online.</p>
        </div>
        <div className="flex flex-col gap-3 min-[600px]:flex-row min-[600px]:flex-wrap min-[600px]:items-center">
          <a
            href={demoHref}
            data-demo-course-slug={flagshipBooking.courseSlug}
            data-demo-course-label={flagshipBooking.courseLabel}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-eduvert-8 bg-eduvert-surface-white px-6 eduvert-button text-eduvert-action-primary hover:bg-eduvert-tint-blue"
          >
            Start Your Learning Journey
            <ArrowIcon size={18} />
          </a>
          <a href={whatsAppHref} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center justify-center gap-2 rounded-eduvert-8 bg-[#176443] px-5 eduvert-button text-eduvert-surface-white hover:bg-[#125137]">
            <WhatsAppIcon size={18} />
            WhatsApp us
          </a>
          <a href={syllabusHref} download className="inline-flex min-h-12 items-center justify-center gap-2 px-2 eduvert-button text-eduvert-surface-white underline underline-offset-4 hover:text-white/85">
            <DownloadIcon size={18} />
            Download syllabus
          </a>
        </div>
      </div>
    </section>
  )
}
