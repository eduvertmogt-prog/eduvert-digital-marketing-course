import type { ReactNode } from "react"
import { ButtonLink } from "@/components/button-link"
import { demoHref } from "@/components/site-nav"
import { ve, veImage, veList, veListAttrs, veText } from "./core/attrs"
import type { PageDoc, SectionRef } from "./core/schema"
import { SECTION_TYPES } from "./library"
import { LibraryFaq } from "./library-faq"

/**
 * Digital Marketing section library: the components. Markup and classes are copied from the site's coded sections
 * (named in library.ts), so a page built here uses the same design system as the rest of the site. Every element
 * has a section-scoped id ("s3.title"), so staff edit and style it on the canvas like any prepared page.
 */

type Props = { doc: PageDoc | null; s: string }
const id = (s: string, part: string) => `${s}.${part}`
const t = (doc: PageDoc | null, s: string, part: string, fallback: string) => veText(doc, id(s, part), fallback)

function Shell({ s, children, tone = "white", label }: { s: string; children: ReactNode; tone?: "white" | "warm"; label: string }) {
  return (
    <section className={tone === "warm" ? "bg-eduvert-canvas-warm" : "bg-eduvert-surface-white"} {...ve(id(s, "section"), "box", `${label} background`)}>
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-6 py-10 min-[1100px]:px-10 min-[1100px]:py-16 min-[1440px]:px-[120px]">{children}</div>
    </section>
  )
}

function Heading({ doc, s, kicker, title }: Props & { kicker: string; title: string }) {
  const k = t(doc, s, "kicker", kicker)
  return (
    <div className="flex max-w-[720px] flex-col gap-3">
      {k ? (
        <p className="eduvert-support font-eduvert-700 text-eduvert-action-primary" {...ve(id(s, "kicker"), "text", "Small label", { max: 40 })}>
          {k}
        </p>
      ) : null}
      <h2 className="eduvert-h2 tracking-[-0.025em] text-eduvert-text-primary" {...ve(id(s, "title"), "text", "Heading", { max: 90 })}>
        {t(doc, s, "title", title)}
      </h2>
    </div>
  )
}

function Hero({ doc, s }: Props) {
  return (
    <section aria-label="Page introduction" className="bg-eduvert-canvas-warm" {...ve(id(s, "section"), "box", "Hero background")}>
      <div className="mx-auto grid w-full max-w-[1440px] gap-4 px-6 pt-8 pb-10 min-[1100px]:gap-6 min-[1100px]:px-10 min-[1100px]:pt-12 min-[1100px]:pb-16 min-[1440px]:px-[120px]">
        <p className="eduvert-support font-eduvert-700 text-eduvert-action-primary" {...ve(id(s, "kicker"), "text", "Small label", { max: 40 })}>
          {t(doc, s, "kicker", "NEW AT EDUVERT")}
        </p>
        <h1 className="max-w-[18ch] eduvert-h1 text-balance text-eduvert-text-primary" {...ve(id(s, "title"), "text", "Page title", { max: 90 })}>
          {t(doc, s, "title", "Your page title")}
        </h1>
        <p className="max-w-[52ch] eduvert-body-large text-eduvert-text-secondary" {...ve(id(s, "intro"), "text", "Intro line", { max: 260 })}>
          {t(doc, s, "intro", "One or two sentences that tell visitors what this page is about.")}
        </p>
        <div>
          <ButtonLink href={demoHref} size="course" className="w-full px-5 min-[1100px]:w-fit" {...ve(id(s, "cta"), "button", "Booking button", { max: 28, note: "Opens the free demo booking form." })}>
            {t(doc, s, "cta", "Book a Free Demo")}
          </ButtonLink>
        </div>
      </div>
    </section>
  )
}

function Text({ doc, s }: Props) {
  return (
    <Shell s={s} label="Text section">
      <Heading doc={doc} s={s} kicker="ABOUT THIS" title="A clear heading" />
      <p className="max-w-[72ch] whitespace-pre-line eduvert-body-large text-eduvert-text-secondary" {...ve(id(s, "body"), "text", "Paragraph", { max: 900 })}>
        {t(doc, s, "body", "Write the paragraph here. Keep it short and practical; visitors scan before they read.")}
      </p>
    </Shell>
  )
}

const pad2 = (n: number) => String(n).padStart(2, "0")

function Steps({ doc, s }: Props) {
  const rule = SECTION_TYPES.steps.lists!.items
  const coded = ["First step", "Second step", "Third step"]
  return (
    <Shell s={s} label="Steps section">
      <Heading doc={doc} s={s} kicker="HOW IT WORKS" title="Put it into practice" />
      <ol className="grid max-w-[880px] gap-4" {...veListAttrs(id(s, "items"), "Steps", rule, "step")}>
        {veList(doc, id(s, "items"), coded, rule, () => "New step").map(({ key, item, attrs }, index) => (
          <li key={key} className="flex flex-col gap-3 border-t border-eduvert-border-subtle pt-5" {...attrs}>
            <p className="eduvert-support font-eduvert-700 text-eduvert-action-primary">{pad2(index + 1)}</p>
            <p className="eduvert-h4 text-eduvert-text-primary" {...ve(id(s, `items.${key}.text`), "text", `Step ${index + 1}`, { max: 140 })}>
              {t(doc, s, `items.${key}.text`, item)}
            </p>
          </li>
        ))}
      </ol>
    </Shell>
  )
}

const tones = ["bg-eduvert-tint-blue", "bg-eduvert-tint-yellow", "bg-eduvert-tint-soft-blue"]

