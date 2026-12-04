import type { Course } from "@/components/courses/course-data"
import { PageFaq } from "@/components/programs/page-faq"
import { ve, veList, veListAttrs, veText } from "@/ve/core/attrs"
import type { PageDoc } from "@/ve/core/schema"
import { LISTS } from "@/ve/site"

/**
 * Course lists staff can add to, remove from, reorder and edit in the visual editor. Each course page uses its own
 * id prefix ("seo", "sem", "smm", "da") so its edits stay on that page; the designs are the coded ones.
 */

/** The curriculum: topic groups, each with its topics as a list (the design is CourseCurriculumTopic's). */
export function EditableCurriculum({ doc, prefix, groups, className }: { doc: PageDoc | null; prefix: string; groups: Course["curriculum"]; className: string }) {
  const id = `${prefix}.curriculum`
  return (
    <ol className={className} {...veListAttrs(id, "Curriculum groups", LISTS.curriculum, "group")}>
      {veList(doc, id, groups, LISTS.curriculum, () => ({ title: "New topic group", topics: ["First topic"] })).map(({ key, item, attrs }) => (
        <EditableCurriculumGroup key={key} doc={doc} prefix={prefix} groupKey={key} title={veText(doc, `${id}.${key}.title`, item.title)} topics={item.topics} attrs={attrs} />
      ))}
    </ol>
  )
}

function EditableCurriculumGroup({ doc, prefix, groupKey, title, topics, attrs }: { doc: PageDoc | null; prefix: string; groupKey: string; title: string; topics: string[]; attrs: Record<string, string> }) {
  const listId = `${prefix}.curriculum.${groupKey}.topics`
  const entries = veList(doc, listId, topics, LISTS.topics, () => "New topic")
  const [first, ...rest] = entries
  const shown = rest.length > 0 ? rest : entries
  const topicText = (key: string, fallback: string) => veText(doc, `${listId}.${key}.text`, fallback)
  return (
    <li className="border-b border-eduvert-border-subtle first:border-t" {...attrs} {...ve(`${prefix}.curriculum.${groupKey}`, "box", "Curriculum group")}>
      {/* The whole group holds the topic list: the first topic doubles as the group's summary line. */}
      <details className="group" {...veListAttrs(listId, "Topics", LISTS.topics, "topic")}>
        <summary className="grid cursor-pointer list-none grid-cols-[minmax(0,1fr)_auto] items-start gap-3 rounded-eduvert-8 px-1 py-4 [&::-webkit-details-marker]:hidden">
          <span className="grid gap-1">
            <span className="eduvert-h4 text-eduvert-text-primary" {...ve(`${prefix}.curriculum.${groupKey}.title`, "text", "Group title", { max: LISTS.curriculum.fields.title.max })}>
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

/** The course FAQs (the design is PageFaq's). */
export function EditableCourseFaq({ course, doc, prefix, title }: { course: Course; doc: PageDoc | null; prefix: string; title: string }) {
  const id = `${prefix}.faqs`
  const entries = veList(doc, id, course.faqs, LISTS.faqs, () => ({ question: "New question?", answer: "Write the answer." }))
  if (!entries.length) return null
  const questions = entries.map(({ key, item, attrs }) => ({
    id: `${course.slug}-${key}`,
    question: veText(doc, `${id}.${key}.question`, item.question),
    answer: veText(doc, `${id}.${key}.answer`, item.answer),
    veItem: attrs,
    veQuestion: ve(`${id}.${key}.question`, "text", "Question", { max: LISTS.faqs.fields.question.max }),
    veAnswer: ve(`${id}.${key}.answer`, "text", "Answer", { max: LISTS.faqs.fields.answer.max }),
  }))
  return (
    <PageFaq
      id="course-questions"
      headingId="course-questions-heading"
      eyebrow="COMMON QUESTIONS"
      title={title}
      questions={questions}
      listAttrs={veListAttrs(id, title, LISTS.faqs, "question")}
      canvas
    />
  )
}

/** "01", "02"… */
export const stepNumber = (index: number) => String(index + 1).padStart(2, "0")
