import type { ReactNode } from "react"
import { FeeFigure } from "@/components/fee-figure"
import type { Course } from "@/components/courses/course-data"
import { CourseComparison } from "@/components/courses/course-comparison"
import { StickyCourseDemo } from "@/components/courses/course-demo-booking"
import { CourseHero } from "@/components/course-hero"
import { enquiryFormId } from "@/components/enquiry-form"
import { focusedCourseContent } from "@/components/courses/focused-course-content"
import { feeForSlug } from "@/components/program-fees"
import { coursesHref } from "@/components/site-nav"
import type { PageDoc } from "@/ve/core/schema"
import { ve, veText } from "@/ve/core/attrs"

const bookingId = "course-booking"
const comparisonId = "course-comparison"

export function FocusedCourseHero({ course, doc = null }: { course: Course; doc?: PageDoc | null }) {
  const content = focusedCourseContent[course.slug]
  const highlights = [course.duration, ...course.highlights].filter((item): item is string => Boolean(item)).slice(0, 5)

  return (
    <CourseHero
      headingId="course-hero-heading"
      eyebrow={course.eyebrow}
      title={course.title}
      subtitle={content.outcome}
      highlights={highlights}
      location={course.learningMode ? `Navi Mumbai · ${course.learningMode}` : "Seawoods, Navi Mumbai"}
      courseSlug={course.slug}
      courseLabel={course.title}
    />
  )
}

export function CoursePracticeExample({ course }: { course: Course }) {
  const { example, tasks } = focusedCourseContent[course.slug]

  return (
    <aside className="grid gap-2 rounded-eduvert-16 bg-eduvert-tint-blue p-5 min-[1100px]:p-6">
      <p className="eduvert-support font-eduvert-600 text-eduvert-text-secondary">Illustrative practice example</p>
      <h3 className="eduvert-h4 text-eduvert-text-primary">{example}</h3>
      <ul className="list-disc space-y-1 pl-5 eduvert-body text-eduvert-text-secondary">
        {tasks.map(task => <li key={task}>{task}</li>)}
      </ul>
    </aside>
  )
}

export function CourseCurriculumTopic({ title, topics }: { title: string; topics: string[] }) {
  const [firstTopic, ...remainingTopics] = topics

  return (
    <li className="border-b border-eduvert-border-subtle first:border-t">
      <details className="group">
        <summary className="grid cursor-pointer list-none grid-cols-[minmax(0,1fr)_auto] items-start gap-3 rounded-eduvert-8 px-1 py-4 [&::-webkit-details-marker]:hidden">
          <span className="grid gap-1">
            <span className="eduvert-h4 text-eduvert-text-primary">{title}</span>
            {firstTopic && remainingTopics.length > 0 ? <span className="eduvert-support text-eduvert-text-secondary">{firstTopic}</span> : null}
          </span>
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" className="text-eduvert-link group-open:rotate-180">
            <path d="m5 8 5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </summary>
        <ul className="list-disc space-y-1 pr-6 pb-4 pl-5 eduvert-body text-eduvert-text-secondary">
          {(remainingTopics.length > 0 ? remainingTopics : topics).map(topic => <li key={topic}>{topic}</li>)}
        </ul>
      </details>
    </li>
  )
}

export function FocusedCourseComparison({ course }: { course: Course }) {
  const fee = feeForSlug(course.slug)
  const rows = [
    ...focusedCourseContent[course.slug].comparison,
    { question: "How much time should I set aside?", answer: `${course.duration}. Ask EduVert about the next batch and timetable.` },
    { question: "What is the total fee?", answer: fee ? `${fee.total} including 18% GST.` : "Ask EduVert for the current fee.", fee: true },
  ]

  return <CourseComparison id={comparisonId} rows={rows} />
}

export function CourseBookingFee({ slug }: { slug: string }) {
  const fee = feeForSlug(slug)
  return fee ? <FeeFigure fee={fee} /> : null
}

export function CourseBookingSection({ course, children }: { course: Course; children: ReactNode }) {
  return (
    <>
      <div id={bookingId}>{children}</div>
      <StickyCourseDemo triggerId={enquiryFormId} bookingId={bookingId} courseSlug={course.slug} courseLabel={course.title} />
    </>
  )
}
