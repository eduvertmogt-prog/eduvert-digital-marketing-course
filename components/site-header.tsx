import { SiteHeaderContent } from "@/components/site-header-content"
import { VeShared } from "@/ve/core/shared"

/** The site header, edited once for every page in the editor's "Header and footer" document. */
export function SiteHeader() {
  return (
    <VeShared>
      <SiteHeaderContent />
    </VeShared>
  )
}
