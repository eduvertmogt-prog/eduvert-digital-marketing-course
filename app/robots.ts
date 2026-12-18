import type { MetadataRoute } from "next"
import { CANONICAL_HOST } from "@/lib/legacy-redirects"

/**
 * /robots.txt. Everything is open to crawlers except the editor, the APIs and the editor's header-and-footer page.
 * Cloudflare adds its own "content signals" comments above these rules on the live site.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/edit", "/api/", "/site-header-footer"] }],
    sitemap: `https://${CANONICAL_HOST}/sitemap.xml`,
    host: CANONICAL_HOST,
  }
}
