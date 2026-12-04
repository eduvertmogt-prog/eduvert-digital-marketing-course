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
  // SEM, SMM and Data Analytics course pages
  steps: { min: 1, max: 6, fields: { label: { max: 30, required: true }, detail: { max: 160, required: true } }, why: "The practical column fits up to 6 steps." },
  skills: { min: 1, max: 10, fields: { text: { max: 60, required: true } }, why: "The skills grid fits up to 10 cards." },
  audienceCards: { min: 1, max: 4, fields: { label: { max: 30, required: true }, text: { max: 90, required: true } }, why: "The two-column layout fits up to 4 groups." },
  enquiry: { min: 1, max: 8, fields: { text: { max: 140, required: true } } },
} satisfies Record<string, ListRule>

const FEE_LOCK = { lock: "all" as const, why: "The fee comes from the fee table the CRM also uses, so it can't be typed, restyled or hidden here." }

/**
 * The header, footer and mobile menu are one site-wide document ("Header and footer"): every page shows it. On any
 * other page they are locked and say where to edit them. Their files are marked shared in vite.config.ts.
 */
const SHARED_FILES = ["site-header-content", "site-footer", "mobile-menu", "site-contact-actions"]
export const SHARED = { key: "template:site", path: "/site-header-footer" }
const SHARED_LOCK = { lock: "all" as const, why: "Part of the header and footer every page shares: edit it once in \"Header and footer (every page)\"." }
const sharedLocks = Object.fromEntries(SHARED_FILES.map((file) => [`${file}.*`, SHARED_LOCK]))

/* ---------- which documents can be edited ---------- */

export interface DocEntry {
  kind: "fixed" | "template"
  title: string
  path: string | null
  group?: string
  rules?: DocRules
  template?: string
  usedBy?: string[]
  /** The site-wide header and footer document. */
  sitewide?: boolean
}

/**
 * The four course pages render one coded design (components/courses/course-detail-page.tsx). Its element ids start
 * with "seo." because the SEO course page was prepared first; they are the same on every course page.
 */
const COURSE_RULES: DocRules = {
  elements: { "seo.hero.price": FEE_LOCK },
  lists: {
    "seo.practical": LISTS.practical,
    "seo.faqs": LISTS.faqs,
    "seo.curriculum": LISTS.curriculum,
    "seo.curriculum.*.topics": LISTS.topics,
    "seo.tools": LISTS.tools,
    "seo.audience": LISTS.audience,
  },
}
/** SEM, SMM and Data Analytics: each has its own design and its own lists (ids start with the page's prefix). */
const focusedRules = (p: string, extra: DocRules["lists"] = {}): DocRules => ({
  elements: { "seo.hero.price": FEE_LOCK },
  lists: {
    [`${p}.practical`]: LISTS.steps,
    [`${p}.curriculum`]: LISTS.curriculum,
    [`${p}.curriculum.*.topics`]: LISTS.topics,
    [`${p}.skills`]: LISTS.skills,
    [`${p}.faqs`]: LISTS.faqs,
    ...extra,
  },
})
const COURSES = [
  { path: "/seo-course-in-navi-mumbai", title: "SEO course", rules: COURSE_RULES },
  { path: "/sem-course", title: "SEM course", rules: focusedRules("sem", { "sem.audience": LISTS.audienceCards }) },
  { path: "/smm-course", title: "Social media marketing course", rules: focusedRules("smm", { "smm.tools": LISTS.tools, "smm.audience": LISTS.audience, "smm.enquiry": LISTS.enquiry }) },
  { path: "/data-analytics-python", title: "Data analytics with Python course", rules: focusedRules("da", { "da.tools": LISTS.tools, "da.audience": LISTS.audience, "da.enquiry": LISTS.enquiry }) },
]
/** Coded pages prepared for the editor (every element is prepared by the build plugin; see vite.config.ts). */
const PAGES: { path: string; title: string; group: string }[] = [
  { path: "/", title: "Home page", group: "Main pages" },
  { path: "/programs", title: "Programs", group: "Main pages" },
  { path: "/programs/professional-digital-marketing", title: "Professional Digital Marketing program", group: "Main pages" },
  { path: "/about", title: "About", group: "Main pages" },
  { path: "/contact", title: "Contact", group: "Main pages" },
  { path: "/batches", title: "Batches", group: "Main pages" },
  { path: "/placements", title: "Placements", group: "Main pages" },
  { path: "/testimonials", title: "Testimonials", group: "Main pages" },
  { path: "/blog", title: "Blog (list of articles)", group: "Main pages" },
  { path: "/privacy-policy", title: "Privacy policy", group: "Policies" },
  { path: "/terms-and-conditions", title: "Terms and conditions", group: "Policies" },
  { path: "/cancellation-policy", title: "Cancellation policy", group: "Policies" },
  { path: "/return-refund-policy", title: "Return and refund policy", group: "Policies" },
]

const docs: Record<string, DocEntry> = {
  ...Object.fromEntries(PAGES.map((p) => [`page:${p.path}`, { kind: "fixed" as const, title: p.title, path: p.path, group: p.group }])),
  ...Object.fromEntries(COURSES.map((c) => [`page:${c.path}`, { kind: "fixed" as const, title: c.title, path: c.path, group: "Course pages", template: "course", rules: c.rules }])),
  "template:course": {
    kind: "template",
    title: "Course page design (shared by 4 courses)",
    path: COURSES[0].path,
    group: "Shared templates",
    usedBy: COURSES.map((c) => c.path),
    rules: { elements: { "*": { lock: "content", why: "This is the shared course design: change colours, sizes and spacing here for every course page. Words, lists and photos are edited on each course page." } } },
  },
  [SHARED.key]: {
    kind: "template",
    title: "Header and footer (every page)",
    path: SHARED.path,
    group: "Shared templates",
    usedBy: [SHARED.path],
    sitewide: true,
    rules: {
      elements: {
        "*": { lock: "all", why: "This page only previews the header and footer. Edit page content on its own page." },
        // Words, links' wording and colours change here; the header's layout and the menu's opening stay in code.
        "site-header-content.*": { lock: "geometry", why: "The header's layout and menu stay as designed: change its words and colours." },
        "mobile-menu.*": { lock: "geometry", why: "The mobile menu's layout and opening animation stay as designed: change its words and colours." },
        "site-footer.*": {},
        "site-contact-actions.*": {},
      },
    },
  },
}

export const SITE_RULES = {
  site: {
    fonts: SITE.fonts,
    sectionTypes: Object.fromEntries(Object.entries(SECTION_TYPES).map(([type, def]) => [type, { label: def.label, lists: def.lists, elements: def.elements, copy: def.copy }])),
    sharedLocks,
  } satisfies SiteRules,
  /** The site-wide document the header and footer read (ve/core/shared.tsx). */
  shared: SHARED,
  docs,
  /** Pages staff build from the section library live under this address. */
  composedPrefix: "/p",
  composedRules: { sections: { allowed: SECTION_ORDER, max: 30 } } satisfies DocRules,
  /** Blog posts made or imported in the editor live under this address (rules: ve/core/post.ts). */
  postPrefix: "/blog",
  /** Addresses staff can never take for a new page. */
  reservedPaths: ["/edit", "/media", "/api", "/admin", "/_next"],
}

/** The section library (labels, descriptions, where each design comes from) for the editor. */
export const LIBRARY = SECTION_TYPES

export const isEditablePath = (path: string) => Boolean(docs[`page:${path}`])
