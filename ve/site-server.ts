import { getArticle } from "@/components/blog/articles"

/**
 * Server-only facts the editor core needs about this site's own code (imported by ve/core/server.ts only, so the
 * article data never reaches the editor's browser bundle).
 */

/**
 * Whether the site's code has an article at /blog/<slug>. A post imported from one falls back to it whenever nothing
 * from the editor is published, so the editor can tell staff exactly what visitors get at that address.
 */
export const codedPost = (slug: string) => Boolean(getArticle(slug))
