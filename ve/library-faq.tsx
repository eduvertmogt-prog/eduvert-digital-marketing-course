"use client"

import { useState } from "react"
import { ve } from "./core/attrs"

/** The library's FAQ section: the course FAQ design (components/programs/page-faq.tsx) with editable items. */
export function LibraryFaq({
  s,
  kicker,
  title,
  items,
  listAttrs,
}: {
  s: string
  kicker: string
  title: string
  items: { key: string; attrs: Record<string, string>; question: string; answer: string }[]
  listAttrs: Record<string, string>
}) {
  const [openKey, setOpenKey] = useState(items[0]?.key)
  return (
    <section aria-labelledby={`${s}-faq-heading`} className="bg-eduvert-canvas-warm" {...ve(`${s}.section`, "box", "Questions background")}>
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 px-6 py-10 min-[1100px]:flex-row min-[1100px]:gap-12 min-[1100px]:px-10 min-[1100px]:py-16 min-[1440px]:gap-[90px] min-[1440px]:px-[120px]">
        <div className="flex flex-col gap-2 min-[1100px]:w-[300px] min-[1100px]:shrink-0 min-[1100px]:gap-3.5 min-[1440px]:w-[360px]">
          {kicker ? (
            <p className="eduvert-support font-eduvert-700 text-eduvert-action-primary" {...ve(`${s}.kicker`, "text", "Small label", { max: 40 })}>
              {kicker}
            </p>
          ) : null}
          <h2 id={`${s}-faq-heading`} className="eduvert-h2 tracking-[-0.025em] text-eduvert-text-primary" {...ve(`${s}.title`, "text", "Heading", { max: 90 })}>
            {title}
          </h2>
        </div>
        <div className="min-w-0 min-[1100px]:flex-1">
          <div className="border-t border-eduvert-border-subtle" {...listAttrs}>
            {items.map((item) => {
              const isOpen = item.key === openKey
              return (
                <div key={item.key} className="border-b border-eduvert-border-subtle" {...item.attrs}>
                  <button type="button" aria-expanded={isOpen} onClick={() => setOpenKey(item.key)} className="flex w-full items-center gap-3 py-[18px] text-left">
                    <span
                      className={`min-w-0 flex-1 eduvert-body font-eduvert-600 ${isOpen ? "text-eduvert-action-primary" : "text-eduvert-text-primary"}`}
                      {...ve(`${s}.items.${item.key}.question`, "text", "Question", { max: 140 })}
                    >
                      {item.question}
                    </span>
                    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" className={`shrink-0 ${isOpen ? "text-eduvert-action-primary" : "text-eduvert-text-secondary"}`}>
                      <path d={isOpen ? "M4.5 10h11" : "M4.5 10h11M10 4.5v11"} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                  </button>
                  {/* Answers stay in the page (hidden when closed) so the editor and search engines can reach every one. */}
                  <p hidden={!isOpen} className="max-w-[680px] pb-[18px] eduvert-body text-eduvert-text-secondary" {...ve(`${s}.items.${item.key}.answer`, "text", "Answer", { max: 700 })}>
                    {item.answer}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
