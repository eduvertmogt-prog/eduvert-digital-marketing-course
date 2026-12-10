import { mapHref } from "@/components/contact-details"
import { GoogleIcon, Stars } from "@/components/landing-flagship/landing-icons"

/**
 * EduVert's Google rating, supplied by EduVert (Landing page recommendation, Variation 2, Dec 2026). "Read all
 * reviews on Google" opens EduVert's Google Maps listing (the same search the site uses for directions), which shows
 * the reviews. Change the numbers or the link here and every badge, tile and summary follows.
 */
export const googleRating = {
  value: "4.9",
  count: "500+",
  href: mapHref,
}

/**
 * The rating badge that sits above a hero headline: Google's G, five stars, "4.9 on Google · 500+ reviews".
 * `onDark`: on a computer the hero has a dark photo behind it (the flagship ad landing page).
 */
export function GoogleRatingBadge({ onDark = false }: { onDark?: boolean }) {
  return (
    <p
      className={`inline-flex w-fit items-center gap-x-1.5 rounded-full border border-eduvert-border-subtle bg-eduvert-surface-white py-1.5 pr-3 pl-2 text-[13px] leading-[18px] text-eduvert-text-primary min-[480px]:gap-x-2 min-[480px]:pr-3.5 min-[480px]:eduvert-support ${
        onDark ? "min-[1100px]:border-white/20 min-[1100px]:bg-white/95" : ""
      }`}
    >
      <GoogleIcon size={18} />
      <Stars size={12} />
      <span className="rounded-eduvert-8 bg-eduvert-tint-yellow px-1.5 font-eduvert-700 tabular-nums">{googleRating.value}</span>
      <span>on Google</span>
      <span aria-hidden="true" className="text-eduvert-text-secondary">·</span>
      <span>
        <span className="font-eduvert-700 tabular-nums">{googleRating.count}</span> reviews
      </span>
    </p>
  )
}
