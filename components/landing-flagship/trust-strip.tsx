import type { ReactNode } from "react"
import { companies } from "@/components/programs/placed-companies"
import { googleRating } from "./landing-data"
import { AwardIcon, CapIcon, PeopleIcon, StarIcon } from "./landing-icons"

const figures: { icon: ReactNode; value: ReactNode; label: ReactNode }[] = [
  { icon: <CapIcon />, value: "5,000+", label: "students trained" },
  { icon: <AwardIcon />, value: "15+ years", label: "teaching digital marketing" },
  {
    icon: <StarIcon />,
    value: <span className="rounded-eduvert-8 bg-eduvert-tint-yellow px-1.5">{googleRating.value}</span>,
    label: (
      <>
        Google rating · <span className="font-eduvert-600 text-eduvert-text-primary">{googleRating.count}</span> reviews
      </>
    ),
  },
  { icon: <PeopleIcon />, value: "5–8", label: "students per batch" },
]

/**
 * Proof right after the hero (Variation 2): the track record, the Google rating, batch size, then the companies
 * students were placed at with the placement disclaimer. The "placed at" logos moved up from near the end of the page.
 */
export function TrustStrip() {
  return (
    <section aria-labelledby="trust-heading" className="border-b border-eduvert-border-subtle bg-eduvert-surface-white">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-10 px-6 py-10 min-[1100px]:gap-12 min-[1100px]:px-10 min-[1100px]:py-14 min-[1440px]:px-[120px]">
        <h2 id="trust-heading" className="sr-only">EduVert in numbers</h2>
        <ul className="grid grid-cols-2 overflow-hidden rounded-eduvert-16 border border-eduvert-border-subtle bg-eduvert-canvas-warm min-[1100px]:grid-cols-4">
          {figures.map((figure, index) => (
            <li
              key={index}
              className={`flex flex-col gap-2 p-5 min-[1100px]:px-7 min-[1100px]:py-6 ${index % 2 === 1 ? "border-l border-eduvert-border-subtle" : ""} ${index >= 2 ? "border-t border-eduvert-border-subtle min-[1100px]:border-t-0" : ""} ${index === 2 ? "min-[1100px]:border-l" : ""}`}
            >
              <span className="grid size-9 place-items-center rounded-eduvert-8 bg-eduvert-surface-white text-eduvert-action-primary">{figure.icon}</span>
              <p className="eduvert-h3 font-eduvert-700 tracking-[-0.02em] tabular-nums text-eduvert-text-primary">
                {figure.value}
              </p>
              <p className="eduvert-support text-eduvert-text-secondary">{figure.label}</p>
            </li>
          ))}
        </ul>

        <div className="flex flex-col items-center gap-6 text-center">
          <h3 className="eduvert-h4 text-eduvert-text-primary">Proud to see our students placed at</h3>
          <ul className="grid w-full grid-cols-2 items-center gap-x-6 gap-y-6 min-[700px]:grid-cols-5 min-[1100px]:max-w-[960px]">
            {companies.map((company) => (
              <li key={company.name} className="flex h-14 items-center justify-center last:col-span-2 min-[700px]:last:col-span-1">
                <img src={company.src} alt={company.name} width={company.width} height={company.height} loading="lazy" decoding="async" className={`w-auto max-w-full object-contain ${company.className}`} />
              </li>
            ))}
          </ul>
          <p className="eduvert-support text-eduvert-text-secondary">Placement assistance for every learner. Employment is not guaranteed.</p>
        </div>
      </div>
    </section>
  )
}
