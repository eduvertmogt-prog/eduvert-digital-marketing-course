import type { Metadata } from "next"
import { BatchesPage } from "@/components/batches/batches-page"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { vePage } from "@/ve/core/page"
import { docForPage, seoOverrides } from "@/ve/core/server"

const metadata: Metadata = {
  title: "Batches · EduVert",
  description: "Published weekday and weekend timings for the EduVert Professional Digital Marketing Program with AI. Confirm current availability with the team.",
}

function BatchesRoute() {
  return (
    <>
      <SiteHeader />
      <main>
        <BatchesPage />
      </main>
      <SiteFooter />
    </>
  )
}


/** Search and sharing fields staff set in the editor, over the coded ones. */
export async function generateMetadata({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const { doc } = await docForPage("/batches", await searchParams)
  return { ...metadata, ...seoOverrides(doc) }
}

// Visitors get the published edits (one KV read); signed-in staff in the editor get the draft.
export default vePage({ path: "/batches" }, BatchesRoute)
