import { programFees } from "@/components/program-fees"
import { flagshipQuestions, type FaqItem } from "@/components/programs/program-content"

/** The Google rating is shared with the course pages (components/google-rating.tsx). */
export { googleRating } from "@/components/google-rating"

export const flagshipFee = programFees.flagship

/** The fee answer worded GST-inclusive first, to match the hero and "Ready to start?" (Variation 2). */
const feeAnswer = `${flagshipFee.total} including 18% GST (Course fee ${flagshipFee.base} + GST ${flagshipFee.gst}).${
  flagshipFee.emiLabel ? ` ${flagshipFee.emiLabel}.` : ""
} Ask about the next batch when you book a demo or talk to a counsellor.`

/** The questions people ask before booking come first; all 12 stay. */
const decisionFirst = ["fees-batches", "beginner", "live-online", "career-support", "certificate"]

export const landingQuestions: FaqItem[] = [
  ...decisionFirst.map((id) => flagshipQuestions.find((question) => question.id === id)).filter((question): question is FaqItem => Boolean(question)),
  ...flagshipQuestions.filter((question) => !decisionFirst.includes(question.id)),
].map((question) => (question.id === "fees-batches" ? { ...question, answer: feeAnswer } : question))

/** How many questions show before "Show N more questions". */
export const questionsShown = decisionFirst.length

export const demoSteps = [
  { title: "Share your name & WhatsApp", detail: "Takes about 30 seconds." },
  { title: "Our counsellor calls you", detail: "Within 24 hours to pick a demo slot that suits you.", highlight: "Within 24 hours" },
  { title: "Attend a demo class", detail: "In our Seawoods classroom or live online." },
  { title: "Get your plan", detail: "Batch timing, EMI options and the career path that fits you." },
]
