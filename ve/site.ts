import type { CssRules } from "./css"

/**
 * Digital Marketing site settings for the visual editor. This is the only editor file that differs between the sites:
 * each site keeps its own fonts, colours and layout breakpoint, so the two visual styles never mix.
 */
export const SITE = {
  key: "dm",
  name: "EduVert Digital Marketing",
  /** The site's layout switches to desktop at 1100px (Tailwind `min-[1100px]`), so everything narrower is "mobile". */
  mobileMax: 1099,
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
  /** Pages that have been prepared for the editor. Other pages are still coded only. */
  pages: [{ path: "/seo-course-in-navi-mumbai", label: "SEO course page" }],
} as const

export const CSS_RULES: CssRules = { fonts: SITE.fonts, mobileMax: SITE.mobileMax }

export const isEditablePath = (path: string) => SITE.pages.some((page) => page.path === path)
