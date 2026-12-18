import { ButtonLink } from "@/components/button-link"
import { demoHref, liveClassSectionId, phoneHref } from "@/components/site-nav"

/**
 * The homepage's demo-session section. Visitors ask for a demo session through the site-wide demo dialog and the team
 * calls them to arrange it; no class schedule, seat count or session list is shown or booked here.
 */
export function LiveClassDemo() {
  return (
    <section id={liveClassSectionId} aria-labelledby="live-class-heading" className="scroll-mt-6 border-t border-eduvert-border-subtle bg-eduvert-tint-soft-blue">
      <div className="mx-auto grid w-full max-w-[1440px] items-start gap-8 px-6 py-10 min-[950px]:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] min-[950px]:gap-12 min-[1100px]:px-10 min-[1100px]:py-16 min-[1440px]:px-[120px]">
        <div className="max-w-[590px] space-y-4">
          <h2 id="live-class-heading" className="eduvert-h2 text-balance text-eduvert-text-primary">Experience a class, not a sales pitch</h2>
          <p className="eduvert-body-large text-eduvert-text-secondary">Sit in on a live 60-minute session in the batch timing that suits you:</p>
          <ul className="list-disc space-y-3 pl-5 eduvert-body text-eduvert-text-primary">
            <li>Live and interactive, with real students and a real trainer</li>
            <li>Choose any batch: morning, afternoon, evening or Sunday</li>
            <li>Classroom in Seawoods or live online</li>
            <li>Ask your questions and meet the counsellor after the session</li>
          </ul>
        </div>
        <div className="grid min-w-0 gap-4 rounded-eduvert-16 border border-eduvert-border-subtle bg-eduvert-surface-white p-5 sm:p-7">
          <h3 className="eduvert-h4 text-eduvert-text-primary">Start Your Learning Journey</h3>
          <p className="eduvert-body text-eduvert-text-secondary">
            Share your mobile number and EduVert will call you to arrange a session at a time that suits you.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <ButtonLink href={demoHref} size="course" className="flex-none px-5" data-demo-intent="free_demo">
              Start Your Learning Journey
            </ButtonLink>
            <a href={phoneHref} className="inline-flex min-h-11 items-center eduvert-button text-eduvert-link underline underline-offset-4">Call EduVert</a>
          </div>
        </div>
      </div>
    </section>
  )
}
