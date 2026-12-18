import type { Metadata } from "next"
import { ContactPage } from "@/components/contact/contact-page"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { vePage } from "@/ve/core/page"
import { docForPage, seoOverrides } from "@/ve/core/server"

const metadata: Metadata = {
  title: "Contact · EduVert",
  description: "Ask EduVert about courses, available batches, or starting your learning journey in Seawoods, Navi Mumbai.",
}

function ContactRoute() {
  return (
    <>
      <SiteHeader />
      <main>
        <ContactPage />
      </main>
      <SiteFooter />
    </>
  )
}


/** Search and sharing fields staff set in the editor, over the coded ones. */
export async function generateMetadata({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const { doc } = await docForPage("/contact", await searchParams)
  return { ...metadata, ...seoOverrides(doc) }
}

// Visitors get the published edits (one KV read); signed-in staff in the editor get the draft.
export default vePage({ path: "/contact" }, ContactRoute)
