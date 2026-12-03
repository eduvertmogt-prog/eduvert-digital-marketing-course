import type { CssRules } from "./core/css"
import type { DocRules, ListRule, SiteRules } from "./core/schema"
import { SECTION_ORDER, SECTION_TYPES } from "./library"

/**
 * Digital Marketing site settings and editing rules. The editor core (ve/core) is shared by both sites; this file is
 * what makes it this site's editor: its fonts, colours and breakpoint (so the two visual styles never mix), which
 * pages can be edited, and the rules for each (locked values, list sizes, text limits). The server enforces these.
 */
export const SITE = {
  key: "dm",
  name: "EduVert Digital Marketing",
  /** The site's layout switches to desktop at 1100px (Tailwind `min-[1100px]`), so everything narrower is "mobile". */
  mobileMax: 1099,
  /** Widths the publishing checks and the review use. Tablet uses the mobile layout settings on this site. */
  checkWidths: { desktop: 1280, tablet: 820, mobile: 390 },
  /** Fonts the site already loads (no new downloads, no font service). */
  fonts: {
    site: 'var(--font-dm-sans, "DM Sans"), sans-serif',
    serif: 'Georgia, "Times New Roman", serif',
    system: "system-ui, -apple-system, Segoe UI, Arial, sans-serif",
  } as Record<string, string>,
  fontLabels: { site: "DM Sans (site font)", serif: "Georgia (serif)", system: "System sans" } as Record<string, string>,
  /** The site's design-system colours (app/globals.css). Staff can still pick any colour. */
  palette: [
    { name: "Text", value: "#24252b" },
    { name: "Text secondary", value: "#53535a" },
    { name: "Action blue", value: "#1769c2" },
    { name: "Action hover", value: "#0f4c93" },
    { name: "Brand blue", value: "#57b7e2" },
    { name: "Brand yellow", value: "#f6cd65" },
    { name: "Link", value: "#126f96" },
    { name: "Warm canvas", value: "#fffbf7" },
    { name: "White", value: "#ffffff" },
    { name: "Tint blue", value: "#eaf5fe" },
    { name: "Tint yellow", value: "#fff5db" },
    { name: "Border", value: "#ede7e3" },
  ],
}

export const CSS_RULES: CssRules = { fonts: SITE.fonts, mobileMax: SITE.mobileMax }

/* ---------- list rules (shared with the components that render the lists) ---------- */

export const LISTS = {
  practical: { min: 1, max: 6, fields: { text: { max: 120, required: true } }, why: "The practice column fits up to 6 items." },
  faqs: { min: 1, max: 12, fields: { question: { max: 120, required: true }, answer: { max: 600, required: true } } },
  curriculum: { min: 1, max: 10, fields: { title: { max: 60, required: true } } },
  topics: { min: 1, max: 12, fields: { text: { max: 60, required: true } } },
  tools: { min: 2, max: 10, fields: { name: { max: 40, required: true }, detail: { max: 40, required: true } }, why: "The tool grid fits 2 to 10 cards." },
  audience: { min: 1, max: 6, fields: { text: { max: 90, required: true } } },
} satisfies Record<string, ListRule>

const FEE_LOCK = { lock: "content" as const, why: "The fee comes from the fee table the CRM also uses, so it can't be typed here." }

/* ---------- which documents can be edited ---------- */

export interface DocEntry {
  kind: "fixed" | "template"
  title: string
  path: string | null
  group?: string
  rules?: DocRules
  template?: string
  usedBy?: string[]
}

const docs: Record<string, DocEntry> = {
  "page:/seo-course-in-navi-mumbai": {
    kind: "fixed",
    title: "SEO course",
    path: "/seo-course-in-navi-mumbai",
    group: "Course pages",
    rules: {
      elements: { "seo.hero.price": FEE_LOCK },
      lists: {
        "seo.practical": LISTS.practical,
        "seo.faqs": LISTS.faqs,
        "seo.curriculum": LISTS.curriculum,
        "seo.curriculum.*.topics": LISTS.topics,
        "seo.tools": LISTS.tools,
        "seo.audience": LISTS.audience,
      },
    },
  },
}

export const SITE_RULES = {
  site: {
    fonts: SITE.fonts,
    sectionTypes: Object.fromEntries(Object.entries(SECTION_TYPES).map(([type, def]) => [type, { lists: def.lists, elements: def.elements }])),
  } satisfies SiteRules,
  docs,
  /** Pages staff build from the section library live under this address. */
  composedPrefix: "/p",
  composedRules: { sections: { allowed: SECTION_ORDER, max: 30 } } satisfies DocRules,
  postRules: {} satisfies DocRules,
  /** Addresses staff can never take for a new page. */
  reservedPaths: ["/edit", "/media", "/api", "/admin", "/_next"],
}

/** The section library (labels, descriptions, where each design comes from) for the editor. */
export const LIBRARY = SECTION_TYPES

export const isEditablePath = (path: string) => Boolean(docs[`page:${path}`])
