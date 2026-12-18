/** Every lead button links here; the lead form pop-up (components/lead-form/site-lead-form.tsx) opens for it. */
export const demoHref = "#enquiry"
export const liveClassSectionId = "live-class-demo"
export const liveClassHref = `/#${liveClassSectionId}`
export const phoneHref = "tel:+919619678085"
export const whatsAppHref = "https://wa.me/919619678085"
export const syllabusHref = "/downloads/eduvert-digital-marketing-syllabus.pdf"

export const coursesHref = "/programs"

/**
 * The five course pages (one shared design: components/course-page). The one ad landing page,
 * /landing/programs/professional-digital-marketing, is never linked from the main site.
 */
export const flagshipProgramHref = "/programs/professional-digital-marketing"

export const seoCourseHref = "/seo-course-in-navi-mumbai"

export const semCourseHref = "/sem-course"

export const smmCourseHref = "/smm-course"

export const dataCourseHref = "/data-analytics-python"

export const contactHref = "/contact"

export const aboutHref = "/about"

export const batchesHref = "/batches"

export const placementsHref = "/placements"

export const testimonialsHref = "/testimonials"

export const blogHref = "/blog"

export const primaryNavigation: NavItem[] = [
  { href: coursesHref, label: "Programs" },
  { href: batchesHref, label: "Batches" },
  { href: placementsHref, label: "Placements" },
  { href: testimonialsHref, label: "Testimonials" },
  { href: aboutHref, label: "About" },
  { href: blogHref, label: "Blog" },
  { href: contactHref, label: "Contact" },
]

/** The courses under "Programs" in the header (components/programs-menu.tsx), with how long each one runs. */
export const programNavigation: (NavItem & { detail: string })[] = [
  { href: flagshipProgramHref, label: "Professional Digital Marketing Program with AI", detail: "Flagship program · 4 months" },
  { href: seoCourseHref, label: "Advanced SEO Course", detail: "Focused course · 4–5 weeks" },
  { href: semCourseHref, label: "SEM & Performance Marketing", detail: "Focused course · 4–5 weeks" },
  { href: smmCourseHref, label: "Social Media Marketing", detail: "Focused course · 4–5 weeks" },
  { href: dataCourseHref, label: "Data Analytics with Python & Excel", detail: "Focused course · 30 hours" },
]

interface NavItem {
  href: string
  label: string
}
