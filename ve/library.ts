import type { ListRule } from "./core/schema"

/**
 * Digital Marketing section library: the rules (no React). Each section is built from an existing coded design on
 * this site (classes, spacing, typography), so new pages look like the rest of the site. The components are in
 * library-sections.tsx. Element and list ids are relative to the section ("title", "items") and become "s3.title".
 */

export interface SectionType {
  label: string
  description: string
  /** Where the design comes from. */
  basedOn: string
  lists?: Record<string, ListRule>
  elements?: Record<string, { text?: { max: number; required?: boolean } }>
}

const text = (max: number, required = true) => ({ text: { max, required } })

export const SECTION_TYPES: Record<string, SectionType> = {
  hero: {
    label: "Page hero",
    description: "Big title, a short line under it and a booking button.",
    basedOn: "Course page hero",
    elements: { kicker: text(40, false), title: text(90), intro: text(260), cta: text(28) },
  },
  text: {
    label: "Heading and text",
    description: "A small label, a heading and a paragraph.",
    basedOn: "Course page section headings",
    elements: { kicker: text(40, false), title: text(90), body: text(900) },
  },
  steps: {
    label: "Numbered steps",
    description: "A heading and a numbered list (2 to 8 steps).",
    basedOn: "\"Put it into practice\" on the SEO course page",
    elements: { kicker: text(40, false), title: text(90) },
    lists: { items: { min: 2, max: 8, fields: { text: { max: 140, required: true } }, why: "The numbered layout reads well with 2 to 8 steps." } },
  },
  cards: {
    label: "Cards",
    description: "A heading and 2 to 10 small cards with a name and a detail.",
    basedOn: "\"Tools you'll explore\" on the course pages",
    elements: { kicker: text(40, false), title: text(90) },
    lists: { items: { min: 2, max: 10, fields: { name: { max: 40, required: true }, detail: { max: 60, required: true } }, why: "The card grid fits 2 to 10 cards." } },
  },
  faq: {
    label: "Questions (FAQ)",
    description: "Questions that open to show the answer (1 to 15).",
    basedOn: "Course FAQs",
    elements: { kicker: text(40, false), title: text(90) },
    lists: { items: { min: 1, max: 15, fields: { question: { max: 140, required: true }, answer: { max: 700, required: true } } } },
  },
  "image-text": {
    label: "Image and text",
    description: "A photo beside a heading and a paragraph.",
    basedOn: "Course page practice example layout",
    elements: { kicker: text(40, false), title: text(90), body: text(700) },
  },
  cta: {
    label: "Call to action",
    description: "A coloured band with a heading, a line and a booking button.",
    basedOn: "Blog page call-to-action band",
    elements: { title: text(90), body: text(220), cta: text(28) },
  },
}

export const SECTION_ORDER = Object.keys(SECTION_TYPES)
