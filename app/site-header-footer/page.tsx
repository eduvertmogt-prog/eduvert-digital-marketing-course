import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { vePage } from "@/ve/core/page"
import { getVeDoc, getVeEditing } from "@/ve/core/runtime-server"
import { VeShared } from "@/ve/core/shared"
import { SHARED } from "@/ve/site"

export const metadata: Metadata = { title: "Header and footer · EduVert editor", robots: { index: false, follow: false } }

/**
 * Where staff edit the header and footer every page shows (the editor's "Header and footer" document). Only signed-in
 * staff in the editor, review or checks get this page; visitors get "page not found".
 */
function HeaderFooterPreview() {
  if (!getVeEditing()) notFound()
  return (
    <VeShared doc={getVeDoc()} editing>
      <SiteHeader />
      <main className="mx-auto flex min-h-[40vh] max-w-[720px] flex-col justify-center gap-3 px-6 py-16 text-center">
        <p className="eduvert-support font-eduvert-700 text-eduvert-action-primary">HEADER AND FOOTER</p>
        <p className="eduvert-body text-eduvert-text-secondary">Changes here appear on every page once published. Page content is edited on each page.</p>
      </main>
      <SiteFooter />
    </VeShared>
  )
}

export default vePage({ path: SHARED.path, template: "site" }, HeaderFooterPreview)
