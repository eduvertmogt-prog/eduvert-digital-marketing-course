import { getCourseBySlug, type Course } from "@/components/courses/course-data"
import { focusedCourseContent } from "@/components/courses/focused-course-content"
import { practicalLabels as dataPractice } from "@/components/courses/data-analytics-course-page"
import { practicalSteps as semPractice } from "@/components/courses/sem-course-page"
import { practicalLabels as smmPractice } from "@/components/courses/smm-course-page"
import { programFees, type ProgramFee } from "@/components/program-fees"
import { comparisonRows as flagshipChecklist } from "@/components/programs/flagship-comparison"
import { companies } from "@/components/programs/placed-companies"
import { audiences as flagshipAudience } from "@/components/programs/program-audience"
import { stats } from "@/components/programs/program-authority"
import { careerPaths } from "@/components/programs/program-career"
import { careerSteps, curriculumModules, flagshipQuestions, programBatches, programSteps } from "@/components/programs/program-content"
import { highlights as flagshipHighlights } from "@/components/programs/program-hero"
import { shorts, type ShortItem } from "@/components/shorts-data"
import { featuredReview, otherReviews, reviewSource } from "@/components/testimonials/reviews-data"
import { flagshipToolGroups, type ToolGroup } from "@/components/tools/tool-catalog"

/**
 * Content for the shared course page design (components/course-page/course-page.tsx), one record per course.
 *
 * Plain words: every word here is something the course's own landing page (/landing/…) already says. Nothing is
 * written fresh: the records are assembled from the same data files those pages render, so a change to a course's
 * syllabus, fee or FAQ shows on both. Proof that belongs to EduVert as a whole (student reviews and videos, the
 * figures, the companies students were placed at) comes from the flagship landing page and shows on every course.
 */

export type CourseSlug = "professional-digital-marketing" | "seo-course-in-navi-mumbai" | "sem-course" | "smm-course" | "data-analytics-python"

export interface CoursePageData {
  slug: CourseSlug
  path: string
  /** What the enquiry form records as the course (the CRM's course interest). */
  enquirySlug: string
  enquiryLabel: string
  /** Short name for buttons ("Enquire About SEO"). */
  shortName: string
  /** The course's name, shown in the breadcrumb above the headline. */
  name: string
  metaTitle: string
  metaDescription: string
  title: string
  outcome: string
  /** The facts line under the outcome. */
  facts: string[]
  fee: ProgramFee
  practice: {
    heading: string
    intro?: string
    steps: { title: string; detail?: string }[]
    /** True when the steps are a real sequence (plan → launch → optimise); false for a list of practice areas. */
    ordered: boolean
    example: { label: string; title: string; tasks: string[] }
  }
  curriculum: {
    intro: string
    note?: string
    /** "modules": numbered modules with a description (flagship). "topics": topic groups (focused courses). */
    kind: "modules" | "topics"
    items: { title: string; summary?: string; detail?: string; topics: string[] }[]
  }
  syllabusHref?: string
  tools?: { groups?: ToolGroup[]; items?: { name: string; detail?: string }[]; intro?: string; footnote?: string }
  skills?: string[]
  audience: { title: string; detail?: string }[]
  checklist: { question: string; answer: string }[]
  career?: { paths: { role: string; detail: string }[]; support: { title: string; detail: string }[]; note: string }
  faqs: { question: string; answer: string }[]
  batches?: { rows: { name: string; days: string; time: string }[]; note: string }
  formats?: { title: string; detail: string }[]
  /** What the closing section lists as included. */
  included: string[]
  nextBatchNote: string
}

