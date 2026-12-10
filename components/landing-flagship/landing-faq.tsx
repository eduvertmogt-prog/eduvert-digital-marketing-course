import type { FaqItem } from "@/components/programs/program-content"
import { whatsAppHref } from "@/components/site-nav"
import { landingQuestions, questionsShown } from "./landing-data"
import { ChevronIcon, PlusIcon, WhatsAppIcon } from "./landing-icons"

/**
 * Program FAQs with the decision questions first (Variation 2): fee and EMI, prior experience, classroom or online,
 * placement and certificate show; the other seven open with "Show 7 more questions". All 12 stay on the page (native
 * <details>, so the answers are in the HTML for search and work without JavaScript).
 */
export function LandingFaq() {
  const first = landingQuestions.slice(0, questionsShown)
  const more = landingQuestions.slice(questionsShown)

  return (
    <section id="flagship-questions" aria-labelledby="flagship-questions-heading" className="bg-eduvert-canvas-warm">
      <div className="mx-auto grid w-full max-w-[1440px] gap-8 px-6 py-12 min-[1100px]:grid-cols-[minmax(0,360px)_minmax(0,1fr)] min-[1100px]:gap-16 min-[1100px]:px-10 min-[1100px]:py-16 min-[1440px]:px-[120px]">
        <div className="flex flex-col items-start gap-3 min-[1100px]:sticky min-[1100px]:top-28 min-[1100px]:self-start">
          <h2 id="flagship-questions-heading" className="eduvert-h2 tracking-[-0.025em] text-eduvert-text-primary">Program FAQs</h2>
          <p className="eduvert-body text-eduvert-text-secondary">Still have a question? Our counsellor will answer it on WhatsApp.</p>
          <a href={whatsAppHref} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex h-12 items-center gap-2 rounded-eduvert-8 bg-[#176443] px-5 eduvert-button text-eduvert-surface-white hover:bg-[#125137]">
            <WhatsAppIcon size={18} />
            Ask on WhatsApp
          </a>
        </div>

        <div className="flex flex-col gap-3">
          {first.map((question) => (
            <Question key={question.id} question={question} />
          ))}
          {more.length ? (
            <details className="group/more">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 rounded-eduvert-12 border border-dashed border-[rgb(36_37_43/0.18)] px-5 eduvert-body font-eduvert-600 text-eduvert-text-secondary hover:text-eduvert-text-primary group-open/more:hidden [&::-webkit-details-marker]:hidden">
                Show {more.length} more questions
                <ChevronIcon className="text-eduvert-action-primary" />
              </summary>
              <div className="flex flex-col gap-3">
                {more.map((question) => (
                  <Question key={question.id} question={question} />
                ))}
              </div>
            </details>
          ) : null}
        </div>
      </div>
    </section>
  )
}

function Question({ question }: { question: FaqItem }) {
  return (
    <details className="group rounded-eduvert-12 border border-eduvert-border-subtle bg-eduvert-surface-white open:shadow-[0_12px_28px_-20px_rgb(36_37_43/0.35)]">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 eduvert-body font-eduvert-600 text-eduvert-text-primary [&::-webkit-details-marker]:hidden">
        {question.question}
        <PlusIcon className="text-eduvert-action-primary transition-transform duration-200 group-open:rotate-45" />
      </summary>
      <p className="px-5 pb-5 eduvert-body max-w-[70ch] text-eduvert-text-secondary">{question.answer}</p>
    </details>
  )
}
