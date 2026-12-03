import type { Metadata } from "next"
import { AboutPage } from "@/components/about/about-page"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { vePage } from "@/ve/core/page"
import { docForPage, seoOverrides } from "@/ve/core/server"

const metadata: Metadata = {
  title: "About · EduVert",
  description: "EduVert is a digital marketing training institute in Navi Mumbai. Courses combine hands-on assignments with digital marketing and data analytics skills.",
}

function AboutRoute() {
  return (
    <>
      <SiteHeader />
      <main>
        <AboutPage />
      </main>
      <SiteFooter />
    </>
  )
}


/** Search and sharing fields staff set in the editor, over the coded ones. */
export async function generateMetadata({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const { doc } = await docForPage("/about", await searchParams)
  return { ...metadata, ...seoOverrides(doc) }
}

// Visitors get the published edits (one KV read); signed-in staff in the editor get the draft.
export default vePage({ path: "/about" }, AboutRoute)
