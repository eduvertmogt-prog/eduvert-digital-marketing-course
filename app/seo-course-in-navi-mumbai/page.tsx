import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { CourseDetailPage } from "@/components/courses/course-detail-page"
import { getCourseBySlug } from "@/components/courses/course-data"
import { vePage } from "@/ve/core/page"
import { getVeDoc } from "@/ve/core/runtime-server"
import { docForPage, seoMetadata } from "@/ve/core/server"

const PATH = "/seo-course-in-navi-mumbai"
const course = getCourseBySlug("seo-course-in-navi-mumbai")

export async function generateMetadata({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const { doc } = await docForPage(PATH, await searchParams)
  return seoMetadata(doc, { title: course ? `${course.title} · EduVert` : "EduVert", description: course?.description })
}

function SeoCoursePage() {
  if (!course) notFound()
  return <CourseDetailPage course={course} doc={getVeDoc()} />
}

// Visitors get the published edits (one KV read); signed-in staff in the editor get the saved draft.
export default vePage({ path: PATH, template: "course" }, SeoCoursePage)
