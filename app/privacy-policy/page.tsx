import type { Metadata } from "next"
import { privacyPolicy } from "@/components/legal/legal-documents"
import { LegalPage } from "@/components/legal/legal-page"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { vePage } from "@/ve/core/page"
import { docForPage, seoOverrides } from "@/ve/core/server"

const metadata: Metadata = {
  title: "Privacy Policy · EduVert",
  description: privacyPolicy.summary,
}

function PrivacyPolicyRoute() {
  return (
    <>
      <SiteHeader />
      <main>
        <LegalPage document={privacyPolicy} />
      </main>
      <SiteFooter />
    </>
  )
}


/** Search and sharing fields staff set in the editor, over the coded ones. */
export async function generateMetadata({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const { doc } = await docForPage("/privacy-policy", await searchParams)
  return { ...metadata, ...seoOverrides(doc) }
}

// Visitors get the published edits (one KV read); signed-in staff in the editor get the draft.
export default vePage({ path: "/privacy-policy" }, PrivacyPolicyRoute)
