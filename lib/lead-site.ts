import { leadFormContent } from "../components/lead-form/content"
import { firstChoice, type LeadSite } from "./lead-intake"

/**
 * The Digital Marketing site's side of the lead form (lib/lead-intake.ts): enquiries arrive in the CRM as free demo
 * requests, filed under the first course ticked (its slug is the CRM's course slug). The start date stays an answer:
 * "This month" or "In 1–3 months" is not an intake month.
 */
export const leadSite: LeadSite = {
  site: "dm",
  intent: "free_demo",
  content: leadFormContent,
  program: (answers) => {
    const course = firstChoice(leadFormContent, answers, "courses")
    return course ? { kind: "course", slug: course.value, label: course.label } : null
  },
}
