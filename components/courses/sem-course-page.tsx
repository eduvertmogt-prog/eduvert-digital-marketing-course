import { CourseBookingFee, CourseBookingSection, CoursePracticeExample, FocusedCourseComparison, FocusedCourseHero } from "@/components/courses/focused-course-flow"
import { feeForSlug } from "@/components/program-fees"
import type { Course } from "@/components/courses/course-data"
import { CounsellorActions } from "@/components/programs/counsellor-actions"
import { EditableCourseFaq, EditableCurriculum, stepNumber } from "@/components/courses/course-editable"
import { ve, veList, veListAttrs, veText } from "@/ve/core/attrs"
import type { PageDoc } from "@/ve/core/schema"
import { LISTS } from "@/ve/site"

export function SemCoursePage({ course, doc }: { course: Course; doc: PageDoc | null }) {
  return (
    <>
      <FocusedCourseHero course={course} doc={doc} />
      <Practical course={course} doc={doc} />
      <Curriculum course={course} doc={doc} />
      <FocusedCourseComparison course={course} />
      <Skills course={course} doc={doc} />
      <Audience course={course} doc={doc} />
      <CourseInfo course={course} />
      <EditableCourseFaq course={course} doc={doc} prefix="sem" title="SEM Course FAQs" />
      <CourseBookingSection course={course}>
        <FinalCta course={course} />
      </CourseBookingSection>
    </>
  )
}

