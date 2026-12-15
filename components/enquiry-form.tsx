import type { ReactNode } from "react"
import { LeadFormInline } from "@/components/lead-form/site-lead-form"
import { SyllabusNotice } from "@/components/syllabus-gate"

/**
 * The enquiry form built into a page: course heroes and the band above the footer.
 *
 * Plain words: this is the two-step lead form (components/lead-form) inside the site's own
 * enquiry card. Lead buttons open the same form as a pop-up; this one stays on the page.
 * Tech words: the card keeps id="enquiry" and data-enquiry-form, because the sticky demo bar
 * watches it (it shows once the hero form scrolls away) and Motion skips it.
 */
export const enquiryFormId = "enquiry"

interface EnquiryFormProps {
  courseSlug?: string
  /** Kept so existing pages need no change; the course is named by its slug. */
  courseLabel?: string
  /** Shown above the form, e.g. the intake announcement. */
  header?: ReactNode
  /** Shown under the form, e.g. the syllabus link. */
  footer?: ReactNode
  /** Kept for the course pages that pass it: the lead form has no small capitals label above its title. */
  hideEyebrow?: boolean
  className?: string
}

export function EnquiryForm({ courseSlug, header, footer, className = "" }: EnquiryFormProps) {
  return (
    <div id={enquiryFormId} data-enquiry-form="" className={`enquiry-card ${className}`}>
      {/* Hidden unless "Download syllabus" sent the visitor here (components/syllabus-gate.tsx). */}
      <SyllabusNotice />
      {header}
      <LeadFormInline courseSlug={courseSlug} />
      {footer ? <div className="enquiry-footer">{footer}</div> : null}
    </div>
  )
}
