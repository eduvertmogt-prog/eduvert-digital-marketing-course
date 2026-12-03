import { buildCss } from "./css"
import type { PageDoc } from "./schema"
import { CSS_RULES } from "./site"

/**
 * The page's published (or, for signed-in staff in edit mode, draft) styles. Rendered once per editable page.
 * In edit mode the element is always present so the editor can replace its contents live.
 */
export function VeStyles({ doc, editing = false }: { doc: PageDoc | null; editing?: boolean }) {
  const css = buildCss(doc, CSS_RULES)
  if (!css && !editing) return null
  // Safe to inline: every value in `css` comes from validated, allow-listed document fields.
  return <style id="ve-styles" data-ve-editing={editing ? "true" : undefined} dangerouslySetInnerHTML={{ __html: css }} />
}