function Practical({ course, doc }: { course: Course; doc: PageDoc | null }) {
  return (
    <section aria-labelledby="sem-practical-heading" className="bg-eduvert-surface-white">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-6 py-10 min-[1100px]:px-10 min-[1100px]:py-16 min-[1440px]:px-[120px]">
        <div className="flex max-w-[640px] flex-col gap-3.5">
          <p className="eduvert-support font-eduvert-700 text-eduvert-action-primary">PRACTICAL LEARNING</p>
          <h2 id="sem-practical-heading" className="eduvert-h2 tracking-[-0.025em]">
            From Campaign Setup to Optimization
          </h2>
          <p className="eduvert-body text-eduvert-text-secondary">
            A clear progression from research to responsible campaign analysis.
          </p>
        </div>
        <div className="grid gap-6 min-[1100px]:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] min-[1100px]:items-start min-[1100px]:gap-12">
          <ol className="grid gap-4" {...veListAttrs("sem.practical", "Practical steps", LISTS.steps, "step")}>
            {veList(doc, "sem.practical", practicalSteps, LISTS.steps, () => ({ label: "NEW STEP", detail: "What learners do in this step." })).map(({ key, item, attrs }, index) => (
              <li key={key} className="flex flex-col gap-3 border-t border-eduvert-border-subtle pt-5" {...attrs} {...ve(`sem.practical.${key}`, "box", `Step ${index + 1}`)}>
                <p className="eduvert-support font-eduvert-700 text-eduvert-action-primary">{stepNumber(index)}</p>
                <h3 className="eduvert-h4 text-eduvert-text-primary" {...ve(`sem.practical.${key}.label`, "text", "Step label", { max: LISTS.steps.fields.label.max })}>
                  {veText(doc, `sem.practical.${key}.label`, item.label)}
                </h3>
                <p className="eduvert-body text-eduvert-text-secondary" {...ve(`sem.practical.${key}.detail`, "text", "Step detail", { max: LISTS.steps.fields.detail.max })}>
                  {veText(doc, `sem.practical.${key}.detail`, item.detail)}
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
  return (
    <section id="curriculum" aria-labelledby="sem-curriculum-heading" className="bg-eduvert-canvas-warm">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-6 py-10 min-[1100px]:flex-row min-[1100px]:gap-[68px] min-[1100px]:px-10 min-[1100px]:py-16 min-[1440px]:px-[120px]">
        <div className="flex w-full flex-col gap-3.5 min-[1100px]:w-[360px] min-[1100px]:shrink-0">
          <p className="eduvert-support font-eduvert-700 text-eduvert-action-primary">CURRICULUM</p>
          <h2 id="sem-curriculum-heading" className="eduvert-h2 tracking-[-0.025em]">
            What You’ll Learn
          </h2>
          <p className="eduvert-body text-eduvert-text-secondary">
            Published SEM topic groupings, presented as a structured learning path.
          </p>
          <p className="eduvert-support text-eduvert-text-secondary">
            Topic groupings do not imply an official module count.
          </p>
        </div>
        <EditableCurriculum doc={doc} prefix="sem" groups={course.curriculum} className="min-w-0 flex-1" />
      </div>
    </section>
  )
}

function Skills({ course, doc }: { course: Course; doc: PageDoc | null }) {
  return (
    <section aria-labelledby="sem-skills-heading" className="bg-eduvert-surface-white">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-6 py-10 min-[1100px]:px-10 min-[1100px]:py-16 min-[1440px]:px-[120px]">
        <div className="flex max-w-[640px] flex-col gap-3.5">
          <p className="eduvert-support font-eduvert-700 text-eduvert-action-primary">PRACTICAL SKILLS</p>
          <h2 id="sem-skills-heading" className="eduvert-h2 tracking-[-0.025em]">
            Skills You’ll Work With
          </h2>
          <p className="eduvert-body text-eduvert-text-secondary">
            Build practical familiarity without promising a particular advertising result.
          </p>
        </div>
        <ul className="grid gap-4 min-[700px]:grid-cols-2 min-[1100px]:grid-cols-5" {...veListAttrs("sem.skills", "Skills", LISTS.skills, "skill")}>
          {veList(doc, "sem.skills", course.highlights, LISTS.skills, () => "New skill").map(({ key, item, attrs }, index) => (
            <li key={key} className={`flex min-h-[127px] items-end rounded-eduvert-12 px-4 py-5 eduvert-body font-eduvert-700 text-eduvert-text-primary ${skillTones[index % skillTones.length]}`} {...attrs} {...ve(`sem.skills.${key}.text`, "text", `Skill ${index + 1}`, { max: LISTS.skills.fields.text.max })}>
              {veText(doc, `sem.skills.${key}.text`, item)}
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
    <section aria-labelledby="sem-audience-heading" className="bg-eduvert-canvas-warm">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-6 py-10 min-[1100px]:px-10 min-[1100px]:py-16 min-[1440px]:px-[120px]">
        <div className="flex max-w-[640px] flex-col gap-3.5">
          <p className="eduvert-support font-eduvert-700 text-eduvert-action-primary">WHO CAN JOIN?</p>
          <h2 id="sem-audience-heading" className="eduvert-h2 tracking-[-0.025em]">
            A focused course for two starting points.
          </h2>
        </div>
        <ul className="grid gap-4 min-[1100px]:grid-cols-2" {...veListAttrs("sem.audience", "Who can join", LISTS.audienceCards, "group")}>
          {veList(doc, "sem.audience", course.audience.map((text, index) => ({ label: audienceLabels[index] ?? "LEARNERS", text })), LISTS.audienceCards, () => ({ label: "LEARNERS", text: "New group of learners" })).map(({ key, item, attrs }, index) => (
            <li key={key} className="flex flex-col gap-2 rounded-eduvert-16 bg-eduvert-surface-white p-6 shadow-[inset_0_0_0_1px_var(--color-eduvert-border-subtle)]" {...attrs} {...ve(`sem.audience.${key}`, "box", `Group ${index + 1}`)}>
              <p className="eduvert-support font-eduvert-700 text-eduvert-action-primary" {...ve(`sem.audience.${key}.label`, "text", "Group label", { max: LISTS.audienceCards.fields.label.max })}>
                {veText(doc, `sem.audience.${key}.label`, item.label)}
              </p>
              <p className="eduvert-h4 text-eduvert-text-primary" {...ve(`sem.audience.${key}.text`, "text", "Who can join", { max: LISTS.audienceCards.fields.text.max })}>
                {veText(doc, `sem.audience.${key}.text`, item.text)}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function CourseInfo({ course }: { course: Course }) {
  const info = courseInfo(course)

  return (
    <section aria-labelledby="sem-info-heading" className="bg-eduvert-surface-white">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-6 py-10 min-[1100px]:px-10 min-[1100px]:py-16 min-[1440px]:px-[120px]">
        <div className="flex max-w-[640px] flex-col gap-3.5">
          <p className="eduvert-support font-eduvert-700 text-eduvert-action-primary">COURSE INFORMATION</p>
          <h2 id="sem-info-heading" className="eduvert-h2 tracking-[-0.025em]">
            Plan Your Next Step
          </h2>
        </div>
        <dl className="grid gap-4 min-[700px]:grid-cols-2 min-[1100px]:grid-cols-4">
          {info.map((item) => (
            <div key={item.label} className="flex flex-col gap-2 rounded-eduvert-16 bg-eduvert-canvas-warm p-5">
              <dt className="eduvert-support font-eduvert-700 text-eduvert-action-primary">{item.label}</dt>
              {item.fee ? (
                <>
                  <dd className="eduvert-h4 text-eduvert-text-primary" data-ve-fixed="fee">{item.value}</dd>
                  <dd className="eduvert-support text-eduvert-text-secondary" data-ve-fixed="fee">{item.detail}</dd>
                </>
              ) : (
                <>
                  <dd className="eduvert-h4 text-eduvert-text-primary">{item.value}</dd>
                  <dd className="eduvert-support text-eduvert-text-secondary">{item.detail}</dd>
                </>
              )}
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

function FinalCta({ course }: { course: Course }) {
  return (
    <section aria-labelledby="sem-cta-heading" className="bg-eduvert-canvas-warm">
      <div className="mx-auto w-full max-w-[1440px] px-6 pt-5 pb-11 min-[1100px]:px-10 min-[1100px]:pt-8 min-[1100px]:pb-[60px] min-[1440px]:px-[120px]">
        <div className="flex flex-col gap-8 rounded-eduvert-16 bg-eduvert-tint-yellow px-6 py-8 min-[1100px]:flex-row min-[1100px]:items-center min-[1100px]:justify-between min-[1100px]:px-12 min-[1100px]:py-11">
          <div className="flex max-w-[620px] flex-col gap-3">
            <p className="eduvert-support font-eduvert-700 text-eduvert-action-primary">READY TO BEGIN?</p>
            <h2 id="sem-cta-heading" className="eduvert-h2">
              Ready to Learn Search Engine Marketing?
            </h2>
            <p className="eduvert-body text-eduvert-text-secondary">
              Speak with EduVert about the SEM curriculum and upcoming batches.
            </p>
            <CourseBookingFee slug={course.slug} />
          </div>
          <CounsellorActions primaryLabel={course.ctaLabel} intent="course_enquiry" courseSlug={course.slug} courseLabel={course.title} />
        </div>
      </div>
    </section>
  )
}

function courseInfo(course: Course) {
  return [
    {
      label: "TYPICAL DURATION",
      value: "4–5 weeks",
      detail: course.duration ?? "4–5 weeks",
    },
    {
      label: "PRACTICAL WORK",
      value: "Projects and case studies",
      detail: course.practicalWork.at(-1) ?? "Hands-on exercises grounded in the course.",
    },
    {
      label: "FEE",
      value: feeForSlug(course.slug)?.base ?? "Enquire for details",
      detail: feeDetail(course.slug),
      fee: true,
    },
    {
      label: "BATCH AVAILABILITY",
      value: "Confirm with EduVert",
      detail: "Ask about the next available batch.",
    },
  ]
}

function feeDetail(slug: string) {
  const fee = feeForSlug(slug)
  if (!fee) return "Ask EduVert for the current fee."
  return `GST ${fee.gst} · Total ${fee.total}`
}

export const practicalSteps = [
  {
    number: "01",
    label: "PLAN",
    detail: "Research keywords, select audiences, and develop ad messaging.",
  },
  {
    number: "02",
    label: "LAUNCH",
    detail: "Understand ad creation, bidding, targeting, and campaign management.",
  },
  {
    number: "03",
    label: "OPTIMIZE",
    detail: "Explore testing, conversion tracking, remarketing, and reporting.",
  },
]

const audienceLabels = ["BEGINNERS", "MARKETING PROFESSIONALS"]

const skillTones = [
  "bg-eduvert-tint-yellow",
  "bg-eduvert-tint-blue",
  "bg-eduvert-tint-soft-blue",
  "bg-eduvert-tint-blue",
  "bg-eduvert-tint-yellow",
]
