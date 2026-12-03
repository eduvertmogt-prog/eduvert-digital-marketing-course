import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { CourseDetailPage } from "@/components/courses/course-detail-page"
import { getCourseBySlug } from "@/components/courses/course-data"
import { docForPage } from "@/ve/server"
import { VeStyles } from "@/ve/styles"

const PATH = "/seo-course-in-navi-mumbai"
const course = getCourseBySlug("seo-course-in-navi-mumbai")

export const metadata: Metadata = {
  title: course ? `${course.title} · EduVert` : "EduVert",
  description: course?.description,
}

export default async function SeoCoursePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (!course) notFound()
  // Visitors get the published edits (one KV read); signed-in staff opening ?ve=edit get the saved draft.
  const { doc, editing } = await docForPage(PATH, await searchParams)
  return (
    <>
      <VeStyles doc={doc} editing={editing} />
      <CourseDetailPage course={course} doc={doc} />
    </>
  )
}
