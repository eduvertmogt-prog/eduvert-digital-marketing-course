import { SiteHeaderContent } from "@/components/site-header-content"
import { VeShared } from "@/ve/core/shared"

/**
 * The site header, edited once for every page in the editor's "Header and footer" document.
 * `landing`: for lead-generation pages (logo, phone and the demo button only; see SiteHeaderContent).
 */
export function SiteHeader({ landing = false }: { landing?: boolean }) {
  return (
    <VeShared>
      <SiteHeaderContent landing={landing} />
    </VeShared>
  )
}
