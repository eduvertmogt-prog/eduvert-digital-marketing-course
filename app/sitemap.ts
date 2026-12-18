import type { MetadataRoute } from "next"
import { getArticleSitemapEntries } from "@/components/blog/articles"
import {
  aboutHref,
  batchesHref,
  blogHref,
  contactHref,
  coursesHref,
  dataCourseHref,
  flagshipProgramHref,
  placementsHref,
  semCourseHref,
  seoCourseHref,
  smmCourseHref,
  testimonialsHref,
} from "@/components/site-nav"
import { CANONICAL_HOST } from "@/lib/legacy-redirects"

/**
 * /sitemap.xml: the pages search engines should index. Left out on purpose: the ad landing pages (/landing/...), the
 * editor, and pages or posts that exist only in the editor (/p/..., posts written there), which are not known here.
 */
const origin = `https://${CANONICAL_HOST}`

const pages: { path: string; priority: number; changeFrequency: "weekly" | "monthly" | "yearly" }[] = [
  { path: "/", priority: 1, changeFrequency: "weekly" },
  { path: coursesHref, priority: 0.9, changeFrequency: "monthly" },
  { path: flagshipProgramHref, priority: 0.9, changeFrequency: "monthly" },
  { path: seoCourseHref, priority: 0.8, changeFrequency: "monthly" },
  { path: semCourseHref, priority: 0.8, changeFrequency: "monthly" },
  { path: smmCourseHref, priority: 0.8, changeFrequency: "monthly" },
  { path: dataCourseHref, priority: 0.8, changeFrequency: "monthly" },
  { path: batchesHref, priority: 0.7, changeFrequency: "weekly" },
  { path: placementsHref, priority: 0.6, changeFrequency: "monthly" },
  { path: testimonialsHref, priority: 0.6, changeFrequency: "monthly" },
  { path: aboutHref, priority: 0.6, changeFrequency: "yearly" },
  { path: contactHref, priority: 0.6, changeFrequency: "yearly" },
  { path: blogHref, priority: 0.7, changeFrequency: "weekly" },
  { path: "/privacy-policy", priority: 0.2, changeFrequency: "yearly" },
  { path: "/terms-and-conditions", priority: 0.2, changeFrequency: "yearly" },
  { path: "/cancellation-policy", priority: 0.2, changeFrequency: "yearly" },
  { path: "/return-refund-policy", priority: 0.2, changeFrequency: "yearly" },
]

export default function sitemap(): MetadataRoute.Sitemap {
  const articles = getArticleSitemapEntries().map(({ slug, publishedOn }) => ({
    url: `${origin}${blogHref}/${slug}`,
    ...(/^\d{4}-\d{2}-\d{2}$/.test(publishedOn) ? { lastModified: publishedOn } : {}),
    changeFrequency: "yearly" as const,
    priority: 0.5,
  }))
  return [...pages.map(({ path, ...rest }) => ({ url: `${origin}${path === "/" ? "/" : path}`, ...rest })), ...articles]
}
