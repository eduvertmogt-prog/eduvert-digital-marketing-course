import { LeadFormInline } from "@/components/lead-form/site-lead-form"
import { flagshipBooking } from "@/components/programs/flagship-booking"
import { demoHref } from "@/components/site-nav"
import { flagshipFee } from "./landing-data"
import { CalendarIcon } from "./landing-icons"

/**
 * The close of the flagship ad landing page (Variation 2): the fee shown the same way as the hero (GST-inclusive
 * first) beside the two-step demo form. The id is the sticky demo bar's stop point (FlagshipStickyDemo); the hero
 * form keeps id="enquiry", so this second form is the plain inline one.
 */
export function ReadyToStart() {
  return (
    <section id="flagship-final-booking" aria-labelledby="ready-heading" className="bg-eduvert-tint-yellow">
      <div className="mx-auto grid w-full max-w-[1440px] gap-8 px-6 py-12 min-[1100px]:grid-cols-[minmax(0,1fr)_minmax(0,440px)] min-[1100px]:items-center min-[1100px]:gap-16 min-[1100px]:px-10 min-[1100px]:py-16 min-[1440px]:px-[120px]">
        <div className="flex flex-col gap-6">
          <div className="flex max-w-[560px] flex-col gap-2">
            <h2 id="ready-heading" className="eduvert-h2 tracking-[-0.025em] text-eduvert-text-primary">Ready to start?</h2>
            <p className="eduvert-body-large text-eduvert-text-secondary">Book your free demo here and ask about the next batch when our counsellor calls.</p>
          </div>

          <div className="flex w-full max-w-[440px] flex-col gap-4 rounded-eduvert-16 border border-[rgb(36_37_43/0.1)] bg-eduvert-surface-white p-6">
            <p className="flex flex-col">
              <span className="text-[40px] leading-[46px] font-eduvert-700 tracking-[-0.025em] tabular-nums text-eduvert-text-primary" data-ve-fixed="fee">
                {flagshipFee.total}
              </span>
              <span className="eduvert-support text-eduvert-text-secondary">(Inclusive of GST)</span>
            </p>
            <dl className="flex flex-col gap-1.5 border-t border-eduvert-border-subtle pt-4 eduvert-body">
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-eduvert-text-secondary">GST 18%</dt>
                <dd className="font-eduvert-600 tabular-nums text-eduvert-text-primary" data-ve-fixed="fee">{flagshipFee.gst}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-eduvert-text-secondary">Course fee (excl. GST)</dt>
                <dd className="font-eduvert-600 tabular-nums text-eduvert-text-primary" data-ve-fixed="fee">{flagshipFee.base}</dd>
              </div>
            </dl>
            {flagshipFee.emiLabel ? (
              <p className="inline-flex items-center gap-2 eduvert-support font-eduvert-600 text-eduvert-action-primary" data-ve-fixed="fee">
                <CalendarIcon size={15} />
                {flagshipFee.emiLabel}
              </p>
            ) : null}
          </div>

          <a
            href={demoHref}
            data-demo-intent="counsellor_callback"
            data-demo-course-slug={flagshipBooking.courseSlug}
            data-demo-course-label={flagshipBooking.courseLabel}
            className="inline-flex h-12 w-fit items-center justify-center rounded-eduvert-8 border border-[rgb(36_37_43/0.2)] px-5 eduvert-button text-eduvert-text-primary hover:bg-eduvert-surface-white"
          >
            Talk to Our Counsellor
          </a>
        </div>

        <div className="enquiry-card">
          <LeadFormInline courseSlug={flagshipBooking.courseSlug} />
        </div>
      </div>
    </section>
  )
}
