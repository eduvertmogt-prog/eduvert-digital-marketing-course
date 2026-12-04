import { CourseBookingFee, CourseBookingSection, CoursePracticeExample, FocusedCourseComparison, FocusedCourseHero } from "@/components/courses/focused-course-flow"
import type { Course } from "@/components/courses/course-data"
import { CounsellorActions } from "@/components/programs/counsellor-actions"
import { counsellorActions } from "@/components/programs/program-content"
import { EditableCourseFaq, EditableCurriculum, stepNumber } from "@/components/courses/course-editable"
import { ve, veList, veListAttrs, veText } from "@/ve/core/attrs"
import type { PageDoc } from "@/ve/core/schema"
import { LISTS } from "@/ve/site"

export function DataAnalyticsPage({ course, doc }: { course: Course; doc: PageDoc | null }) {
  return (
    <>
      <FocusedCourseHero course={course} doc={doc} />
      <Practical course={course} doc={doc} />
      <Curriculum course={course} doc={doc} />
      <FocusedCourseComparison course={course} />
      <Tools course={course} doc={doc} />
      <Skills course={course} doc={doc} />
      <Audience course={course} doc={doc} />
      <CourseDetails course={course} doc={doc} />
      <EditableCourseFaq course={course} doc={doc} prefix="da" title="Data Analytics Course FAQs" />
      <CourseBookingSection course={course}>
        <FinalCta course={course} />
      </CourseBookingSection>
    </>
  )
}

