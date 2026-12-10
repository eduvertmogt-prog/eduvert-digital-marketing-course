import { ShortCard } from "@/components/shorts"
import { shorts } from "@/components/shorts-data"
import { featuredReview, otherReviews } from "@/components/testimonials/reviews-data"
import { googleRating } from "./landing-data"
import { GoogleIcon, Stars } from "./landing-icons"

const reviewNames = ["Sabaali Khan", "SIDD", "Tejas Dandekar", "Ruma Kazi"]
const reviews = [
  featuredReview,
  ...reviewNames.map((name) => otherReviews.find((review) => review.name === name)).filter((review): review is (typeof otherReviews)[number] => Boolean(review)),
]

// 28qywg6u-W8 has a landscape title-card thumbnail that crops to broken text in a portrait card.
const videos = shorts.filter((short) => short.id !== "28qywg6u-W8")

/**
 * Every review on the landing page in one block under the overall Google rating (Variation 2): the student videos,
 * then the review excerpts, which become a swipe row on a phone.
 */
export function LandingReviews() {
  return (
    <section id="student-testimonials" aria-labelledby="landing-reviews-heading" className="bg-eduvert-tint-soft-blue">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-6 py-12 min-[1100px]:gap-10 min-[1100px]:px-10 min-[1100px]:py-16 min-[1440px]:px-[120px]">
        <div className="grid gap-6 min-[1100px]:grid-cols-[minmax(0,1fr)_minmax(0,420px)] min-[1100px]:items-end min-[1100px]:gap-12">
          <div className="flex max-w-[640px] flex-col gap-3">
            <h2 id="landing-reviews-heading" className="eduvert-h2 text-balance tracking-[-0.025em] text-eduvert-text-primary">
              Hear it from our students
            </h2>
            <p className="eduvert-body-large text-eduvert-text-secondary">Real experiences from students who learned digital marketing at EduVert.</p>
          </div>
          <div className="flex items-center gap-3 rounded-eduvert-16 border border-eduvert-border-subtle bg-eduvert-surface-white p-4 min-[480px]:gap-4 min-[480px]:p-5">
            <GoogleIcon size={28} className="min-[480px]:size-8" />
            <span className="rounded-eduvert-8 bg-eduvert-tint-yellow px-2 text-[32px] leading-[40px] min-[480px]:text-[40px] min-[480px]:leading-[48px] font-eduvert-700 tracking-[-0.03em] tabular-nums text-eduvert-text-primary">
              {googleRating.value}
            </span>
            <div className="flex min-w-0 flex-col gap-1">
              <Stars size={15} />
              <p className="eduvert-support text-eduvert-text-secondary">
                Based on <span className="font-eduvert-700 text-eduvert-text-primary">{googleRating.count}</span> Google reviews
              </p>
              <a href={googleRating.href} target="_blank" rel="noopener noreferrer" className="w-fit eduvert-support font-eduvert-700 text-eduvert-link underline-offset-4 hover:underline">
                Read all reviews on Google
              </a>
            </div>
          </div>
        </div>

        <div className="grid gap-6 min-[1100px]:grid-cols-[minmax(0,1fr)_auto] min-[1100px]:gap-4">
          <div className="hidden min-[1100px]:flex">
            <ReviewCard review={featuredReview} featured />
          </div>
          <div className="shorts-row -mx-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-2 min-[1100px]:mx-0 min-[1100px]:overflow-visible min-[1100px]:px-0 min-[1100px]:pb-0">
            {videos.map((short) => (
              <ShortCard key={short.id} short={short} />
            ))}
          </div>
        </div>

        {/* A phone swipes through every review, the featured one first; a computer shows it beside the videos instead. */}
        <ul className="-mx-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-2 min-[1100px]:mx-0 min-[1100px]:grid min-[1100px]:snap-none min-[1100px]:grid-cols-4 min-[1100px]:overflow-visible min-[1100px]:px-0 min-[1100px]:pb-0">
          {reviews.map((review, index) => (
            <li key={review.name} className={`flex w-[84%] max-w-[340px] shrink-0 snap-start min-[1100px]:w-auto min-[1100px]:max-w-none ${index === 0 ? "min-[1100px]:hidden" : ""}`}>
              <ReviewCard review={review} featured={index === 0} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function ReviewCard({ review, featured = false }: { review: { name: string; quote: string }; featured?: boolean }) {
  return (
    <figure
      className={`flex w-full flex-col justify-between gap-6 rounded-eduvert-16 p-6 ${
        featured ? "bg-eduvert-action-primary text-eduvert-surface-white min-[1100px]:p-8" : "border border-eduvert-border-subtle bg-eduvert-surface-white"
      }`}
    >
      <blockquote
        className={
          featured
            ? "text-[26px] leading-[32px] font-eduvert-700 tracking-[-0.02em] text-balance min-[1100px]:text-[36px] min-[1100px]:leading-[42px]"
            : "eduvert-body font-eduvert-500 text-eduvert-text-primary"
        }
      >
        {review.quote}
      </blockquote>
      <figcaption className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className={`grid size-9 shrink-0 place-items-center rounded-full eduvert-support font-eduvert-700 ${featured ? "bg-white/15 text-white" : "bg-eduvert-tint-blue text-eduvert-action-primary"}`}
        >
          {initials(review.name)}
        </span>
        <span className="flex flex-col">
          <span className={`eduvert-body font-eduvert-700 ${featured ? "" : "text-eduvert-text-primary"}`}>{review.name}</span>
          <span className={`eduvert-support ${featured ? "text-white/80" : "text-eduvert-text-secondary"}`}>Review excerpt · Google</span>
        </span>
      </figcaption>
    </figure>
  )
}

function initials(name: string) {
  const parts = name.split(" ").filter(Boolean)
  return parts.length > 1 ? `${parts[0][0]}${parts[parts.length - 1][0]}` : name[0]
}
