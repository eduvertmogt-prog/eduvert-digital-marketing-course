import type { ToolIconKey } from "@/components/tools/tool-icon-paths"

/**
 * How each tool is drawn on a logo card.
 *
 * Plain words: most tools show their logo: either an open-licence icon drawn
 * in the brand colour, or the brand's own app icon saved in
 * public/images/tools (taken from each brand's website). A tool with neither
 * gets a lettered badge in its colour, so every card looks equally finished.
 */
export interface ToolMark {
  icon?: ToolIconKey
  /** Brand app icon in public/images/tools. */
  image?: string
  /** Letters for the badge when there is no icon. */
  monogram?: string
  /** Brand colour: icon fill, or badge background. */
  color: string
  /** Badge text colour for light brand colours. */
  ink?: string
}

const marks: Record<string, ToolMark> = {
  // AI
  ChatGPT: { image: "chatgpt.png", color: "#10A37F" },
  OpenAI: { image: "openai.png", color: "#000000" },
  Gemini: { icon: "googlegemini", color: "#8E75B2" },
  "Nano Banana": { image: "nano-banana.svg", color: "#FBBC04" },
  Perplexity: { icon: "perplexity", color: "#1FB8CD" },
  Grok: { image: "grok.png", color: "#000000" },
  // Advertising
  "Google Ads": { icon: "googleads", color: "#4285F4" },
  "Performance Max": { icon: "googleads", color: "#34A853" },
  "YouTube Ads": { icon: "youtube", color: "#FF0000" },
  YouTube: { icon: "youtube", color: "#FF0000" },
  "Google Shopping": { image: "google-shopping.png", color: "#4285F4" },
  "Display & Video 360": { icon: "googledisplayandvideo360", color: "#34A853" },
  "Meta Ads": { icon: "meta", color: "#0467DF" },
  Facebook: { icon: "facebook", color: "#0866FF" },
  Instagram: { icon: "instagram", color: "#FF0069" },
  "LinkedIn Ads": { image: "linkedin.svg", color: "#0A66C2" },
  LinkedIn: { image: "linkedin.svg", color: "#0A66C2" },
  "Microsoft Ads": { image: "microsoft-ads.png", color: "#00A4EF" },
  // Analytics
  "Google Analytics 4": { icon: "googleanalytics", color: "#E37400" },
  "Google Tag Manager": { icon: "googletagmanager", color: "#246FDB" },
  "Microsoft Clarity": { image: "microsoft-clarity.png", color: "#0078D4" },
  Hotjar: { icon: "hotjar", color: "#FF3C00" },
  "Google Search Console": { icon: "googlesearchconsole", color: "#458CF5" },
  // SEO
  Semrush: { icon: "semrush", color: "#FF642D" },
  SEMrush: { icon: "semrush", color: "#FF642D" },
  Ahrefs: { image: "ahrefs.png", color: "#FF8800" },
  Ubersuggest: { image: "ubersuggest.png", color: "#F26A2E" },
  SpyFu: { image: "spyfu.png", color: "#E0412D" },
  // GTmetrix publishes only a 16px icon, too small to use: lettered badge.
  GTmetrix: { monogram: "GT", color: "#2A94FB" },
  "Google Trends": { image: "google-trends.png", color: "#4285F4" },
  "Google Keyword Planner": { icon: "googleads", color: "#4285F4" },
  // Content & social
  Canva: { image: "canva.png", color: "#00C4CC" },
  Freepik: { icon: "freepik", color: "#1273EB" },
  Buffer: { icon: "buffer", color: "#231F20" },
  Rytr: { image: "rytr.svg", color: "#FF3500" },
  // Email & e-commerce
  Mailchimp: { icon: "mailchimp", color: "#241C15" },
  Shopify: { icon: "shopify", color: "#7AB55C" },
  "WhatsApp Business": { icon: "whatsapp", color: "#25D366" },
  // Data
  "Microsoft Excel": { image: "microsoft-excel.png", color: "#217346" },
  Python: { icon: "python", color: "#3776AB" },
  Jupyter: { icon: "jupyter", color: "#F37626" },
  NumPy: { icon: "numpy", color: "#013243" },
  Pandas: { icon: "pandas", color: "#150458" },
}

/** Unknown tools still get a neat badge from their initials. */
export function toolMark(name: string): ToolMark {
  return (
    marks[name] ?? {
      monogram: name.split(/\s+/).map(word => word[0]).join("").slice(0, 2).toUpperCase(),
      color: "#53535A",
    }
  )
}

export interface ToolGroup {
  label: string
  tools: string[]
}

/** Professional Digital Marketing Program: tools confirmed for the "Tools & Platforms You'll Learn" section. */
export const flagshipToolGroups: ToolGroup[] = [
  { label: "AI tools", tools: ["ChatGPT", "OpenAI", "Gemini", "Nano Banana", "Perplexity", "Grok"] },
  {
    label: "Advertising",
    tools: ["Google Ads", "Performance Max", "YouTube Ads", "Google Shopping", "Display & Video 360", "Meta Ads", "LinkedIn Ads", "Microsoft Ads"],
  },
  { label: "Analytics", tools: ["Google Analytics 4", "Google Tag Manager", "Microsoft Clarity", "Hotjar", "Google Search Console"] },
  { label: "SEO", tools: ["Semrush", "Ahrefs", "Ubersuggest", "SpyFu", "GTmetrix", "Google Trends"] },
  { label: "Content & social", tools: ["Canva", "Freepik", "Buffer", "Rytr"] },
  { label: "Email & e-commerce", tools: ["Mailchimp", "Shopify", "WhatsApp Business"] },
]
