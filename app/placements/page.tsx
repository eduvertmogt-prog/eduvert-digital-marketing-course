import type { Metadata } from "next"
import { PlacementsPage } from "@/components/placements/placements-page"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { vePage } from "@/ve/core/page"
import { docForPage, seoOverrides } from "@/ve/core/server"

const metadata: Metadata = {
  title: "Placements · EduVert",
  description: "Career preparation and referral support in the EduVert Professional Digital Marketing Program. Placement assistance does not guarantee employment.",
}

function PlacementsRoute() {
  return (
    <>
      <SiteHeader />
      <main>
        <PlacementsPage />
      </main>
      <SiteFooter />
    </>
  )
}


/** Search and sharing fields staff set in the editor, over the coded ones. */
export async function generateMetadata({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const { doc } = await docForPage("/placements", await searchParams)
  return { ...metadata, ...seoOverrides(doc) }
}

// Visitors get the published edits (one KV read); signed-in staff in the editor get the draft.
export default vePage({ path: "/placements" }, PlacementsRoute)
