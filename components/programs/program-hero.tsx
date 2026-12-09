import { CourseHero } from "@/components/course-hero"
import { flagshipBooking } from "@/components/programs/flagship-booking"

/** Copy supplied by the client (Hero Banner Content, Dec 2026). */
export const highlights = [
  "120+ Hours of Practical Training",
  "Live Campaigns & Real Projects",
  "AI-Integrated Curriculum",
  "Small Batches of 5–8 Students",
  "Classroom & Live Online Learning",
]

export function ProgramHero() {
  return (
    <CourseHero
      headingId="program-hero-heading"
      eyebrow="Professional Digital Marketing Course with AI"
      title="Become a Job-Ready Digital Marketer in 4 Months"
      subtitle="Learn by doing. Run live campaigns, work on real projects and master industry-relevant digital marketing tools."
      highlights={highlights}
      location="Navi Mumbai · Classroom & Live Online"
      courseSlug={flagshipBooking.courseSlug}
      courseLabel={flagshipBooking.courseLabel}
      showIntake
      showSyllabus
      backLink={false}
      backgroundImage="/images/landing-page-hero.jpeg"
    />
  )
}
