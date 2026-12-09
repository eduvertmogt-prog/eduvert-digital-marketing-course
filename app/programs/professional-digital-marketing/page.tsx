import type { Metadata } from "next"
import { CoursePage } from "@/components/course-page/course-page"
import { coursePages } from "@/components/course-page/course-page-data"
import { vePage } from "@/ve/core/page"
import { docForPage, seoMetadata } from "@/ve/core/server"

const course = coursePages["professional-digital-marketing"]

/** Search and sharing fields staff set in the editor, over the course's own. */
export async function generateMetadata({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const { doc } = await docForPage(course.path, await searchParams)
  return seoMetadata(doc, { title: course.metaTitle, description: course.metaDescription })
}

function ProfessionalDigitalMarketingPage() {
  return <CoursePage slug="professional-digital-marketing" />
}

// The shared course design (components/course-page). This program's ad landing page is
// /landing/programs/professional-digital-marketing.
export default vePage({ path: course.path }, ProfessionalDigitalMarketingPage)
