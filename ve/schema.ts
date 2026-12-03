/**
 * EduVert visual editor: the page document and its validation. Same file in both sites; no server or browser imports.
 *
 * A page document only stores what staff changed. Every editable element in the coded page carries a stable
 * `data-ve="<id>"` attribute; the document maps those ids to overrides:
 * - content: text, image (src + alt), or a counter's number and suffix;
 * - look: typography, colour, background, border, corners, padding, margin. Desktop values also apply on mobile unless
 *   mobile has its own value (like Elementor's responsive controls);
 * - geometry: move (x, y), size (width, height) and "hide". Desktop and mobile are separate, so moving something on the
 *   desktop layout can never push it off a phone screen.
 * Nothing in a document is trusted: every value is checked against an allow-list before it is stored or turned into CSS.
 */

export const DEVICES = ["desktop", "mobile"] as const
export type Device = (typeof DEVICES)[number]

export type Kind = "text" | "image" | "box" | "counter" | "button"

export interface LookStyle {
  fontFamily?: string
  fontSize?: number
  fontWeight?: number
  fontStyle?: "normal" | "italic"
  lineHeight?: number
  letterSpacing?: number
  textAlign?: "left" | "center" | "right"
  color?: string
  backgroundColor?: string
  backgroundImage?: string
  borderWidth?: number
  borderStyle?: "solid" | "dashed" | "dotted" | "none"
  borderColor?: string
  borderRadius?: number
  paddingTop?: number
  paddingRight?: number
  paddingBottom?: number
  paddingLeft?: number
  marginTop?: number
  marginRight?: number
  marginBottom?: number
  marginLeft?: number
  objectFit?: "cover" | "contain"
}

export interface Geometry {
  x?: number
  y?: number
  width?: number
  height?: number
  hidden?: boolean
  display?: "block" | "inline-block"
}

export interface ElementOverride {
  text?: string
  src?: string
  alt?: string
  count?: number
  suffix?: string
  look?: Partial<Record<Device, LookStyle>>
  geo?: Partial<Record<Device, Geometry>>
}

export interface PageDoc {
  v: 1
  elements: Record<string, ElementOverride>
}

export const emptyDoc = (): PageDoc => ({ v: 1, elements: {} })

/** What the validator needs to know about the site: the fonts it already loads. */
export interface SiteRules {
  fonts: Record<string, string>
}

const ID = /^[a-z0-9][a-z0-9._-]{0,80}$/
const COLOUR = /^(#[0-9a-f]{6}|transparent)$/i
/** An uploaded file (/media/…) or a file the site already ships in /public. */
const IMAGE_SRC = /^\/(media\/[a-z0-9][a-z0-9/._-]{0,160}|[a-z0-9][a-z0-9/._-]{0,160}\.(jpe?g|png|webp|avif|gif|svg))$/i
const SUFFIX = /^[A-Za-z+%]{0,4}$/

type Range = readonly [number, number]
const NUMBER_RANGES: Record<string, Range> = {
  fontSize: [8, 200],
  fontWeight: [100, 900],
  lineHeight: [0.8, 3],
  letterSpacing: [-5, 20],
  borderWidth: [0, 40],
  borderRadius: [0, 400],
  paddingTop: [0, 400],
  paddingRight: [0, 400],
  paddingBottom: [0, 400],
  paddingLeft: [0, 400],
  marginTop: [-400, 400],
  marginRight: [-400, 400],
  marginBottom: [-400, 400],
  marginLeft: [-400, 400],
  x: [-2000, 2000],
  y: [-2000, 2000],
  width: [1, 4000],
  height: [1, 4000],
}
const CHOICES: Record<string, readonly string[]> = {
  fontStyle: ["normal", "italic"],
  textAlign: ["left", "center", "right"],
  borderStyle: ["solid", "dashed", "dotted", "none"],
  objectFit: ["cover", "contain"],
  display: ["block", "inline-block"],
}
const LOOK_KEYS = [
  "fontFamily", "fontSize", "fontWeight", "fontStyle", "lineHeight", "letterSpacing", "textAlign", "color", "backgroundColor",
  "backgroundImage", "borderWidth", "borderStyle", "borderColor", "borderRadius", "paddingTop", "paddingRight", "paddingBottom",
  "paddingLeft", "marginTop", "marginRight", "marginBottom", "marginLeft", "objectFit",
] as const
const GEO_KEYS = ["x", "y", "width", "height", "hidden", "display"] as const

export class DocError extends Error {
  problems: string[]
  constructor(problems: string[]) {
    super(problems.slice(0, 5).join(" "))
    this.problems = problems
  }
}

function cleanText(value: unknown, max: number, where: string, problems: string[]): string | undefined {
  if (value === undefined) return undefined
  if (typeof value !== "string") return void problems.push(`${where}: text expected.`)
  // Plain text only: control characters other than line breaks are removed; React escapes the rest when rendering.
  const text = value.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, "")
  if (text.length > max) return void problems.push(`${where}: at most ${max} characters.`)
  return text
}

function cleanNumber(key: string, value: unknown, where: string, problems: string[]): number | undefined {
  const range = NUMBER_RANGES[key]
  if (typeof value !== "number" || !Number.isFinite(value)) return void problems.push(`${where}.${key}: number expected.`)
  if (value < range[0] || value > range[1]) return void problems.push(`${where}.${key}: between ${range[0]} and ${range[1]}.`)
  if (key === "fontWeight") return Math.round(value / 100) * 100
  return key === "lineHeight" ? Math.round(value * 100) / 100 : Math.round(value * 10) / 10
}

