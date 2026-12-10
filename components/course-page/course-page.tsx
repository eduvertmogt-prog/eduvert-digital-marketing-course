import type { CSSProperties, ReactNode } from "react"
import { coursePages, instituteProof, type CoursePageData, type CourseSlug } from "@/components/course-page/course-page-data"
import { VideoTile } from "@/components/course-page/video-tile"
import { EnquiryForm } from "@/components/enquiry-form"
import { GoogleRatingBadge } from "@/components/google-rating"
import { ShortCard } from "@/components/shorts"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { coursesHref, demoHref, phoneHref } from "@/components/site-nav"
import { ToolBadge } from "@/components/tools/tools-section"

/**
 * The shared course page: one design for all five courses, filled from components/course-page/course-page-data.ts.
 * Real students make the case first (the voice wall beside the offer), then the page shows what the learner will
 * practise and learn, more student voices, the comparison checklist, and closes on the fee and the enquiry form.
 */
export function CoursePage({ slug }: { slug: CourseSlug }) {
  const course = coursePages[slug]

  return (
    <>
      <SiteHeader />
      <main className="course-page">
        <Hero course={course} />
        <Practice course={course} />
        <Curriculum course={course} />
        <StudentVoices />
        {course.tools ? <Tools course={course} /> : <Skills course={course} />}
        <Fit course={course} />
        {course.career ? <Career career={course.career} /> : null}
        <PlacedAt />
        <Faqs course={course} />
        <Close course={course} />
      </main>
      <SiteFooter enquiry={false} />
    </>
  )
}

const shell = "mx-auto w-full max-w-[1440px] px-6 min-[1100px]:px-10 min-[1440px]:px-[120px]"

/* ---------- first viewport: the offer beside the voice wall ---------- */

