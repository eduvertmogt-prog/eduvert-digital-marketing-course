import { CourseBookingFee, CourseBookingSection, CoursePracticeExample, FocusedCourseComparison, FocusedCourseHero } from "@/components/courses/focused-course-flow"
import { feeForSlug } from "@/components/program-fees"
import type { Course } from "@/components/courses/course-data"
import { DataAnalyticsPage } from "@/components/courses/data-analytics-course-page"
import { SemCoursePage } from "@/components/courses/sem-course-page"
import { SmmCoursePage } from "@/components/courses/smm-course-page"
import { PageFaq } from "@/components/programs/page-faq"
import { CounsellorActions } from "@/components/programs/counsellor-actions"
import { counsellorActions } from "@/components/programs/program-content"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import type { PageDoc } from "@/ve/core/schema"
import { ve, veList, veListAttrs, veText } from "@/ve/core/attrs"
import { LISTS } from "@/ve/site"

/** `doc`: visual-editor overrides for this page (published, or the draft in edit mode). Only the SEO course uses it so far. */
export function CourseDetailPage({ course, doc = null }: { course: Course; doc?: PageDoc | null }) {
  const facts = courseFacts(course)
  const questions = course.faqs.map((faq, index) => ({
    id: `${course.slug}-${index + 1}`,
    question: faq.question,
    answer: faq.answer,
  }))

  return (
    <>
      <SiteHeader />
      <main>
        {course.slug === "sem-course" ? (
          <SemCoursePage course={course} questions={questions} />
        ) : course.slug === "smm-course" ? (
          <SmmCoursePage course={course} questions={questions} />
        ) : course.slug === "data-analytics-python" ? (
          <DataAnalyticsPage course={course} questions={questions} />
        ) : (
          <>
            <FocusedCourseHero course={course} doc={doc} />
            <PracticalWork course={course} doc={doc} />
            <Curriculum course={course} doc={doc} />
            <FocusedCourseComparison course={course} />
            <Tools course={course} doc={doc} />
            <Audience course={course} doc={doc} />
            <CourseDetails course={course} facts={facts} />
            <EditableFaq course={course} doc={doc} />
            <CourseBookingSection course={course}>
              <FinalCta course={course} />
            </CourseBookingSection>
          </>
        )}
      </main>
      <SiteFooter />
    </>
  )
}

function PracticalWork({ course, doc }: { course: Course; doc: PageDoc | null }) {
  if (!course.practicalWork.length) return null

  return (
    <section aria-labelledby="practical-work-heading" className="bg-eduvert-surface-white" {...ve("seo.practical.section", "box", "Practical work section")}>
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-6 py-10 min-[1100px]:px-10 min-[1100px]:py-16 min-[1440px]:px-[120px]">
        <div className="flex max-w-[640px] flex-col gap-3">
          <p className="eduvert-support font-eduvert-700 text-eduvert-action-primary" {...ve("seo.practical.kicker", "text", "Practical work label")}>
            {veText(doc, "seo.practical.kicker", "PRACTICAL LEARNING")}
          </p>
          <h2 id="practical-work-heading" className="eduvert-h2 tracking-[-0.025em]" {...ve("seo.practical.title", "text", "Practical work heading")}>
            {veText(doc, "seo.practical.title", "Put it into practice")}
          </h2>
        </div>
        <div className="grid gap-6 min-[1100px]:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] min-[1100px]:items-start min-[1100px]:gap-12">
          <ol className="grid gap-4" {...veListAttrs("seo.practical", "Practical work", LISTS.practical, "item")}>
            {veList(doc, "seo.practical", course.practicalWork, LISTS.practical, () => "New practical task").map(({ key, item, attrs }, index) => (
              <li key={key} className="flex flex-col gap-3 border-t border-eduvert-border-subtle pt-5" {...attrs} {...ve(`seo.practical.${key}`, "box", `Practical item ${index + 1}`)}>
                <p className="eduvert-support font-eduvert-700 text-eduvert-action-primary">{formatNumber(index + 1)}</p>
                <p className="eduvert-h4 text-eduvert-text-primary" {...ve(`seo.practical.${key}.text`, "text", `Practical item ${index + 1} text`, { max: LISTS.practical.fields.text.max })}>
                  {veText(doc, `seo.practical.${key}.text`, item)}
                </p>
              </li>
            ))}
          </ol>
          <CoursePracticeExample course={course} />
        </div>
      </div>
    </section>
  )
}

