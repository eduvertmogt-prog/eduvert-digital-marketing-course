import { Reveal } from "@/components/reveal"
import { ShortCard } from "@/components/shorts"
import { shorts } from "@/components/shorts-data"
import { featuredReview, otherReviews, reviewSource } from "@/components/testimonials/reviews-data"

/** The fuller review excerpts read best on the landing page; the one-line fragments stay on /testimonials. */
const landingReviewNames = ["Sabaali Khan", "SIDD", "Tejas Dandekar", "Ruma Kazi"]
const landingReviews = landingReviewNames
  .map(name => otherReviews.find(review => review.name === name))
  .filter((review): review is (typeof otherReviews)[number] => Boolean(review))

/**
 * Student testimonials for the program landing page: four student video
 * Shorts (players load only on tap) and Google review excerpts, all on the
 * page, so visitors don't have to leave it to see proof.
 */
export function ProgramTestimonials() {
  return (
    <section id="student-testimonials" aria-labelledby="student-testimonials-heading" className="bg-eduvert-tint-soft-blue">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-6 py-12 min-[1100px]:gap-10 min-[1100px]:px-10 min-[1100px]:py-16 min-[1440px]:px-[120px]">
        <div className="flex max-w-[720px] flex-col gap-3">
          <p className="eduvert-support font-eduvert-700 tracking-[0.09em] text-eduvert-action-primary">STUDENT TESTIMONIALS</p>
          <h2 id="student-testimonials-heading" className="eduvert-h2 text-balance tracking-[-0.025em] text-eduvert-text-primary">
            Hear It From Our Students
          </h2>
          <p className="eduvert-body-large text-eduvert-text-secondary">Real experiences from students who learned digital marketing at EduVert.</p>
        </div>

        <div className="shorts-row -mx-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-2 min-[1100px]:mx-0 min-[1100px]:grid min-[1100px]:snap-none min-[1100px]:grid-cols-4 min-[1100px]:overflow-visible min-[1100px]:px-0">
          {shorts.map((short, index) => (
            <Reveal key={short.id} delay={index * 70} className="min-w-0 shrink-0 snap-start">
              <ShortCard short={short} />
            </Reveal>
          ))}
        </div>

        <div className="grid gap-4 min-[1100px]:grid-cols-3">
          <figure className="flex flex-col justify-between gap-6 rounded-eduvert-16 bg-eduvert-action-primary px-6 py-7 text-eduvert-surface-white min-[1100px]:row-span-2 min-[1100px]:px-8 min-[1100px]:py-9">
            <div className="flex flex-col gap-4">
              <QuoteMark className="text-eduvert-brand-yellow" />
              <blockquote className="eduvert-h3 tracking-[-0.02em]">{featuredReview.quote}</blockquote>
            </div>
            <ReviewCredit name={featuredReview.name} inverse />
          </figure>
          {landingReviews.map(review => (
            <figure key={review.name} data-lift className="flex flex-col justify-between gap-5 rounded-eduvert-16 bg-eduvert-surface-white px-6 py-6">
              <div className="flex flex-col gap-3">
                <QuoteMark className="text-eduvert-brand-yellow" />
                <blockquote className="eduvert-body font-eduvert-500 text-eduvert-text-primary">{review.quote}</blockquote>
              </div>
              <ReviewCredit name={review.name} />
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}

function ReviewCredit({ name, inverse = false }: { name: string; inverse?: boolean }) {
  return (
    <figcaption className="flex flex-col gap-0.5">
      <span className={`eduvert-body font-eduvert-700 ${inverse ? "" : "text-eduvert-text-primary"}`}>{name}</span>
      <span className={`eduvert-support ${inverse ? "text-white/80" : "text-eduvert-text-secondary"}`}>{reviewSource}</span>
    </figcaption>
  )
}

function QuoteMark({ className = "" }: { className?: string }) {
  return (
    <svg width="28" height="22" viewBox="0 0 28 22" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M0 22V12.6C0 5.4 3.9 1.2 11.2 0l1.3 3.2C8.3 4.3 6.4 6.8 6.3 10.4H11.6V22H0Zm15.8 0V12.6C15.8 5.4 19.7 1.2 27 0l1 3.2c-4.2 1.1-6.1 3.6-6.2 7.2h5.3V22H15.8Z" />
    </svg>
  )
}
