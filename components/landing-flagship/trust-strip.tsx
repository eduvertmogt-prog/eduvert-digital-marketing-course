import type { ReactNode } from "react"
import { companies } from "@/components/programs/placed-companies"
import { googleRating } from "./landing-data"
import { AwardIcon, CapIcon, GoogleIcon, PeopleIcon, Stars } from "./landing-icons"

const iconDisc = "grid size-12 shrink-0 place-items-center rounded-full bg-eduvert-surface-white shadow-[0_2px_8px_-2px_rgb(23_105_194/0.18)]"

const figures: { key: string; icon: ReactNode; value: ReactNode; label: ReactNode }[] = [
  {
    key: "students",
    icon: <span className={`${iconDisc} text-eduvert-action-primary`}><CapIcon size={26} /></span>,
    value: "5,000+",
    label: "students trained",
  },
  {
    key: "years",
    icon: <span className={`${iconDisc} text-eduvert-action-primary`}><AwardIcon size={26} /></span>,
    value: "15+ years",
    label: "teaching digital marketing",
  },
  {
    key: "rating",
    icon: <span className={iconDisc}><GoogleIcon size={24} /></span>,
    value: (
      <span className="inline-flex items-center gap-2.5">
        {googleRating.value}
        <Stars size={16} />
      </span>
    ),
    label: (
      <a href={googleRating.href} target="_blank" rel="noopener noreferrer" className="underline decoration-[rgb(23_105_194/0.3)] underline-offset-4 hover:text-eduvert-text-primary hover:decoration-current">
        {googleRating.count} Google reviews
      </a>
    ),
  },
  {
    key: "batch",
    icon: <span className={`${iconDisc} text-eduvert-action-primary`}><PeopleIcon size={26} /></span>,
    value: "5–8",
    label: "students per batch",
  },
]

/**
 * Proof right after the hero (Variation 2): the track record, the Google rating, batch size, then the companies
 * students were placed at with the placement disclaimer. The "placed at" logos moved up from near the end of the page.
 * The four figures read as one line of proof on a light blue panel (icon beside figure, thin dividers between), not
 * four boxed cards; the rating carries Google's own mark and stars and links to the reviews. The company logos keep
 * their own colours.
 */
export function TrustStrip() {
  return (
    <section aria-labelledby="trust-heading" className="border-b border-eduvert-border-subtle bg-eduvert-surface-white">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-10 px-6 py-10 min-[1100px]:gap-14 min-[1100px]:px-10 min-[1100px]:py-14 min-[1440px]:px-[120px]">
        <h2 id="trust-heading" className="sr-only">EduVert in numbers</h2>
        <ul className="grid grid-cols-2 gap-x-5 gap-y-7 rounded-eduvert-16 bg-eduvert-tint-blue px-5 py-6 min-[1100px]:grid-cols-4 min-[1100px]:gap-0 min-[1100px]:divide-x min-[1100px]:divide-[rgb(23_105_194/0.14)] min-[1100px]:px-2 min-[1100px]:py-7">
          {figures.map((figure) => (
            <li key={figure.key} className="flex flex-col gap-3 min-[1100px]:flex-row min-[1100px]:items-center min-[1100px]:gap-4 min-[1100px]:px-7">
              {figure.icon}
              <div className="flex flex-col gap-0.5">
                <p className="eduvert-h3 font-eduvert-700 tracking-[-0.02em] tabular-nums text-eduvert-text-primary min-[1100px]:text-[30px] min-[1100px]:leading-[36px]">{figure.value}</p>
                <p className="eduvert-support text-eduvert-text-secondary">{figure.label}</p>
              </div>
            </li>
          ))}
        </ul>

        <div className="flex flex-col items-center gap-6 text-center">
          <div className="flex w-full max-w-[960px] items-center gap-4">
            <span aria-hidden="true" className="h-px flex-1 bg-eduvert-border-subtle" />
            <h3 className="eduvert-body font-eduvert-600 text-balance text-eduvert-text-secondary">Proud to see our students placed at</h3>
            <span aria-hidden="true" className="h-px flex-1 bg-eduvert-border-subtle" />
          </div>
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
