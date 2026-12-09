import { CountUp } from "@/components/count-up"

/**
 * Authority figures supplied by the client (Dec 2026).
 *
 * "100%" is worded as placement assistance, not "students placed": the page
 * also states that employment is not guaranteed, and the two must agree.
 */
export const stats = [
  { value: "5,000+", label: "Students Trained" },
  { value: "100%", label: "Placement Assistance" },
  { value: "15+", label: "Years of Expertise" },
  { value: "120+", label: "Learning Hours" },
]

export function ProgramAuthority() {
  return (
    <section aria-label="EduVert in numbers" className="border-y border-eduvert-border-subtle bg-eduvert-surface-white">
      <dl className="mx-auto grid w-full max-w-[1440px] grid-cols-2 gap-y-8 px-6 py-10 min-[1100px]:grid-cols-4 min-[1100px]:px-10 min-[1100px]:py-12 min-[1440px]:px-[120px]">
        {stats.map((stat, index) => (
          <div
            key={stat.label}
            className={`flex flex-col items-center gap-1 border-eduvert-border-subtle px-2 text-center ${index % 2 === 1 ? "border-l" : ""} min-[1100px]:border-l min-[1100px]:first:border-l-0`}
          >
            <dt className="eduvert-support font-eduvert-700 tracking-[0.06em] uppercase text-eduvert-text-primary">{stat.label}</dt>
            <dd className="order-first text-[40px] leading-none font-eduvert-700 tracking-[-0.04em] tabular-nums text-eduvert-action-primary min-[1100px]:text-[56px]">
              <CountUp value={stat.value} />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