function Hero({ course }: { course: CoursePageData }) {
  const { leadReview, reviews, shorts, figures } = instituteProof
  const sideReview = reviews.find((review) => review.name === "Sabaali Khan") ?? reviews[0]
  const story = shorts.find((short) => short.id === "EQOAhg6z_UA") ?? shorts[0]

  return (
    <section aria-labelledby="course-title" className="bg-eduvert-canvas-warm">
      <div className={`${shell} grid grid-cols-[minmax(0,1fr)] gap-8 pt-6 pb-12 min-[1100px]:grid-cols-[minmax(0,540px)_minmax(0,1fr)] min-[1100px]:gap-14 min-[1100px]:pt-10 min-[1100px]:pb-16`}>
        <div className="flex flex-col gap-4 min-[1100px]:gap-6 min-[1100px]:pt-4">
          <nav aria-label="Breadcrumb">
            <ol className="flex items-center gap-1.5 eduvert-support text-eduvert-text-secondary">
              <li className="shrink-0">
                <a href={coursesHref} className="font-eduvert-600 text-eduvert-link underline-offset-4 hover:underline">All programs</a>
              </li>
              <li aria-hidden="true" className="shrink-0">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="m5.25 3.5 3.5 3.5-3.5 3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </li>
              <li aria-current="page" className="min-w-0 truncate font-eduvert-500 text-eduvert-text-primary">{course.name}</li>
            </ol>
          </nav>
          <GoogleRatingBadge />
          <div className="flex flex-col gap-3 min-[1100px]:gap-4">
            <h1 id="course-title" className="eduvert-h1 text-balance text-eduvert-text-primary">{course.title}</h1>
            <p className="eduvert-body-large text-pretty text-eduvert-text-secondary">{course.outcome}</p>
          </div>
          <ul className="flex flex-wrap gap-x-4 gap-y-1 border-y min-[1100px]:gap-x-6 border-eduvert-border-subtle py-3 eduvert-support font-eduvert-500 text-eduvert-text-secondary">
            {course.facts.map((fact) => (
              <li key={fact}>{fact}</li>
            ))}
          </ul>
          <div className="flex flex-col gap-3 min-[1100px]:gap-4">
            <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-[28px] leading-[34px] font-eduvert-700 min-[1100px]:text-[34px] min-[1100px]:leading-[40px] tracking-[-0.02em] text-eduvert-text-primary tabular-nums">{course.fee.base}</span>
              <span className="eduvert-support text-eduvert-text-secondary">
                {course.fee.note} · Total {course.fee.total}
                {course.fee.emiLabel ? <> · {course.fee.emiLabel}</> : null}
              </span>
            </p>
            <div className="flex flex-col gap-2.5 min-[480px]:flex-row">
              <a
                href={demoHref}
                data-demo-course-slug={course.enquirySlug}
                data-demo-course-label={course.enquiryLabel}
                className="course-cta flex h-13 items-center justify-center gap-2 rounded-eduvert-8 bg-eduvert-action-primary px-6 eduvert-button text-eduvert-surface-white hover:bg-eduvert-action-hover"
              >
                Book My Free Demo
                <ArrowIcon />
              </a>
              <a href={phoneHref} className="hidden h-13 min-[1100px]:flex items-center justify-center gap-2 rounded-eduvert-8 border border-eduvert-border-subtle bg-eduvert-surface-white px-5 eduvert-button text-eduvert-text-primary hover:bg-eduvert-tint-soft-blue">
                <PhoneIcon />
                +91 96196 78085
              </a>
            </div>
          </div>
        </div>

        <div className="course-wall grid gap-3.5 min-[700px]:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] min-[700px]:grid-rows-[250px_auto_auto] min-[1100px]:gap-4">
          <figure className="course-wall-tile flex flex-col justify-between gap-8 rounded-eduvert-16 bg-eduvert-action-primary px-6 py-6 text-eduvert-surface-white min-[700px]:px-7 min-[700px]:py-8 min-[700px]:row-span-2 min-[1100px]:px-9 min-[1100px]:py-10" style={{ "--i": 0 } as CSSProperties}>
            <div className="flex flex-col gap-3 min-[700px]:gap-5">
              <QuoteMark className="text-eduvert-brand-yellow" />
              <blockquote className="text-[32px] leading-[38px] font-eduvert-700 tracking-[-0.02em] text-balance min-[1100px]:text-[44px] min-[1100px]:leading-[50px]">
                {leadReview.quote}
              </blockquote>
            </div>
            <figcaption className="flex flex-col gap-0.5">
              <span className="eduvert-body font-eduvert-700">{leadReview.name}</span>
              <span className="eduvert-support text-[rgb(255_255_255/0.82)]">{leadReview.source}</span>
            </figcaption>
          </figure>
          <div className="course-wall-tile h-[250px]" style={{ "--i": 1 } as CSSProperties}>
            <VideoTile short={story} className="h-full" />
          </div>
          <figure className="course-wall-tile flex flex-col justify-between gap-4 rounded-eduvert-16 border border-eduvert-border-subtle bg-eduvert-surface-white px-6 py-5" style={{ "--i": 2 } as CSSProperties}>
            <blockquote className="eduvert-body font-eduvert-500 text-eduvert-text-primary">“{sideReview.quote}”</blockquote>
            <figcaption className="eduvert-support text-eduvert-text-secondary">
              <span className="font-eduvert-700 text-eduvert-text-primary">{sideReview.name}</span> · {sideReview.source}
            </figcaption>
          </figure>
          <p className="course-wall-tile flex flex-col gap-1 rounded-eduvert-16 bg-eduvert-brand-yellow px-7 py-5 text-eduvert-text-primary min-[700px]:col-span-2" style={{ "--i": 3 } as CSSProperties}>
            <span className="eduvert-h4 font-eduvert-700 text-pretty">
              {figures.students} students trained over {figures.years} years.
            </span>
            <span className="eduvert-support font-eduvert-500">Placement assistance for every learner. {placementQualifier}</span>
          </p>
        </div>
      </div>
    </section>
  )
}

/** The second sentence of instituteProof.placementNote: "Employment is not guaranteed." */
const placementQualifier = instituteProof.placementNote.split(". ").slice(1).join(". ")

/* ---------- what the learner will practise ---------- */

