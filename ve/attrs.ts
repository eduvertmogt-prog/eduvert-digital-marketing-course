import type { Kind, PageDoc } from "./schema"

/**
 * How a coded component exposes one of its elements to the visual editor. Same file in both sites; safe in server and
 * client components. The attributes are tiny and inert for visitors; the published CSS targets them.
 *
 *   <h1 {...ve("seo.hero.title", "text", "Course title")}>{veText(doc, "seo.hero.title", course.title)}</h1>
 *
 * Options:
 * - lock: "content" keeps the words or number fixed (for example a fee that comes from the fee table) while still
 *   allowing style, position and size changes;
 * - note: a short explanation the editor shows staff for that element.
 */
export function ve(id: string, kind: Kind, label: string, options: { lock?: "content"; note?: string } = {}) {
  const attrs: Record<string, string> = { "data-ve": id, "data-ve-kind": kind, "data-ve-label": label }
  if (options.lock) attrs["data-ve-lock"] = options.lock
  if (options.note) attrs["data-ve-note"] = options.note
  return attrs
}

export const veText = (doc: PageDoc | null | undefined, id: string, fallback: string) => doc?.elements[id]?.text ?? fallback

export function veImage(doc: PageDoc | null | undefined, id: string, fallback: { src: string; alt: string }) {
  const element = doc?.elements[id]
  return { src: element?.src ?? fallback.src, alt: element?.alt ?? fallback.alt }
}

export function veCounter(doc: PageDoc | null | undefined, id: string, fallback: { count: number; suffix: string }) {
  const element = doc?.elements[id]
  return { count: element?.count ?? fallback.count, suffix: element?.suffix ?? fallback.suffix }
}
