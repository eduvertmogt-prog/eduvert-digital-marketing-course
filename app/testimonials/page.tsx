import type { Metadata } from "next"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { TestimonialsPage } from "@/components/testimonials/testimonials-page"
import { vePage } from "@/ve/core/page"
import { docForPage, seoOverrides } from "@/ve/core/server"

const metadata: Metadata = {
  title: "Testimonials · EduVert",
  description: "Selected excerpts from student reviews displayed on EduVert’s existing website.",
}

function TestimonialsRoute() {
  return (
    <>
      <SiteHeader />
      <main>
        <TestimonialsPage />
      </main>
      <SiteFooter />
    </>
  )
}


/** Search and sharing fields staff set in the editor, over the coded ones. */
export async function generateMetadata({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const { doc } = await docForPage("/testimonials", await searchParams)
  return { ...metadata, ...seoOverrides(doc) }
}

// Visitors get the published edits (one KV read); signed-in staff in the editor get the draft.
export default vePage({ path: "/testimonials" }, TestimonialsRoute)