function Practice({ course }: { course: CoursePageData }) {
  const { practice } = course
  const StepList = practice.ordered ? "ol" : "ul"
  return (
    <section aria-labelledby="practice-heading" className="bg-eduvert-surface-white">
      <div className={`${shell} grid gap-10 py-14 min-[1100px]:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] min-[1100px]:gap-16 min-[1100px]:py-24`}>
        <div className="flex flex-col gap-8">
          <SectionHeading id="practice-heading" title={practice.heading} intro={practice.intro} />
          <StepList className="grid gap-0 border-t border-eduvert-border-subtle">
            {practice.steps.map((step, index) => (
              <li key={step.title} className={`grid gap-4 border-b border-eduvert-border-subtle py-6 ${practice.ordered ? "grid-cols-[48px_minmax(0,1fr)] min-[1100px]:grid-cols-[64px_minmax(0,1fr)]" : "grid-cols-[24px_minmax(0,1fr)]"}`}>
                {practice.ordered ? (
                  <span className="text-[28px] leading-[34px] font-eduvert-700 tracking-[-0.02em] text-eduvert-brand-blue tabular-nums" aria-hidden="true">{index + 1}</span>
                ) : (
                  <CheckIcon className="mt-[5px] shrink-0 text-eduvert-action-primary" />
                )}
                <div className="flex flex-col gap-1.5">
                  <h3 className="eduvert-h4 text-eduvert-text-primary">{step.title}</h3>
                  {step.detail ? <p className="eduvert-body max-w-[62ch] text-eduvert-text-secondary">{step.detail}</p> : null}
                </div>
              </li>
            ))}
          </StepList>
        </div>
        <aside aria-labelledby="practice-example-heading" className="self-start rounded-eduvert-16 border border-eduvert-border-subtle bg-eduvert-canvas-warm p-6 shadow-[0_18px_40px_-24px_rgb(36_37_43/0.28)] min-[1100px]:sticky min-[1100px]:top-28 min-[1100px]:p-8">
          <h3 id="practice-example-heading" className="eduvert-h3 text-balance text-eduvert-text-primary">{practice.example.title}</h3>
          <p className="mt-2 eduvert-support text-eduvert-text-secondary">{practice.example.label}</p>
          <ol className="mt-6 grid gap-3">
            {practice.example.tasks.map((task, index) => (
              <li key={task} className="flex gap-3.5 rounded-eduvert-12 bg-eduvert-surface-white p-4 eduvert-body text-eduvert-text-primary">
                <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-full bg-eduvert-tint-blue eduvert-support font-eduvert-700 text-eduvert-action-primary tabular-nums">{index + 1}</span>
                <span>{task}</span>
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </section>
  )
}

/* ---------- curriculum ---------- */

function Curriculum({ course }: { course: CoursePageData }) {
  const { curriculum } = course
  return (
    <section id="curriculum" aria-labelledby="curriculum-heading" className="scroll-mt-20 bg-eduvert-canvas-warm">
      <div className={`${shell} grid gap-10 py-14 min-[1100px]:grid-cols-[minmax(0,380px)_minmax(0,1fr)] min-[1100px]:gap-16 min-[1100px]:py-24`}>
        <div className="flex flex-col gap-5 min-[1100px]:sticky min-[1100px]:top-28 min-[1100px]:self-start">
          <SectionHeading id="curriculum-heading" title="What you’ll learn" intro={curriculum.intro} />
          {curriculum.note ? <p className="eduvert-support text-eduvert-text-secondary">{curriculum.note}</p> : null}
          {course.syllabusHref ? (
            <a href={course.syllabusHref} className="inline-flex w-fit items-center gap-2 eduvert-button text-eduvert-link underline underline-offset-4 hover:text-eduvert-action-hover">
              <DownloadIcon />
              Download syllabus (PDF)
            </a>
          ) : null}
        </div>
        {curriculum.kind === "modules" ? (
          <ol className="grid gap-3">
            {curriculum.items.map((module, index) => (
              <li key={module.title}>
                <details className="course-details group rounded-eduvert-16 border border-eduvert-border-subtle bg-eduvert-surface-white open:shadow-[0_14px_32px_-24px_rgb(36_37_43/0.3)]" open={index === 0}>
                  <summary className="grid cursor-pointer grid-cols-[minmax(0,1fr)_24px] items-start gap-3 px-5 py-5 min-[1100px]:px-7">
                    <span className="flex flex-col gap-1">
                      <span className="eduvert-h4 text-eduvert-text-primary">{module.title}</span>
                      {module.summary ? <span className="eduvert-body text-eduvert-text-secondary">{module.summary}</span> : null}
                    </span>
                    <PlusIcon className="mt-1 text-eduvert-action-primary transition-transform duration-200 group-open:rotate-45" />
                  </summary>
                  <div className="grid gap-4 px-5 pb-6 min-[1100px]:px-7">
                    {module.detail ? <p className="eduvert-body max-w-[66ch] text-eduvert-text-secondary">{module.detail}</p> : null}
                    <TopicList topics={module.topics} />
                  </div>
                </details>
              </li>
            ))}
          </ol>
        ) : (
          <div className="grid gap-x-10 gap-y-8 border-t border-eduvert-border-subtle pt-8 min-[700px]:grid-cols-2">
            {curriculum.items.map((group) => (
              <div key={group.title} className="flex flex-col gap-3">
                <h3 className="eduvert-h4 text-eduvert-text-primary">{group.title}</h3>
                <TopicList topics={group.topics} />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

function TopicList({ topics }: { topics: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {topics.map((topic) => (
        <li key={topic} className="rounded-full border border-eduvert-border-subtle bg-eduvert-tint-soft-blue px-3 py-1 eduvert-support font-eduvert-500 text-eduvert-text-primary">{topic}</li>
      ))}
    </ul>
  )
}

/* ---------- student voices, midway ---------- */

function StudentVoices() {
  const { reviews, shorts } = instituteProof
  const [long, ...short] = reviews.filter((review) => review.name !== "Sabaali Khan").sort((a, b) => b.quote.length - a.quote.length)
  // 28qywg6u-W8 has a landscape title-card thumbnail that crops to broken text in a portrait card.
  const videos = shorts.filter((item) => item.id !== "EQOAhg6z_UA" && item.id !== "28qywg6u-W8")

  return (
    <section aria-labelledby="voices-heading" className="bg-eduvert-tint-blue">
      <div className={`${shell} flex flex-col gap-10 py-14 min-[1100px]:py-24`}>
        <SectionHeading id="voices-heading" title="Hear it from our students" intro="Real experiences from students who learned digital marketing at EduVert." />
        <div className="grid gap-6 min-[1100px]:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] min-[1100px]:gap-10">
          <div className="flex flex-col gap-4">
            {long ? (
              <figure className="flex flex-col gap-5 rounded-eduvert-16 bg-eduvert-surface-white px-7 py-8 min-[1100px]:px-9">
                <QuoteMark className="text-eduvert-action-primary" />
                <blockquote className="eduvert-body-large font-eduvert-500 text-eduvert-text-primary">“{long.quote}”</blockquote>
                <figcaption className="eduvert-support text-eduvert-text-secondary">
                  <span className="font-eduvert-700 text-eduvert-text-primary">{long.name}</span> · {long.source}
                </figcaption>
              </figure>
            ) : null}
            {short.map((review) => (
              <figure key={review.name} className="flex flex-col gap-2 border-t border-[rgb(23_105_194/0.18)] pt-4">
                <blockquote className="eduvert-body font-eduvert-600 text-eduvert-text-primary">“{review.quote}”</blockquote>
                <figcaption className="eduvert-support text-eduvert-text-secondary">
                  <span className="font-eduvert-700 text-eduvert-text-primary">{review.name}</span> · {review.source}
                </figcaption>
              </figure>
            ))}
          </div>
          <div className="-mx-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-2 min-[1100px]:mx-0 min-[1100px]:grid min-[1100px]:grid-cols-2 min-[1100px]:overflow-visible min-[1100px]:px-0 min-[1100px]:[&_figure]:w-full">
            {videos.map((item) => (
              <ShortCard key={item.id} short={item} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------- tools, or skills where the course lists no tools ---------- */

function Tools({ course }: { course: CoursePageData }) {
  const tools = course.tools
  if (!tools) return null
  return (
    <section aria-labelledby="tools-heading" className="bg-eduvert-surface-white">
      <div className={`${shell} flex flex-col gap-10 py-14 min-[1100px]:py-24`}>
        <SectionHeading id="tools-heading" title="Tools & platforms you’ll learn" intro={tools.intro} />
        {tools.groups ? (
          <div className="grid border-t border-eduvert-border-subtle">
            {tools.groups.map((group) => (
              <div key={group.label} className="grid gap-4 border-b border-eduvert-border-subtle py-6 min-[1100px]:grid-cols-[220px_minmax(0,1fr)] min-[1100px]:items-center min-[1100px]:gap-10">
                <h3 className="eduvert-h4 text-eduvert-text-primary">{group.label}</h3>
                <ToolRow tools={group.tools.map((name) => ({ name }))} />
              </div>
            ))}
          </div>
        ) : tools.items ? (
          <ToolRow tools={tools.items} large />
        ) : null}
        {tools.footnote ? <p className="eduvert-body font-eduvert-600 text-eduvert-text-secondary">{tools.footnote}</p> : null}
      </div>
    </section>
  )
}

function ToolRow({ tools, large = false }: { tools: { name: string; detail?: string }[]; large?: boolean }) {
  return (
    <ul className={`flex flex-wrap ${large ? "gap-4" : "gap-2.5"}`}>
      {tools.map((tool) => (
        <li key={tool.name} className={`flex items-center gap-3 rounded-eduvert-12 border border-eduvert-border-subtle bg-eduvert-surface-white ${large ? "py-3 pr-6 pl-3" : "py-2 pr-4 pl-2"}`}>
          <ToolBadge name={tool.name} />
          <span className="grid">
            <span className="eduvert-body font-eduvert-600 text-eduvert-text-primary">{tool.name}</span>
            {tool.detail ? <span className="eduvert-support text-eduvert-text-secondary">{tool.detail}</span> : null}
          </span>
        </li>
      ))}
    </ul>
  )
}

function Skills({ course }: { course: CoursePageData }) {
  if (!course.skills?.length) return null
  return (
    <section aria-labelledby="skills-heading" className="bg-eduvert-surface-white">
      <div className={`${shell} grid gap-10 py-14 min-[1100px]:grid-cols-[minmax(0,380px)_minmax(0,1fr)] min-[1100px]:gap-16 min-[1100px]:py-24`}>
        <SectionHeading id="skills-heading" title="Skills you’ll work with" intro="Build practical familiarity without promising a particular advertising result." />
        <ul className="grid gap-0 border-t border-eduvert-border-subtle">
          {course.skills.map((skill) => (
            <li key={skill} className="flex items-center gap-3 border-b border-eduvert-border-subtle py-4 eduvert-h4 text-eduvert-text-primary">
              <CheckIcon className="shrink-0 text-eduvert-action-primary" />
              {skill}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ---------- who it suits, and the comparison checklist ---------- */

function Fit({ course }: { course: CoursePageData }) {
  const wide = Boolean(course.career)
  return (
    <section aria-labelledby="fit-heading" className="bg-eduvert-canvas-warm">
      <div className={`${shell} flex flex-col gap-16 py-14 min-[1100px]:gap-24 min-[1100px]:py-24`}>
        {wide ? (
          <div className="flex flex-col gap-8">
            <SectionHeading id="fit-heading" title={course.career ? "Who should join?" : "Who can join?"} intro={course.career ? "The program starts with the essentials and gives you practical work to build on." : undefined} />
            <ul className="grid gap-x-8 gap-y-6 min-[700px]:grid-cols-2 min-[1100px]:grid-cols-4">
              {course.audience.map((item) => (
                <li key={item.title} className="flex flex-col gap-2 border-t-2 border-eduvert-text-primary pt-4">
                  <h3 className="eduvert-h4 text-eduvert-text-primary">{item.title}</h3>
                  {item.detail && item.detail !== item.title ? <p className="eduvert-body text-eduvert-text-secondary">{item.detail}</p> : null}
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="grid gap-8 min-[1100px]:grid-cols-[minmax(0,380px)_minmax(0,1fr)] min-[1100px]:gap-16">
            <SectionHeading id="fit-heading" title="Who can join?" />
            <ul className="grid gap-x-8 min-[700px]:grid-cols-2">
              {course.audience.map((item) => (
                <li key={item.title} className="flex gap-3 border-b border-eduvert-border-subtle py-4">
                  <CheckIcon className="mt-[7px] shrink-0 text-eduvert-action-primary" />
                  <span className="flex flex-col gap-1">
                    <span className="eduvert-h4 text-eduvert-text-primary">{item.title}</span>
                    {item.detail && item.detail !== item.title ? <span className="eduvert-body text-eduvert-text-secondary">{item.detail}</span> : null}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="grid gap-8 min-[1100px]:grid-cols-[minmax(0,380px)_minmax(0,1fr)] min-[1100px]:gap-16">
          <SectionHeading id="checklist-heading" title="What to check before you enrol" intro="Ask each provider the same questions when you compare courses. Here’s what EduVert includes." />
          <div className="overflow-hidden rounded-eduvert-16 border border-eduvert-border-subtle bg-eduvert-surface-white">
            <div className="hidden grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)] gap-6 bg-eduvert-tint-blue px-7 py-4 eduvert-support font-eduvert-700 text-eduvert-text-secondary min-[700px]:grid">
              <span>What to compare</span>
              <span>What EduVert includes</span>
            </div>
            <dl>
              {course.checklist.map((row, index) => {
                const isFee = index === course.checklist.length - 1
                return (
                  <div key={row.question} className={`grid gap-1.5 border-t border-eduvert-border-subtle px-6 py-5 first:border-t-0 min-[700px]:grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)] min-[700px]:gap-6 min-[700px]:px-7 ${isFee ? "bg-eduvert-tint-yellow" : ""}`}>
                    <dt className="eduvert-body font-eduvert-700 text-eduvert-text-primary">{row.question}</dt>
                    <dd className={`eduvert-body ${isFee ? "font-eduvert-600 text-eduvert-text-primary" : "text-eduvert-text-secondary"}`}>{row.answer}</dd>
                  </div>
                )
              })}
            </dl>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------- career (flagship) ---------- */

function Career({ career }: { career: NonNullable<CoursePageData["career"]> }) {
  return (
    <section aria-labelledby="career-heading" className="bg-eduvert-surface-white">
      <div className={`${shell} flex flex-col gap-12 py-14 min-[1100px]:py-24`}>
        <SectionHeading id="career-heading" title="Digital marketing career paths" intro="See how the work you do in the program can help you build a portfolio for entry-level roles." />
        <ol className="grid gap-4 min-[1100px]:grid-cols-3 min-[1100px]:gap-6">
          {career.paths.map((path) => (
            <li key={path.role} className="flex flex-col gap-3 rounded-eduvert-16 bg-eduvert-tint-soft-blue p-6 min-[1100px]:p-7">
              <h3 className="eduvert-h3 text-eduvert-text-primary">{path.role}</h3>
              <p className="eduvert-body text-eduvert-text-secondary">{path.detail}</p>
            </li>
          ))}
        </ol>
        <div className="grid gap-8 border-t border-eduvert-border-subtle pt-10 min-[1100px]:grid-cols-[minmax(0,380px)_minmax(0,1fr)] min-[1100px]:gap-16">
          <h3 className="eduvert-h3 text-eduvert-text-primary">How EduVert supports you</h3>
          <div className="flex flex-col gap-6">
            <ul className="grid gap-6 min-[1100px]:grid-cols-3">
              {career.support.map((step) => (
                <li key={step.title} className="flex flex-col gap-2">
                  <h4 className="eduvert-body font-eduvert-700 text-eduvert-text-primary">{step.title}</h4>
                  <p className="eduvert-body text-eduvert-text-secondary">{step.detail}</p>
                </li>
              ))}
            </ul>
            <p className="eduvert-support font-eduvert-600 text-eduvert-text-secondary">{career.note}</p>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------- companies students were placed at ---------- */

function PlacedAt() {
  return (
    <section aria-labelledby="placed-heading" className="border-y border-eduvert-border-subtle bg-eduvert-surface-white">
      <div className={`${shell} flex flex-col items-center gap-8 py-12 min-[1100px]:flex-row min-[1100px]:justify-between min-[1100px]:gap-12 min-[1100px]:py-14`}>
        <h2 id="placed-heading" className="eduvert-h4 shrink-0 text-center text-eduvert-text-primary min-[1100px]:max-w-[240px] min-[1100px]:text-left">Proud to see our students placed at</h2>
        <ul className="grid w-full grid-cols-2 items-center gap-x-6 gap-y-8 min-[700px]:grid-cols-5 min-[1100px]:max-w-[880px]">
          {instituteProof.companies.map((company) => (
            <li key={company.name} className="flex h-14 items-center justify-center last:col-span-2 min-[700px]:last:col-span-1">
              <img src={company.src} alt={company.name} width={company.width} height={company.height} loading="lazy" decoding="async" className={`w-auto max-w-full object-contain ${company.className}`} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ---------- FAQs ---------- */

function Faqs({ course }: { course: CoursePageData }) {
  return (
    <section aria-labelledby="faq-heading" className="bg-eduvert-canvas-warm">
      <div className={`${shell} grid gap-8 py-14 min-[1100px]:grid-cols-[minmax(0,380px)_minmax(0,1fr)] min-[1100px]:gap-16 min-[1100px]:py-24`}>
        <SectionHeading id="faq-heading" title={course.career ? "Program FAQs" : "Course FAQs"} />
        <div className="border-t border-eduvert-border-subtle">
          {course.faqs.map((faq) => (
            <details key={faq.question} className="course-details group border-b border-eduvert-border-subtle">
              <summary className="flex cursor-pointer items-start justify-between gap-6 py-5 eduvert-body font-eduvert-600 text-eduvert-text-primary">
                {faq.question}
                <PlusIcon className="mt-0.5 shrink-0 text-eduvert-action-primary transition-transform duration-200 group-open:rotate-45" />
              </summary>
              <p className="max-w-[68ch] pb-6 eduvert-body text-eduvert-text-secondary">{faq.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------- close: fee, timetable and the enquiry form ---------- */

function Close({ course }: { course: CoursePageData }) {
  return (
    <section aria-labelledby="close-heading" className="bg-eduvert-tint-yellow">
      <div className={`${shell} grid gap-10 py-14 min-[1100px]:grid-cols-[minmax(0,1fr)_minmax(0,500px)] min-[1100px]:gap-16 min-[1100px]:py-24`}>
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-3">
            <h2 id="close-heading" className="eduvert-h2 text-balance text-eduvert-text-primary">Ready to start?</h2>
            <p className="eduvert-body-large max-w-[56ch] text-eduvert-text-secondary">{course.nextBatchNote}</p>
          </div>

          <dl className="grid max-w-[460px] gap-2 rounded-eduvert-16 bg-eduvert-surface-white p-6 tabular-nums">
            <div className="flex items-baseline justify-between gap-4">
              <dt className="eduvert-body text-eduvert-text-secondary">Course fee</dt>
              <dd className="eduvert-h3 font-eduvert-700 text-eduvert-text-primary">{course.fee.base}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="eduvert-body text-eduvert-text-secondary">GST 18%</dt>
              <dd className="eduvert-body text-eduvert-text-primary">{course.fee.gst}</dd>
            </div>
            <div className="mt-1 flex items-baseline justify-between gap-4 border-t border-eduvert-border-subtle pt-3">
              <dt className="eduvert-body font-eduvert-700 text-eduvert-text-primary">Total</dt>
              <dd className="eduvert-body font-eduvert-700 text-eduvert-text-primary">{course.fee.total}</dd>
            </div>
            {course.fee.emiLabel ? <p className="eduvert-support font-eduvert-600 text-eduvert-action-primary">{course.fee.emiLabel}</p> : null}
          </dl>

          <ul className="grid gap-2.5">
            {course.included.map((item) => (
              <li key={item} className="flex gap-2.5 eduvert-body font-eduvert-500 text-eduvert-text-primary">
                <CheckIcon className="mt-[5px] shrink-0 text-eduvert-action-primary" />
                {item}
              </li>
            ))}
          </ul>

          {course.batches ? (
            <div className="flex flex-col gap-3">
              <h3 className="eduvert-h4 text-eduvert-text-primary">Formats &amp; batches</h3>
              {course.formats ? (
                <ul className="grid gap-4 min-[700px]:grid-cols-2">
                  {course.formats.map((format) => (
                    <li key={format.title} className="flex flex-col gap-1">
                      <span className="eduvert-body font-eduvert-700 text-eduvert-text-primary">{format.title}</span>
                      <span className="eduvert-support text-eduvert-text-secondary">{format.detail}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
              <table className="w-full max-w-[620px] border-collapse text-left tabular-nums">
                <caption className="sr-only">Batch timetable</caption>
                <thead>
                  <tr className="border-b border-[rgb(36_37_43/0.16)] eduvert-support font-eduvert-700 text-eduvert-text-secondary">
                    <th scope="col" className="py-2 pr-4 font-eduvert-700">Batch</th>
                    <th scope="col" className="py-2 pr-4 font-eduvert-700">Days</th>
                    <th scope="col" className="py-2 font-eduvert-700">Time</th>
                  </tr>
                </thead>
                <tbody>
                  {course.batches.rows.map((row) => (
                    <tr key={row.name} className="border-b border-[rgb(36_37_43/0.1)] eduvert-support text-eduvert-text-primary">
                      <th scope="row" className="py-2.5 pr-4 font-eduvert-600">{row.name}</th>
                      <td className="py-2.5 pr-4">{row.days}</td>
                      <td className="py-2.5">{row.time}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="eduvert-support text-eduvert-text-secondary">{course.batches.note}</p>
            </div>
          ) : null}
        </div>

        <div className="flex flex-col gap-4 min-[1100px]:sticky min-[1100px]:top-24 min-[1100px]:self-start">
          <EnquiryForm
            courseSlug={course.enquirySlug}
            courseLabel={course.enquiryLabel}
            hideEyebrow
            className="rounded-eduvert-16 border border-eduvert-border-subtle bg-eduvert-surface-white p-6 shadow-[0_18px_40px_-24px_rgb(36_37_43/0.3)] min-[1100px]:p-8"
            footer={course.syllabusHref ? <a href={course.syllabusHref} className="eduvert-button text-eduvert-link underline underline-offset-4">Download Syllabus (PDF)</a> : undefined}
          />
          <a
            href={demoHref}
            data-demo-intent="counsellor_callback"
            data-demo-course-slug={course.enquirySlug}
            data-demo-course-label={course.enquiryLabel}
            className="flex h-12 items-center justify-center rounded-eduvert-8 border border-[rgb(36_37_43/0.16)] bg-transparent px-5 eduvert-button text-eduvert-text-primary hover:bg-eduvert-surface-white"
          >
            Talk to Our Counsellor
          </a>
        </div>
      </div>
    </section>
  )
}

/* ---------- shared pieces ---------- */

function SectionHeading({ id, title, intro }: { id: string; title: string; intro?: ReactNode }) {
  return (
    <div className="flex max-w-[640px] flex-col gap-3">
      <h2 id={id} className="eduvert-h2 text-balance tracking-[-0.025em] text-eduvert-text-primary">{title}</h2>
      {intro ? <p className="eduvert-body-large text-pretty text-eduvert-text-secondary">{intro}</p> : null}
    </div>
  )
}

function QuoteMark({ className = "" }: { className?: string }) {
  return (
    <svg width="34" height="26" viewBox="0 0 34 26" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M0 26V15.6C0 6.9 4.6 1.7 13.3 0l1.6 3.9C9.8 5.3 7.4 8.2 7 12.3h6.4V26H0Zm19.1 0V15.6C19.1 6.9 23.7 1.7 32.4 0L34 3.9c-5.1 1.4-7.5 4.3-7.9 8.4h6.4V26H19.1Z" />
    </svg>
  )
}

function CheckIcon({ className = "" }: { className?: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className}>
      <circle cx="8" cy="8" r="8" fill="currentColor" />
      <path d="m4.8 8.2 2.1 2.1 4.3-4.5" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function ArrowIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path d="M3.5 9h10.3M9.5 4.7 14 9l-4.5 4.3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function PhoneIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M5.6 2.2 4.1 1.8a1.2 1.2 0 0 0-1.4.7L2 4.3c-.3.8-.2 1.6.2 2.4a14 14 0 0 0 7.1 7.1c.8.4 1.6.5 2.4.2l1.8-.7a1.2 1.2 0 0 0 .7-1.4l-.4-1.5a1.2 1.2 0 0 0-1.2-.9l-1.8.1-.9 1a9 9 0 0 1-4.6-4.6l1-.9.1-1.8a1.2 1.2 0 0 0-.8-1.1Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
    </svg>
  )
}

function PlusIcon({ className = "" }: { className?: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
      <path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  )
}

function DownloadIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path d="M9 2.5v9m0 0-3.5-3.5M9 11.5l3.5-3.5M3 14.5h12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