/** Proof that belongs to EduVert as a whole, from the flagship landing page. */
export const instituteProof = {
  leadReview: { name: featuredReview.name, quote: unquote(featuredReview.quote), source: "Student review on Google" },
  reviews: ["Sabaali Khan", "SIDD", "Tejas Dandekar", "Ruma Kazi"]
    .map((name) => otherReviews.find((review) => review.name === name))
    .filter((review): review is (typeof otherReviews)[number] => Boolean(review))
    .map((review) => ({ name: review.name, quote: unquote(review.quote), source: reviewSource })),
  shorts: shorts as ShortItem[],
  figures: {
    students: figure("Students Trained"),
    placement: figure("Placement Assistance"),
    years: figure("Years of Expertise"),
  },
  companies,
  placementNote: "EduVert provides placement assistance. Employment is not guaranteed.",
}

const flagship: CoursePageData = {
  slug: "professional-digital-marketing",
  path: "/programs/professional-digital-marketing",
  enquirySlug: "digital-marketing",
  enquiryLabel: "Professional Digital Marketing Program with AI",
  shortName: "the Program",
  name: "Professional Digital Marketing Course with AI",
  metaTitle: "Professional Digital Marketing Program with AI · EduVert",
  metaDescription:
    "Learn digital marketing with AI in four months. Explore seven modules, live campaigns, a capstone, certification, and placement support in Navi Mumbai or live online.",
  title: "Become a Job-Ready Digital Marketer in 4 Months",
  outcome: "Learn by doing. Run live campaigns, work on real projects and master industry-relevant digital marketing tools.",
  facts: ["4 months", "120+ hours", "Batches of 5–8 students", "Navi Mumbai · Classroom & Live Online"],
  fee: programFees.flagship,
  practice: {
    heading: "What you’ll build",
    intro: "Go from a guided assignment to a live campaign and a capstone you can explain in an interview.",
    steps: programSteps.map((step) => ({ title: step.title, detail: step.detail })),
    ordered: true,
    example: {
      label: "Illustrative capstone example",
      title: "Plan a campaign for a local business",
      tasks: ["Define the audience and campaign goal.", "Draft ads and choose where they’ll run.", "Decide how to track leads and what to test."],
    },
  },
  curriculum: {
    intro: "Work through seven modules spanning search, paid media, social, email, analytics, and mobile marketing. Apply them together in your capstone.",
    kind: "modules",
    items: curriculumModules.map((module) => ({
      title: module.name,
      summary: module.outcome,
      detail: module.detail,
      topics: module.topics.split(" · "),
    })),
  },
  syllabusHref: "/downloads/eduvert-digital-marketing-syllabus.pdf",
  tools: {
    groups: flagshipToolGroups,
    intro: "Tools change; the approach doesn’t. You’ll practise on the platforms marketing teams use today, and learn the thinking that carries over to the next one.",
    footnote: "…and 50+ more tools covered in class.",
  },
  audience: flagshipAudience.map((item) => ({ title: item.name, detail: item.detail })),
  checklist: flagshipChecklist,
  career: {
    paths: careerPaths.map((path) => ({ role: path.role, detail: path.portfolio })),
    support: careerSteps.map((step) => ({ title: step.title, detail: step.detail })),
    note: "EduVert provides placement assistance. Employment is not guaranteed.",
  },
  faqs: flagshipQuestions.map(({ question, answer }) => ({ question, answer })),
  batches: { rows: programBatches, note: "Confirm current availability with EduVert." },
  formats: [
    { title: "Classroom in Navi Mumbai", detail: "Attend interactive, trainer-led sessions in person." },
    { title: "Live Online", detail: "Join scheduled classes remotely and get mentor support as you work through assignments." },
  ],
  included: [...flagshipHighlights, "Placement Assistance"],
  nextBatchNote: "Request admission to the next batch and our team will contact you about availability and enrolment.",
}

const focusedPractice: Record<Exclude<CourseSlug, "professional-digital-marketing">, CoursePageData["practice"]["steps"]> = {
  "seo-course-in-navi-mumbai": (getCourseBySlug("seo-course-in-navi-mumbai")?.practicalWork ?? []).map((title) => ({ title })),
  "sem-course": semPractice.map((step) => ({ title: titleCase(step.label), detail: step.detail })),
  "smm-course": smmPractice.map((step) => ({ title: titleCase(step.label), detail: step.detail })),
  "data-analytics-python": dataPractice.map((step) => ({ title: titleCase(step.label), detail: step.detail })),
}

