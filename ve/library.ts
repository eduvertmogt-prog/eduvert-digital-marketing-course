import type { ListRule, SectionCopy, StartingWords } from "./core/schema"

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
  /**
   * The words the section starts with (the components show these until staff type their own). "sample" words are
   * template text that is never real content, so publishing is blocked while they are on a page; "starter" words are
   * generic but may be kept, after staff confirm it. The booking button's words are real site copy and aren't listed.
   */
  copy: SectionCopy
}

const text = (max: number, required = true) => ({ text: { max, required } })
const sample = (words: string, label: string): StartingWords => ({ text: words, level: "sample", label })
const starter = (words: string, label: string): StartingWords => ({ text: words, level: "starter", label })

export const SECTION_TYPES: Record<string, SectionType> = {
  hero: {
    label: "Page hero",
    description: "Big title, a short line under it and a booking button.",
    basedOn: "Course page hero",
    elements: { kicker: text(40, false), title: text(90), intro: text(260), cta: text(28) },
    copy: {
      words: {
        kicker: starter("NEW AT EDUVERT", "Small label"),
        title: sample("Your page title", "Page title"),
        intro: sample("One or two sentences that tell visitors what this page is about.", "Intro line"),
      },
    },
  },
  text: {
    label: "Heading and text",
    description: "A small label, a heading and a paragraph.",
    basedOn: "Course page section headings",
    elements: { kicker: text(40, false), title: text(90), body: text(900) },
    copy: {
      words: {
        kicker: starter("ABOUT THIS", "Small label"),
        title: sample("A clear heading", "Heading"),
        body: sample("Write the paragraph here. Keep it short and practical; visitors scan before they read.", "Paragraph"),
      },
    },
  },
  steps: {
    label: "Numbered steps",
    description: "A heading and a numbered list (2 to 8 steps).",
    basedOn: "\"Put it into practice\" on the SEO course page",
    elements: { kicker: text(40, false), title: text(90) },
    lists: { items: { min: 2, max: 8, fields: { text: { max: 140, required: true } }, why: "The numbered layout reads well with 2 to 8 steps." } },
    copy: {
      words: { kicker: starter("HOW IT WORKS", "Small label"), title: starter("Put it into practice", "Heading") },
      lists: {
        items: {
          itemLabel: "step",
          coded: ["First step", "Second step", "Third step"].map((words) => ({ text: sample(words, "Step") })),
          added: { text: sample("New step", "Step") },
        },
      },
    },
  },
  cards: {
    label: "Cards",
    description: "A heading and 2 to 10 small cards with a name and a detail.",
    basedOn: "\"Tools you'll explore\" on the course pages",
    elements: { kicker: text(40, false), title: text(90) },
    lists: { items: { min: 2, max: 10, fields: { name: { max: 40, required: true }, detail: { max: 60, required: true } }, why: "The card grid fits 2 to 10 cards." } },
    copy: {
      words: { kicker: starter("WHAT YOU GET", "Small label"), title: sample("Cards heading", "Heading") },
      lists: {
        items: {
          itemLabel: "card",
          coded: [0, 1, 2].map(() => ({ name: sample("Card name", "Card name"), detail: sample("A short detail", "Card detail") })),
          added: { name: sample("New card", "Card name"), detail: sample("A short detail", "Card detail") },
        },
      },
    },
  },
  faq: {
    label: "Questions (FAQ)",
    description: "Questions that open to show the answer (1 to 15).",
    basedOn: "Course FAQs",
    elements: { kicker: text(40, false), title: text(90) },
    lists: { items: { min: 1, max: 15, fields: { question: { max: 140, required: true }, answer: { max: 700, required: true } } } },
    copy: {
      words: { kicker: starter("COMMON QUESTIONS", "Small label"), title: starter("Questions", "Heading") },
      lists: {
        items: {
          itemLabel: "question",
          coded: [
            { question: sample("A common question?", "Question"), answer: sample("A clear, short answer.", "Answer") },
            { question: sample("Another question?", "Question"), answer: sample("Another clear answer.", "Answer") },
          ],
          added: { question: sample("New question?", "Question"), answer: sample("Write the answer.", "Answer") },
        },
      },
    },
  },
  "image-text": {
    label: "Image and text",
    description: "A photo beside a heading and a paragraph.",
    basedOn: "Course page practice example layout",
    elements: { kicker: text(40, false), title: text(90), body: text(700) },
    copy: {
      words: {
        kicker: starter("IN PRACTICE", "Small label"),
        title: sample("Heading beside the photo", "Heading"),
        body: sample("Describe what the photo shows and why it matters.", "Paragraph"),
      },
    },
  },
  cta: {
    label: "Call to action",
    description: "A coloured band with a heading, a line and a booking button.",
    basedOn: "Blog page call-to-action band",
    elements: { title: text(90), body: text(220), cta: text(28) },
    copy: { words: { title: starter("Ready to start?", "Heading"), body: starter("Book a free demo and a counsellor will call you.", "Line") } },
  },
}

/** The words a section shows for a part until staff type their own (from its `copy`). */
export const startWords = (type: string, part: string) => SECTION_TYPES[type].copy.words?.[part]?.text ?? ""
/** A list's starting items and its new-item words, as plain words (for the components). */
export function startItems(type: string, list = "items") {
  const copy = SECTION_TYPES[type].copy.lists![list]
  const plain = (item: Record<string, StartingWords>) => Object.fromEntries(Object.entries(item).map(([k, v]) => [k, v.text]))
  return { coded: copy.coded.map(plain), added: plain(copy.added) }
}

export const SECTION_ORDER = Object.keys(SECTION_TYPES)