function Practical({ course, doc }: { course: Course; doc: PageDoc | null }) {
  const steps = practicalLabels.map((step, index) => ({
    ...step,
    detail: course.practicalWork[index] ?? step.detail,
  }))

  return (
    <section aria-labelledby="data-practical-heading" className="bg-eduvert-surface-white">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-6 py-10 min-[1100px]:px-10 min-[1100px]:py-16 min-[1440px]:px-[120px]">
        <div className="flex max-w-[640px] flex-col gap-3.5">
          <p className="eduvert-support font-eduvert-700 text-eduvert-action-primary">PRACTICAL LEARNING</p>
          <h2 id="data-practical-heading" className="eduvert-h2 tracking-[-0.025em]">
            Practical Assignments
          </h2>
          <p className="eduvert-body text-eduvert-text-secondary">
            Practice the published work: Excel analysis, Python and Pandas, and an assignment or project.
          </p>
        </div>
        <div className="grid gap-6 min-[1100px]:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] min-[1100px]:items-start min-[1100px]:gap-12">
          <ol className="grid gap-4" {...veListAttrs("da.practical", "Practical steps", LISTS.steps, "step")}>
            {veList(doc, "da.practical", steps, LISTS.steps, () => ({ label: "NEW STEP", detail: "What learners do in this step." })).map(({ key, item, attrs }, index) => (
              <li key={key} className="flex flex-col gap-3 border-t border-eduvert-border-subtle pt-5" {...attrs} {...ve(`da.practical.${key}`, "box", `Step ${index + 1}`)}>
                <p className="eduvert-support font-eduvert-700 text-eduvert-action-primary">{stepNumber(index)}</p>
                <h3 className="eduvert-h4 text-eduvert-text-primary" {...ve(`da.practical.${key}.label`, "text", "Step label", { max: LISTS.steps.fields.label.max })}>
                  {veText(doc, `da.practical.${key}.label`, item.label)}
                </h3>
                <p className="eduvert-body text-eduvert-text-secondary" {...ve(`da.practical.${key}.detail`, "text", "Step detail", { max: LISTS.steps.fields.detail.max })}>
                  {veText(doc, `da.practical.${key}.detail`, item.detail)}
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
    <section id="curriculum" aria-labelledby="data-curriculum-heading" className="bg-eduvert-canvas-warm">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-6 py-10 min-[1100px]:flex-row min-[1100px]:gap-[68px] min-[1100px]:px-10 min-[1100px]:py-16 min-[1440px]:px-[120px]">
        <div className="flex w-full flex-col gap-3.5 min-[1100px]:w-[360px] min-[1100px]:shrink-0">
          <p className="eduvert-support font-eduvert-700 text-eduvert-action-primary">CURRICULUM</p>
          <h2 id="data-curriculum-heading" className="eduvert-h2 tracking-[-0.025em]">
            What You’ll Learn
          </h2>
          <p className="eduvert-body text-eduvert-text-secondary">
            Published data topics, from Excel and Python basics to cleaning, visualization, and a project.
          </p>
          <p className="eduvert-support text-eduvert-text-secondary">
            Topic groupings do not imply an official module count.
          </p>
        </div>
        <EditableCurriculum doc={doc} prefix="da" groups={course.curriculum} className="min-w-0 flex-1" />
      </div>
    </section>
  )
}

function Tools({ course, doc }: { course: Course; doc: PageDoc | null }) {
  if (!course.tools.length) return null

  return (
    <section aria-labelledby="data-tools-heading" className="bg-eduvert-surface-white">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-[26px] px-6 py-10 min-[1100px]:px-10 min-[1100px]:py-16 min-[1440px]:px-[120px]">
        <div className="flex flex-col gap-3.5">
          <p className="eduvert-support font-eduvert-700 text-eduvert-action-primary">DATA TOOLS</p>
          <h2 id="data-tools-heading" className="eduvert-h2 tracking-[-0.025em]">
            Tools You’ll Explore
          </h2>
        </div>
        <ul className="grid gap-5 min-[700px]:grid-cols-2 min-[1100px]:grid-cols-5" {...veListAttrs("da.tools", "Tools", LISTS.tools, "tool")}>
          {veList(doc, "da.tools", course.tools, LISTS.tools, () => ({ name: "New tool", detail: "What it's for" })).map(({ key, item, attrs }, index) => (
            <li key={key} className={`flex min-h-[127px] flex-col justify-between gap-[7px] rounded-eduvert-12 px-4 py-5 ${toolTones[index % toolTones.length]}`} {...attrs} {...ve(`da.tools.${key}`, "box", `Tool card ${index + 1}`)}>
              <p className="eduvert-h4 text-eduvert-text-primary" {...ve(`da.tools.${key}.name`, "text", "Tool name", { max: LISTS.tools.fields.name.max })}>
                {veText(doc, `da.tools.${key}.name`, item.name)}
              </p>
              <p className="eduvert-support font-eduvert-500 text-eduvert-text-secondary" {...ve(`da.tools.${key}.detail`, "text", "Tool detail", { max: LISTS.tools.fields.detail.max })}>
                {veText(doc, `da.tools.${key}.detail`, item.detail)}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Skills({ course, doc }: { course: Course; doc: PageDoc | null }) {
  return (
    <section aria-labelledby="data-skills-heading" className="bg-eduvert-canvas-warm">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-6 py-10 min-[1100px]:px-10 min-[1100px]:py-16 min-[1440px]:px-[120px]">
        <div className="flex max-w-[640px] flex-col gap-3.5">
          <p className="eduvert-support font-eduvert-700 text-eduvert-action-primary">PRACTICAL SKILLS</p>
          <h2 id="data-skills-heading" className="eduvert-h2 tracking-[-0.025em]">
            Skills You’ll Work With
          </h2>
        </div>
        <ul className="grid gap-4 min-[700px]:grid-cols-2 min-[1100px]:grid-cols-5" {...veListAttrs("da.skills", "Skills", LISTS.skills, "skill")}>
          {veList(doc, "da.skills", course.highlights, LISTS.skills, () => "New skill").map(({ key, item, attrs }, index) => (
            <li key={key} className="flex min-h-[112px] items-end rounded-eduvert-12 bg-eduvert-surface-white px-4 py-5 eduvert-body font-eduvert-700 text-eduvert-text-primary shadow-[inset_0_0_0_1px_var(--color-eduvert-border-subtle)]" {...attrs} {...ve(`da.skills.${key}.text`, "text", `Skill ${index + 1}`, { max: LISTS.skills.fields.text.max })}>
              {veText(doc, `da.skills.${key}.text`, item)}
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
    <section aria-labelledby="data-audience-heading" className="bg-eduvert-surface-white">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-6 py-10 min-[1100px]:flex-row min-[1100px]:items-start min-[1100px]:gap-[68px] min-[1100px]:px-10 min-[1100px]:py-16 min-[1440px]:px-[120px]">
        <div className="flex w-full flex-col gap-3.5 min-[1100px]:w-[360px] min-[1100px]:shrink-0">
          <p className="eduvert-support font-eduvert-700 text-eduvert-action-primary">WHO IT’S FOR</p>
          <h2 id="data-audience-heading" className="eduvert-h2 tracking-[-0.025em]">
            Who Can Join?
          </h2>
        </div>
        <ul className="min-w-0 flex-1" {...veListAttrs("da.audience", "Who can join", LISTS.audience, "person")}>
          {veList(doc, "da.audience", course.audience, LISTS.audience, () => "New group of learners").map(({ key, item, attrs }) => (
            <li key={key} className="flex items-center gap-3 border-t border-eduvert-border-subtle py-[17px] eduvert-h4 text-eduvert-text-primary" {...attrs}>
              <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-eduvert-action-primary" />
              <span {...ve(`da.audience.${key}.text`, "text", "Who can join", { max: LISTS.audience.fields.text.max })}>{veText(doc, `da.audience.${key}.text`, item)}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function CourseDetails({ course, doc }: { course: Course; doc: PageDoc | null }) {
  return (
    <section aria-labelledby="data-details-heading" className="bg-eduvert-canvas-warm">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-6 py-10 min-[1100px]:flex-row min-[1100px]:items-center min-[1100px]:gap-12 min-[1100px]:px-10 min-[1100px]:py-16 min-[1440px]:px-[120px]">
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <h2 id="data-details-heading" className="eduvert-h2 tracking-[-0.025em]">
            Course Details & Enquiry
          </h2>
          <ul className="flex flex-col gap-3" {...veListAttrs("da.enquiry", "Course details", LISTS.enquiry, "point")}>
            {veList(doc, "da.enquiry", course.enquiryPoints, LISTS.enquiry, () => "New course detail").map(({ key, item, attrs }) => (
              <li key={key} className="flex items-start gap-2.5" {...attrs}>
                <span aria-hidden="true" className="flex size-[22px] shrink-0 items-center justify-center rounded-full bg-eduvert-tint-blue eduvert-support font-eduvert-700 text-eduvert-action-primary">
                  ✓
                </span>
                <span className="eduvert-body font-eduvert-400 text-eduvert-text-secondary" {...ve(`da.enquiry.${key}.text`, "text", "Course detail", { max: LISTS.enquiry.fields.text.max })}>
                  {veText(doc, `da.enquiry.${key}.text`, item)}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <aside className="flex w-full flex-col gap-4 rounded-eduvert-16 bg-eduvert-tint-yellow p-7 min-[1100px]:w-[532px] min-[1100px]:shrink-0">
          <h3 className="eduvert-h3 text-eduvert-text-primary">Ask about this course</h3>
          <p className="eduvert-body font-eduvert-400 text-eduvert-text-secondary">
            The syllabus covers 30 hours. Ask about the current timetable and the next batch.
          </p>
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
    <section aria-labelledby="data-cta-heading" className="bg-eduvert-canvas-warm">
      <div className="mx-auto w-full max-w-[1440px] px-6 pt-5 pb-11 min-[1100px]:px-10 min-[1100px]:pt-8 min-[1100px]:pb-[60px] min-[1440px]:px-[120px]">
        <div className="flex flex-col gap-8 rounded-eduvert-16 bg-eduvert-tint-yellow px-6 py-8 min-[1100px]:flex-row min-[1100px]:items-center min-[1100px]:justify-between min-[1100px]:px-12 min-[1100px]:py-11">
          <div className="flex max-w-[620px] flex-col gap-3">
            <p className="eduvert-support font-eduvert-700 text-eduvert-action-primary">READY TO BEGIN?</p>
            <h2 id="data-cta-heading" className="eduvert-h2">
              Ready to Learn Data Analytics?
            </h2>
            <p className="eduvert-body text-eduvert-text-secondary">
              Speak with EduVert about the data analytics curriculum and upcoming batches.
            </p>
            <CourseBookingFee slug={course.slug} />
          </div>
          <CounsellorActions primaryLabel={course.ctaLabel} intent="course_enquiry" courseSlug={course.slug} courseLabel={course.title} />
        </div>
      </div>
    </section>
  )
}

const practicalLabels = [
  { number: "01", label: "EXCEL", detail: "Analyze data in Excel" },
  { number: "02", label: "PYTHON", detail: "Practice working with data in Python and Pandas" },
  { number: "03", label: "PROJECT", detail: "Complete an assignment or project" },
]

const toolTones = [
  "bg-eduvert-tint-blue",
  "bg-eduvert-tint-yellow",
  "bg-eduvert-tint-soft-blue",
  "bg-eduvert-tint-blue",
  "bg-eduvert-tint-yellow",
]