function Curriculum({ course, doc }: { course: Course; doc: PageDoc | null }) {
  if (!course.curriculum.length) return null

  return (
    <section id="curriculum" aria-labelledby="curriculum-heading" className="bg-eduvert-canvas-warm">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-6 py-10 min-[1100px]:flex-row min-[1100px]:gap-12 min-[1100px]:px-10 min-[1100px]:py-16 min-[1440px]:gap-[68px] min-[1440px]:px-[120px]">
        <div className="flex w-full flex-col gap-3.5 min-[1100px]:w-[360px] min-[1100px]:shrink-0">
          <p className="eduvert-support font-eduvert-700 text-eduvert-action-primary">CURRICULUM</p>
          <h2 id="curriculum-heading" className="eduvert-h2 tracking-[-0.025em]">
            Curriculum
          </h2>
          <p className="eduvert-body text-eduvert-text-secondary">
            Explore the published syllabus by topic.
          </p>
          <p className="eduvert-support text-eduvert-text-secondary">
            These topics group the published syllabus. They are not an official module count.
          </p>
        </div>
        <ol className="min-w-0 min-[1100px]:flex-1" {...veListAttrs("seo.curriculum", "Curriculum groups", LISTS.curriculum, "group")}>
          {veList(doc, "seo.curriculum", course.curriculum, LISTS.curriculum, () => ({ title: "New topic group", topics: ["First topic"] })).map(({ key, item, attrs }) => (
            <EditableCurriculumGroup key={key} doc={doc} groupKey={key} title={veText(doc, `seo.curriculum.${key}.title`, item.title)} topics={item.topics} attrs={attrs} />
          ))}
        </ol>
      </div>
    </section>
  )
}

