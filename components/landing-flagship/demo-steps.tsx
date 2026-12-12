import type { ReactNode } from "react"
import { flagshipBooking } from "@/components/programs/flagship-booking"
import { demoHref, whatsAppHref } from "@/components/site-nav"
import { demoSteps } from "./landing-data"
import { ArrowIcon, ChatIcon, PhoneIcon, PlanIcon, ScreenIcon, WhatsAppIcon } from "./landing-icons"

const icons: ReactNode[] = [<ChatIcon key="chat" />, <PhoneIcon key="phone" />, <ScreenIcon key="screen" />, <PlanIcon key="plan" />]

/**
 * What happens after a visitor shares their number (Variation 2): four steps in order, and plainly no payment and no
 * commitment. The steps are a real sequence, so they carry numbers; a line joins them.
 */
export function DemoSteps() {
  return (
    <section aria-labelledby="demo-steps-heading" className="bg-eduvert-surface-white">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-10 px-6 py-12 min-[1100px]:items-center min-[1100px]:px-10 min-[1100px]:py-16 min-[1440px]:px-[120px]">
        <div className="flex max-w-[640px] flex-col gap-2 min-[1100px]:items-center min-[1100px]:text-center">
          <h2 id="demo-steps-heading" className="eduvert-h2 text-balance tracking-[-0.025em] text-eduvert-text-primary">How your free demo works</h2>
          <p className="eduvert-body-large text-eduvert-text-secondary">No payment and no commitment. Just see how we teach and ask your questions.</p>
        </div>

        <ol className="demo-steps grid w-full gap-0 min-[1100px]:grid-cols-4 min-[1100px]:gap-8">
          {demoSteps.map((step, index) => (
            <li key={step.title} className="demo-step relative grid grid-cols-[44px_minmax(0,1fr)] gap-x-4 pb-7 last:pb-0 min-[1100px]:grid-cols-1 min-[1100px]:gap-y-4 min-[1100px]:pb-0">
              <span className="relative z-10 grid size-11 place-items-center rounded-full bg-eduvert-tint-blue text-eduvert-action-primary ring-4 ring-eduvert-surface-white">
                {icons[index]}
              </span>
              <div className="flex flex-col gap-1 pt-1 min-[1100px]:pt-0">
                <h3 className="flex items-baseline gap-2 eduvert-h4 text-eduvert-text-primary">
                  <span className="eduvert-support font-eduvert-700 tabular-nums text-eduvert-action-primary">{index + 1}.</span>
                  {step.title}
                </h3>
                <p className="eduvert-body text-eduvert-text-secondary">
                  {step.highlight ? (
                    <>
                      <mark className="rounded-eduvert-8 bg-eduvert-tint-yellow px-1 font-eduvert-600 text-eduvert-text-primary">{step.highlight}</mark>
                      {step.detail.slice(step.highlight.length)}
                    </>
                  ) : (
                    step.detail
                  )}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <div className="flex flex-col gap-3 min-[600px]:flex-row min-[600px]:items-center min-[1100px]:flex-col">
          <a
            href={demoHref}
            data-demo-course-slug={flagshipBooking.courseSlug}
            data-demo-course-label={flagshipBooking.courseLabel}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-eduvert-8 bg-eduvert-action-primary px-6 eduvert-button text-eduvert-surface-white hover:bg-eduvert-action-hover"
          >
            Start Your Learning Journey
            <ArrowIcon size={18} />
          </a>
          <p className="eduvert-support text-eduvert-text-secondary">
            Prefer to chat first?{" "}
            <a href={whatsAppHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-eduvert-700 text-[#176443] underline-offset-4 hover:underline">
              <WhatsAppIcon size={15} />
              WhatsApp us
            </a>
          </p>
        </div>
      </div>
    </section>
  )
}
