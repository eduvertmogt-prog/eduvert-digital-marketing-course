import type { Metadata } from "next"
import { termsPage } from "@/components/legal/legal-documents"
import { LegalPage } from "@/components/legal/legal-page"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { vePage } from "@/ve/core/page"
import { docForPage, seoOverrides } from "@/ve/core/server"

const metadata: Metadata = {
  title: "Terms and Conditions · EduVert",
  description: termsPage.summary,
}

function TermsRoute() {
  return (
    <>
      <SiteHeader />
      <main>
        <LegalPage document={termsPage} />
      </main>
      <SiteFooter />
    </>
  )
}


/** Search and sharing fields staff set in the editor, over the coded ones. */
export async function generateMetadata({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const { doc } = await docForPage("/terms-and-conditions", await searchParams)
  return { ...metadata, ...seoOverrides(doc) }
}

// Visitors get the published edits (one KV read); signed-in staff in the editor get the draft.
export default vePage({ path: "/terms-and-conditions" }, TermsRoute)