function Tools({ course, doc }: { course: Course; doc: PageDoc | null }) {
  if (!course.tools.length) return null

  return (
    <section aria-labelledby="course-tools-heading" className="bg-eduvert-surface-white">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-[26px] px-6 py-10 min-[1100px]:px-10 min-[1100px]:py-16 min-[1440px]:px-[120px]">
        <div className="flex flex-col gap-3.5">
          <p className="eduvert-support font-eduvert-700 text-eduvert-action-primary">{toolsEyebrow(course)}</p>
          <h2 id="course-tools-heading" className="eduvert-h2 tracking-[-0.025em]">
            Tools You’ll Explore
          </h2>
        </div>
        <ul className="grid gap-5 min-[700px]:grid-cols-2 min-[1100px]:grid-cols-5" {...veListAttrs("seo.tools", "Tools", LISTS.tools, "tool")}>
          {veList(doc, "seo.tools", course.tools, LISTS.tools, () => ({ name: "New tool", detail: "What it's for" })).map(({ key, item, attrs }, index) => (
            <li key={key} className={`flex min-h-[127px] flex-col justify-between gap-[7px] rounded-eduvert-12 px-4 py-5 ${toolTones[index % toolTones.length]}`} {...attrs} {...ve(`seo.tools.${key}`, "box", `Tool card ${index + 1}`)}>
              <p className="eduvert-h4 text-eduvert-text-primary" {...ve(`seo.tools.${key}.name`, "text", "Tool name", { max: LISTS.tools.fields.name.max })}>
                {veText(doc, `seo.tools.${key}.name`, item.name)}
              </p>
              <p className="eduvert-support font-eduvert-500 text-eduvert-text-secondary" {...ve(`seo.tools.${key}.detail`, "text", "Tool detail", { max: LISTS.tools.fields.detail.max })}>
                {veText(doc, `seo.tools.${key}.detail`, item.detail)}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Audience({ course, doc }: { course: Course; doc: PageDoc | null }) {
  if (!course.audience.length) return null

  return (
    <section aria-labelledby="course-audience-heading" className="bg-eduvert-canvas-warm">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-6 py-10 min-[1100px]:flex-row min-[1100px]:items-start min-[1100px]:gap-[68px] min-[1100px]:px-10 min-[1100px]:py-16 min-[1440px]:px-[120px]">
        <div className="flex w-full flex-col gap-3.5 min-[1100px]:w-[360px] min-[1100px]:shrink-0">
          <p className="eduvert-support font-eduvert-700 text-eduvert-action-primary">WHO IT’S FOR</p>
          <h2 id="course-audience-heading" className="eduvert-h2 tracking-[-0.025em]">
            Who Can Join?
          </h2>
        </div>
        <ul className="min-w-0 flex-1" {...veListAttrs("seo.audience", "Who can join", LISTS.audience, "person")}>
          {veList(doc, "seo.audience", course.audience, LISTS.audience, () => "New group of learners").map(({ key, item, attrs }) => (
            <li key={key} className="flex items-center gap-3 border-t border-eduvert-border-subtle py-[17px] eduvert-h4 text-eduvert-text-primary" {...attrs}>
              <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-eduvert-action-primary" />
              <span {...ve(`seo.audience.${key}.text`, "text", "Who can join", { max: LISTS.audience.fields.text.max })}>{veText(doc, `seo.audience.${key}.text`, item)}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function CourseDetails({ course, facts }: { course: Course; facts: CourseFact[] }) {
  if (!facts.length && !course.enquiryPoints.length) return null

  return (
    <section aria-labelledby="course-details-heading" className="bg-eduvert-surface-white">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-6 py-10 min-[1100px]:flex-row min-[1100px]:items-center min-[1100px]:gap-12 min-[1100px]:px-10 min-[1100px]:py-16 min-[1440px]:gap-12 min-[1440px]:px-[120px]">
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <h2 id="course-details-heading" className="eduvert-h2 tracking-[-0.025em]">
            Course Details & Enquiry
          </h2>
          {facts.length ? (
            <dl className="grid gap-4 min-[700px]:grid-cols-2">
              {facts.map((fact) => (
                <div key={fact.label}>
                  <dt className="eduvert-support font-eduvert-700 text-eduvert-action-primary">{fact.label}</dt>
                  <dd className={`mt-1 ${fact.label === "TOTAL" ? "eduvert-h4" : "eduvert-body font-eduvert-600"}`}>{fact.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
          {course.enquiryPoints.length ? (
            <ul className="flex flex-col gap-3">
              {course.enquiryPoints.map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <span aria-hidden="true" className="flex size-[22px] shrink-0 items-center justify-center rounded-full bg-eduvert-tint-blue eduvert-support font-eduvert-700 text-eduvert-action-primary">
                    ✓
                  </span>
                  <span className="eduvert-body font-eduvert-400 text-eduvert-text-secondary">{point}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <aside className="flex w-full flex-col gap-4 rounded-eduvert-16 bg-eduvert-tint-yellow p-7 min-[1100px]:w-[532px] min-[1100px]:shrink-0">
          <h3 className="eduvert-h3 text-eduvert-text-primary">Ask about this course</h3>
          <p className="eduvert-body font-eduvert-400 text-eduvert-text-secondary">{enquiryCopy(facts.length > 0)}</p>
          <a
            href={counsellorActions.demoHref}
            data-demo-intent="course_enquiry"
            data-demo-course-slug={course.slug}
            data-demo-course-label={course.title}
            className="flex h-12 w-full max-w-[218px] items-center justify-center rounded-eduvert-8 bg-eduvert-action-primary eduvert-button whitespace-nowrap text-eduvert-surface-white hover:bg-eduvert-action-hover"
          >
            Enquire About This Course
          </a>
        </aside>
      </div>
    </section>
  )
}

function FinalCta({ course }: { course: Course }) {
  return (
    <section aria-labelledby="course-cta-heading" className="bg-eduvert-canvas-warm">
      <div className="mx-auto w-full max-w-[1440px] px-6 pt-5 pb-11 min-[1100px]:px-10 min-[1100px]:pt-8 min-[1100px]:pb-[60px] min-[1440px]:px-[120px]">
        <div className="flex flex-col gap-8 rounded-eduvert-16 bg-eduvert-tint-yellow px-6 py-8 min-[1100px]:flex-row min-[1100px]:items-center min-[1100px]:justify-between min-[1100px]:px-12 min-[1100px]:py-11">
          <div className="flex max-w-[620px] flex-col gap-3">
            <h2 id="course-cta-heading" className="eduvert-h2">
              Ready to start?
            </h2>
            <p className="eduvert-body text-eduvert-text-secondary">
              Speak with EduVert about the curriculum and available batches.
            </p>
            <CourseBookingFee slug={course.slug} />
          </div>
          <CounsellorActions
            primaryLabel={course.ctaLabel}
            intent="course_enquiry"
            courseSlug={course.slug}
            courseLabel={course.title}
          />
        </div>
      </div>
    </section>
  )
}

function courseFacts(course: Course): CourseFact[] {
  const fee = feeForSlug(course.slug)

  return [
    course.duration ? { label: "DURATION", value: course.duration } : null,
    fee ? { label: "FEE", value: fee.base } : null,
    fee ? { label: "GST 18%", value: fee.gst } : null,
    fee ? { label: "TOTAL", value: fee.total } : null,
    course.learningMode ? { label: "FORMAT", value: course.learningMode } : null,
  ].filter((fact): fact is CourseFact => fact !== null)
}

function enquiryCopy(hasPublishedFacts: boolean) {
  if (hasPublishedFacts) return "Ask EduVert about the next batch and how you want to attend."
  return "Contact EduVert for the current timetable, available batches, and learning format."
}

function formatNumber(value: number) {
  return String(value).padStart(2, "0")
}

function toolsEyebrow(course: Course) {
  if (course.slug === "seo-course-in-navi-mumbai") return "SEO TOOLS"
  return "TOOLS"
}

const toolTones = [
  "bg-eduvert-tint-blue",
  "bg-eduvert-tint-yellow",
  "bg-eduvert-tint-soft-blue",
  "bg-eduvert-tint-blue",
  "bg-eduvert-tint-yellow",
]

interface CourseFact {
  label: string
  value: string
}

/** The SEO course FAQs, with questions staff can add, remove, reorder and edit (the design is PageFaq's). */
function EditableFaq({ course, doc }: { course: Course; doc: PageDoc | null }) {
  const entries = veList(doc, "seo.faqs", course.faqs, LISTS.faqs, () => ({ question: "New question?", answer: "Write the answer." }))
  if (!entries.length) return null
  const questions = entries.map(({ key, item, attrs }) => ({
    id: `${course.slug}-${key}`,
    question: veText(doc, `seo.faqs.${key}.question`, item.question),
    answer: veText(doc, `seo.faqs.${key}.answer`, item.answer),
    veItem: attrs,
    veQuestion: ve(`seo.faqs.${key}.question`, "text", "Question", { max: LISTS.faqs.fields.question.max }),
    veAnswer: ve(`seo.faqs.${key}.answer`, "text", "Answer", { max: LISTS.faqs.fields.answer.max }),
  }))
  return (
    <PageFaq
      id="course-questions"
      headingId="course-questions-heading"
      eyebrow="COMMON QUESTIONS"
      title="Course FAQs"
      questions={questions}
      listAttrs={veListAttrs("seo.faqs", "Course FAQs", LISTS.faqs, "question")}
      canvas
    />
  )
}

/** One curriculum group with its topics as an editable list (the design is CourseCurriculumTopic's). */
function EditableCurriculumGroup({ doc, groupKey, title, topics, attrs }: { doc: PageDoc | null; groupKey: string; title: string; topics: string[]; attrs: Record<string, string> }) {
  const listId = `seo.curriculum.${groupKey}.topics`
  const entries = veList(doc, listId, topics, LISTS.topics, () => "New topic")
  const [first, ...rest] = entries
  const shown = rest.length > 0 ? rest : entries
  const topicText = (key: string, fallback: string) => veText(doc, `${listId}.${key}.text`, fallback)
  return (
    <li className="border-b border-eduvert-border-subtle first:border-t" {...attrs} {...ve(`seo.curriculum.${groupKey}`, "box", "Curriculum group")}>
      {/* The whole group holds the topic list: the first topic doubles as the group's summary line. */}
      <details className="group" {...veListAttrs(listId, "Topics", LISTS.topics, "topic")}>
        <summary className="grid cursor-pointer list-none grid-cols-[minmax(0,1fr)_auto] items-start gap-3 rounded-eduvert-8 px-1 py-4 [&::-webkit-details-marker]:hidden">
          <span className="grid gap-1">
            <span className="eduvert-h4 text-eduvert-text-primary" {...ve(`seo.curriculum.${groupKey}.title`, "text", "Group title", { max: LISTS.curriculum.fields.title.max })}>
              {title}
            </span>
            {first && rest.length > 0 ? (
              <span className="eduvert-support text-eduvert-text-secondary" {...first.attrs} {...ve(`${listId}.${first.key}.text`, "text", "First topic", { max: LISTS.topics.fields.text.max })}>
                {topicText(first.key, first.item)}
              </span>
            ) : null}
          </span>
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" className="text-eduvert-link group-open:rotate-180">
            <path d="m5 8 5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </summary>
        <ul className="list-disc space-y-1 pr-6 pb-4 pl-5 eduvert-body text-eduvert-text-secondary">
          {shown.map(({ key, item, attrs: topicAttrs }) => (
            <li key={key} {...topicAttrs} {...ve(`${listId}.${key}.text`, "text", "Topic", { max: LISTS.topics.fields.text.max })}>
              {topicText(key, item)}
            </li>
          ))}
        </ul>
      </details>
    </li>
  )
}
