/**
 * Companies where EduVert students have been placed (client-supplied list, Dec 2026).
 *
 * Logos: WebMD, Zomato and Agni from EduVert's own site; LifeForce from
 * lifeforce.in; dentsu's current wordmark from Wikimedia Commons (EduVert's
 * copy was the pre-2020 "dentsu aegis network" logo). Heights are set per logo
 * so the wordmarks look the same size rather than measure the same size.
 */
export const companies = [
  { name: "WebMD", src: "/images/companies/webmd.png", width: 800, height: 200, className: "h-7 min-[1100px]:h-9" },
  { name: "dentsu", src: "/images/companies/dentsu.svg", width: 402, height: 85, className: "h-6 min-[1100px]:h-8" },
  { name: "Zomato", src: "/images/companies/zomato.png", width: 800, height: 171, className: "h-6 min-[1100px]:h-8" },
  { name: "LifeForce Homeopathy", src: "/images/companies/lifeforce.png", width: 1140, height: 330, className: "h-9 min-[1100px]:h-11" },
  { name: "Agni", src: "/images/companies/agni.jpg", width: 215, height: 140, className: "h-14 min-[1100px]:h-16" },
]

export function PlacedCompanies() {
  return (
    <section aria-labelledby="placed-companies-heading" className="border-y border-eduvert-border-subtle bg-eduvert-surface-white">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center gap-8 px-6 py-12 text-center min-[1100px]:gap-10 min-[1100px]:px-10 min-[1100px]:py-16 min-[1440px]:px-[120px]">
        <div className="flex flex-col gap-3">
          <p className="eduvert-support font-eduvert-700 tracking-[0.09em] text-eduvert-action-primary">PLACEMENTS</p>
          <h2 id="placed-companies-heading" className="eduvert-h2 text-balance tracking-[-0.025em] text-eduvert-text-primary">
            Proud to See Our Students Placed At
          </h2>
        </div>
        <ul className="grid w-full grid-cols-2 items-center gap-x-6 gap-y-10 min-[700px]:grid-cols-3 min-[1100px]:grid-cols-5">
          {companies.map(company => (
            <li key={company.name} className="flex h-16 items-center justify-center last:col-span-2 min-[700px]:last:col-span-1">
              <img
                src={company.src}
                alt={company.name}
                width={company.width}
                height={company.height}
                loading="lazy"
                decoding="async"
                className={`w-auto max-w-full object-contain ${company.className}`}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