function cleanStyle<T extends object>(input: unknown, keys: readonly string[], where: string, site: SiteRules, problems: string[]): T | undefined {
  if (input === undefined || input === null) return undefined
  if (typeof input !== "object" || Array.isArray(input)) return void problems.push(`${where}: object expected.`)
  const out: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(input)) {
    if (value === undefined || value === null) continue
    if (!keys.includes(key)) {
      problems.push(`${where}.${key}: not an editable property.`)
      continue
    }
    if (key in NUMBER_RANGES) {
      const number = cleanNumber(key, value, where, problems)
      if (number !== undefined) out[key] = number
    } else if (key in CHOICES) {
      if (CHOICES[key].includes(String(value))) out[key] = value
      else problems.push(`${where}.${key}: one of ${CHOICES[key].join(", ")}.`)
    } else if (key === "color" || key === "backgroundColor" || key === "borderColor") {
      if (typeof value === "string" && COLOUR.test(value)) out[key] = value.toLowerCase()
      else problems.push(`${where}.${key}: a colour like #1769c2.`)
    } else if (key === "fontFamily") {
      if (typeof value === "string" && value in site.fonts) out[key] = value
      else problems.push(`${where}.fontFamily: not one of this site's fonts.`)
    } else if (key === "backgroundImage") {
      if (typeof value === "string" && IMAGE_SRC.test(value)) out[key] = value
      else problems.push(`${where}.backgroundImage: an uploaded image is expected.`)
    } else if (key === "hidden") {
      if (typeof value === "boolean") out[key] = value
      else problems.push(`${where}.hidden: true or false.`)
    }
  }
  return Object.keys(out).length ? (out as T) : undefined
}

/** Returns a clean copy of `input`, or throws DocError listing every problem. */
export function validateDoc(input: unknown, site: SiteRules): PageDoc {
  const problems: string[] = []
  if (!input || typeof input !== "object") throw new DocError(["The page document is missing."])
  const raw = input as { v?: unknown; elements?: unknown }
  if (raw.v !== 1) problems.push("Unknown document version.")
  if (!raw.elements || typeof raw.elements !== "object" || Array.isArray(raw.elements)) throw new DocError([...problems, "elements: object expected."])
  const entries = Object.entries(raw.elements as Record<string, unknown>)
  if (entries.length > 500) problems.push("At most 500 edited elements per page.")
  const elements: Record<string, ElementOverride> = {}
  for (const [id, value] of entries) {
    if (!ID.test(id)) {
      problems.push(`"${id.slice(0, 40)}": not an element id.`)
      continue
    }
    if (!value || typeof value !== "object") {
      problems.push(`${id}: object expected.`)
      continue
    }
    const item = value as Record<string, unknown>
    const out: ElementOverride = {}
    for (const key of Object.keys(item)) {
      if (!["text", "src", "alt", "count", "suffix", "look", "geo"].includes(key)) problems.push(`${id}.${key}: not editable.`)
    }
    const text = cleanText(item.text, 2000, `${id}.text`, problems)
    if (text !== undefined) out.text = text
    if (item.src !== undefined) {
      if (typeof item.src === "string" && IMAGE_SRC.test(item.src)) out.src = item.src
      else problems.push(`${id}.src: an uploaded image is expected.`)
    }
    const alt = cleanText(item.alt, 300, `${id}.alt`, problems)
    if (alt !== undefined) out.alt = alt
    if (item.count !== undefined) {
      if (typeof item.count === "number" && Number.isInteger(item.count) && item.count >= 0 && item.count <= 10_000_000) out.count = item.count
      else problems.push(`${id}.count: a whole number from 0 to 10,000,000.`)
    }
    if (item.suffix !== undefined) {
      if (typeof item.suffix === "string" && SUFFIX.test(item.suffix)) out.suffix = item.suffix
      else problems.push(`${id}.suffix: up to 4 letters, + or %.`)
    }
    for (const group of ["look", "geo"] as const) {
      const byDevice = item[group]
      if (byDevice === undefined || byDevice === null) continue
      if (typeof byDevice !== "object") {
        problems.push(`${id}.${group}: object expected.`)
        continue
      }
      const cleaned: Partial<Record<Device, object>> = {}
      for (const [device, style] of Object.entries(byDevice as Record<string, unknown>)) {
        if (!(DEVICES as readonly string[]).includes(device)) {
          problems.push(`${id}.${group}.${device}: desktop or mobile.`)
          continue
        }
        const clean = cleanStyle(style, group === "look" ? LOOK_KEYS : GEO_KEYS, `${id}.${group}.${device}`, site, problems)
        if (clean) cleaned[device as Device] = clean
      }
      if (Object.keys(cleaned).length) (out as Record<string, unknown>)[group] = cleaned
    }
    if (Object.keys(out).length) elements[id] = out
  }
  if (problems.length) throw new DocError(problems)
  const doc: PageDoc = { v: 1, elements }
  if (JSON.stringify(doc).length > 200_000) throw new DocError(["The page document is too large."])
  return doc
}

/** The override for one element, or an empty object. */
export function elementOf(doc: PageDoc | null | undefined, id: string): ElementOverride {
  return doc?.elements[id] ?? {}
}