function Cards({ doc, s }: Props) {
  const rule = SECTION_TYPES.cards.lists!.items
  const coded = [
    { name: "Card name", detail: "A short detail" },
    { name: "Card name", detail: "A short detail" },
    { name: "Card name", detail: "A short detail" },
  ]
  return (
    <Shell s={s} label="Cards section">
      <Heading doc={doc} s={s} kicker="WHAT YOU GET" title="Cards heading" />
      <ul className="grid gap-5 min-[700px]:grid-cols-2 min-[1100px]:grid-cols-5" {...veListAttrs(id(s, "items"), "Cards", rule, "card")}>
        {veList(doc, id(s, "items"), coded, rule, () => ({ name: "New card", detail: "A short detail" })).map(({ key, item, attrs }, index) => (
          <li key={key} className={`flex min-h-[127px] flex-col justify-between gap-[7px] rounded-eduvert-12 px-4 py-5 ${tones[index % tones.length]}`} {...attrs} {...ve(id(s, `items.${key}`), "box", `Card ${index + 1}`)}>
            <p className="eduvert-h4 text-eduvert-text-primary" {...ve(id(s, `items.${key}.name`), "text", "Card name", { max: 40 })}>
              {t(doc, s, `items.${key}.name`, item.name)}
            </p>
            <p className="eduvert-support font-eduvert-500 text-eduvert-text-secondary" {...ve(id(s, `items.${key}.detail`), "text", "Card detail", { max: 60 })}>
              {t(doc, s, `items.${key}.detail`, item.detail)}
            </p>
          </li>
        ))}
      </ul>
    </Shell>
  )
}

function Faq({ doc, s }: Props) {
  const rule = SECTION_TYPES.faq.lists!.items
  const coded = [
    { question: "A common question?", answer: "A clear, short answer." },
    { question: "Another question?", answer: "Another clear answer." },
  ]
  const items = veList(doc, id(s, "items"), coded, rule, () => ({ question: "New question?", answer: "Write the answer." })).map(({ key, item, attrs }) => ({
    key,
    attrs,
    question: t(doc, s, `items.${key}.question`, item.question),
    answer: t(doc, s, `items.${key}.answer`, item.answer),
  }))
  return (
    <LibraryFaq
      s={s}
      kicker={t(doc, s, "kicker", "COMMON QUESTIONS")}
      title={t(doc, s, "title", "Questions")}
      items={items}
      listAttrs={veListAttrs(id(s, "items"), "Questions", rule, "question")}
    />
  )
}

function ImageText({ doc, s }: Props) {
  const image = veImage(doc, id(s, "image"), { src: "/images/demo-session-workspace.webp", alt: "A demo session at an EduVert workstation" })
  return (
    <Shell s={s} label="Image and text section">
      <div className="grid items-center gap-6 min-[1100px]:grid-cols-2 min-[1100px]:gap-12">
        <img src={image.src} alt={image.alt} className="aspect-[4/3] w-full rounded-eduvert-16 object-cover" {...ve(id(s, "image"), "image", "Photo")} />
        <div className="flex flex-col gap-4">
          <Heading doc={doc} s={s} kicker="IN PRACTICE" title="Heading beside the photo" />
          <p className="whitespace-pre-line eduvert-body-large text-eduvert-text-secondary" {...ve(id(s, "body"), "text", "Paragraph", { max: 700 })}>
            {t(doc, s, "body", "Describe what the photo shows and why it matters.")}
          </p>
        </div>
      </div>
    </Shell>
  )
}

function Cta({ doc, s }: Props) {
  return (
    <section aria-label="Call to action" className="bg-eduvert-canvas-warm" {...ve(id(s, "section"), "box", "Call-to-action background")}>
      <div className="mx-auto w-full max-w-[1440px] px-6 pt-5 pb-12 min-[1100px]:px-10 min-[1100px]:pt-8 min-[1100px]:pb-16 min-[1440px]:px-[120px]">
        <div className="flex flex-col gap-6 rounded-eduvert-16 bg-eduvert-tint-yellow px-6 py-8 min-[1100px]:flex-row min-[1100px]:items-center min-[1100px]:justify-between min-[1100px]:px-12 min-[1100px]:py-11" {...ve(id(s, "band"), "box", "Band")}>
          <div className="flex max-w-[720px] flex-col gap-3">
            <h2 className="eduvert-h2 tracking-[-0.02em] text-eduvert-text-primary" {...ve(id(s, "title"), "text", "Heading", { max: 90 })}>
              {t(doc, s, "title", "Ready to start?")}
            </h2>
            <p className="eduvert-body-large text-eduvert-text-secondary" {...ve(id(s, "body"), "text", "Line", { max: 220 })}>
              {t(doc, s, "body", "Book a free demo and a counsellor will call you.")}
            </p>
          </div>
          <ButtonLink href={demoHref} size="course" className="w-full px-5 min-[1100px]:w-fit" {...ve(id(s, "cta"), "button", "Booking button", { max: 28, note: "Opens the free demo booking form." })}>
            {t(doc, s, "cta", "Book a Free Demo")}
          </ButtonLink>
        </div>
      </div>
    </section>
  )
}

const COMPONENTS: Record<string, (props: Props) => ReactNode> = { hero: Hero, text: Text, steps: Steps, cards: Cards, faq: Faq, "image-text": ImageText, cta: Cta }

/** Renders a built page's sections in order. Unknown types (removed from the library) render nothing. */
export function LibrarySections({ doc, sections }: { doc: PageDoc | null; sections: SectionRef[] }) {
  return (
    <>
      {sections.map((section) => {
        const Component = COMPONENTS[section.type]
        return Component ? (
          <div key={section.id} data-ve-section={section.id} data-ve-section-type={section.type} data-ve-label={SECTION_TYPES[section.type].label}>
            <Component doc={doc} s={section.id} />
          </div>
        ) : null
      })}
    </>
  )
}
