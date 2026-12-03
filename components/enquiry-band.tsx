import { EnquiryForm } from "@/components/enquiry-form"
import { phoneHref, whatsAppHref } from "@/components/site-nav"

const reasons = [
  "Free demo class before you decide",
  "Small batches of 5–8 students",
  "Classroom in Seawoods, Navi Mumbai, or live online",
]

/**
 * The enquiry form for pages without one in their hero (home, about, blog…).
 * SiteFooter renders it, so every lead button on those pages has a form to
 * scroll to. Program and course pages turn it off: their form is in the hero.
 */
export function EnquiryBand() {
  return (
    <section aria-labelledby="enquiry-band-heading" className="bg-eduvert-tint-blue">
      <div className="mx-auto grid w-full max-w-[1200px] items-center gap-8 px-6 py-12 min-[1100px]:grid-cols-[minmax(0,1fr)_minmax(0,440px)] min-[1100px]:gap-16 min-[1100px]:px-10 min-[1100px]:py-20">
        <div className="grid gap-4">
          <p className="eduvert-support font-eduvert-700 tracking-[0.09em] text-eduvert-action-primary">START YOUR LEARNING JOURNEY</p>
          <h2 id="enquiry-band-heading" className="eduvert-h2 text-balance text-eduvert-text-primary">
            Talk to EduVert about the right course for you
          </h2>
          <ul className="grid gap-2.5">
            {reasons.map(reason => (
              <li key={reason} className="flex items-start gap-2.5 eduvert-body text-eduvert-text-primary">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true" className="mt-0.5 shrink-0 text-eduvert-action-primary">
                  <circle cx="10" cy="10" r="10" fill="currentColor" />
                  <path d="m6 10.2 2.6 2.6L14 7.4" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {reason}
              </li>
            ))}
          </ul>
          <p className="eduvert-support text-eduvert-text-secondary">
            Prefer to talk now?{" "}
            <a href={phoneHref} className="font-eduvert-600 text-eduvert-link underline underline-offset-4">Call +91 96196 78085</a>
            {" "}or{" "}
            <a href={whatsAppHref} target="_blank" rel="noreferrer" className="font-eduvert-600 text-eduvert-link underline underline-offset-4">WhatsApp us</a>.
          </p>
        </div>
        <EnquiryForm />
      </div>
    </section>
  )
}