/** The practice section's intro on each focused landing page (the SEO page has none). */
const practiceIntro: Record<Exclude<CourseSlug, "professional-digital-marketing">, string | undefined> = {
  "seo-course-in-navi-mumbai": undefined,
  "sem-course": "A clear progression from research to responsible campaign analysis.",
  "smm-course": "Practice the published work: content calendars, campaign creation, and audience targeting.",
  "data-analytics-python": "Practice the published work: Excel analysis, Python and Pandas, and an assignment or project.",
}

/** Focused courses: what each one's landing page shows, from course-data.ts and focused-course-content.ts. */
function focused(slug: Exclude<CourseSlug, "professional-digital-marketing">, options: { shortName: string; name: string; fee: ProgramFee; toolsAsSkills?: boolean; audience?: { title: string; detail?: string }[] }): CoursePageData {
  const course = getCourseBySlug(slug) as Course
  const content = focusedCourseContent[slug]
  const duration = course.duration ?? ""
  return {
    slug,
    path: `/${slug}`,
    enquirySlug: slug,
    enquiryLabel: course.title,
    shortName: options.shortName,
    name: options.name,
    metaTitle: `${course.title} · EduVert`,
    metaDescription: course.description,
    title: course.title,
    outcome: content.outcome,
    facts: [duration, "Seawoods, Navi Mumbai"],
    fee: options.fee,
    practice: {
      heading: "Put it into practice",
      intro: practiceIntro[slug],
      steps: focusedPractice[slug],
      ordered: slug === "sem-course",
      example: { label: "Illustrative practice example", title: content.example, tasks: content.tasks },
    },
    curriculum: {
      intro: "Explore the published syllabus by topic.",
      note: "These topics group the published syllabus. They are not an official module count.",
      kind: "topics",
      items: course.curriculum.map((group) => ({ title: group.title, topics: group.topics })),
    },
    tools: options.toolsAsSkills ? undefined : { items: course.tools },
    skills: options.toolsAsSkills ? course.highlights : undefined,
    audience: options.audience ?? course.audience.map((title) => ({ title })),
    checklist: [
      ...content.comparison,
      { question: "How much time should I set aside?", answer: `${duration}. Ask EduVert about the next batch and timetable.` },
      { question: "What is the total fee?", answer: `${options.fee.total} including 18% GST.` },
    ],
    faqs: course.faqs,
    included: course.enquiryPoints,
    nextBatchNote: `Speak with EduVert about the ${options.shortName} curriculum and upcoming batches.`,
  }
}

export const coursePages: Record<CourseSlug, CoursePageData> = {
  "professional-digital-marketing": flagship,
  "seo-course-in-navi-mumbai": focused("seo-course-in-navi-mumbai", { shortName: "SEO", name: "Advanced SEO Course", fee: programFees.seo }),
  "sem-course": focused("sem-course", {
    shortName: "SEM",
    name: "Search Engine Marketing",
    fee: programFees.sem,
    // The SEM landing page lists skills, not tools.
    toolsAsSkills: true,
    audience: [
      { title: "Beginners", detail: "Beginners interested in paid search" },
      { title: "Marketing professionals", detail: "Marketing professionals looking to improve SEM skills" },
    ],
  }),
  "smm-course": focused("smm-course", { shortName: "SMM", name: "Social Media Marketing", fee: programFees.smm }),
  "data-analytics-python": focused("data-analytics-python", { shortName: "Data Analytics", name: "Data Analytics", fee: programFees.data }),
}

function figure(label: string) {
  const stat = stats.find((item) => item.label === label)
  return stat?.value ?? ""
}

function unquote(quote: string) {
  return quote.replace(/^[“"]|[”"]$/g, "")
}

function titleCase(label: string) {
  return label.charAt(0) + label.slice(1).toLowerCase()
}
