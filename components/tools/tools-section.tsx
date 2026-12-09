import type { CSSProperties } from "react"
import { toolMark, type ToolGroup } from "@/components/tools/tool-catalog"
import { toolIconPaths } from "@/components/tools/tool-icon-paths"

interface ToolItem {
  name: string
  detail?: string
}

interface ToolsSectionProps {
  id: string
  eyebrow: string
  title: string
  intro?: string
  /** Grouped cards (program page) … */
  groups?: ToolGroup[]
  /** … or one flat row of cards (course pages). */
  tools?: ToolItem[]
  footnote?: string
  tone?: "white" | "canvas"
}

/**
 * "Tools & Platforms You'll Learn": logo cards for the tools a course teaches.
 * Tool names are real text, so they read well on phones and stay searchable.
 */
export function ToolsSection({ id, eyebrow, title, intro, groups, tools, footnote, tone = "white" }: ToolsSectionProps) {
  const headingId = `${id}-heading`

  return (
    <section id={id} aria-labelledby={headingId} className={tone === "canvas" ? "bg-eduvert-canvas-warm" : "bg-eduvert-surface-white"}>
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-6 py-10 min-[1100px]:gap-10 min-[1100px]:px-10 min-[1100px]:py-16 min-[1440px]:px-[120px]">
        <div className="flex max-w-[720px] flex-col gap-3">
          <p className="eduvert-support font-eduvert-700 tracking-[0.09em] text-eduvert-action-primary">{eyebrow}</p>
          <h2 id={headingId} className="eduvert-h2 text-balance tracking-[-0.025em] text-eduvert-text-primary">{title}</h2>
          {intro ? <p className="eduvert-body-large text-eduvert-text-secondary">{intro}</p> : null}
        </div>

        {groups ? (
          <div className="flex flex-col gap-7 min-[1100px]:gap-0 min-[1100px]:divide-y min-[1100px]:divide-eduvert-border-subtle min-[1100px]:border-y min-[1100px]:border-eduvert-border-subtle">
            {groups.map(group => (
              <div key={group.label} className="grid gap-3 min-[1100px]:grid-cols-[220px_minmax(0,1fr)] min-[1100px]:items-start min-[1100px]:gap-8 min-[1100px]:py-6">
                <h3 className="eduvert-h4 text-eduvert-text-primary min-[1100px]:pt-3">{group.label}</h3>
                <ToolGrid tools={group.tools.map(name => ({ name }))} columns="grouped" />
              </div>
            ))}
          </div>
        ) : null}

        {tools ? <ToolGrid tools={tools} columns="flat" /> : null}

        {footnote ? <p className="eduvert-body font-eduvert-600 text-eduvert-text-secondary">{footnote}</p> : null}
      </div>
    </section>
  )
}

function ToolGrid({ tools, columns }: { tools: ToolItem[]; columns: "grouped" | "flat" }) {
  const grid =
    columns === "grouped"
      ? "grid-cols-2 min-[700px]:grid-cols-3 min-[1100px]:grid-cols-4"
      : "grid-cols-2 min-[700px]:grid-cols-3 min-[1100px]:grid-cols-5"

  return (
    <ul className={`grid gap-3 ${grid}`}>
      {tools.map(tool => (
        <li key={tool.name} data-lift className="flex min-h-16 items-center gap-3 rounded-eduvert-12 border border-eduvert-border-subtle bg-eduvert-surface-white px-3 py-3 min-[1100px]:px-4">
          <ToolBadge name={tool.name} />
          <span className="grid min-w-0">
            <span className="eduvert-support font-eduvert-600 text-eduvert-text-primary min-[700px]:eduvert-body">{tool.name}</span>
            {tool.detail ? <span className="eduvert-support text-eduvert-text-secondary">{tool.detail}</span> : null}
          </span>
        </li>
      ))}
    </ul>
  )
}

export function ToolBadge({ name }: { name: string }) {
  const mark = toolMark(name)

  if (mark.image) {
    return (
      <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-eduvert-8 bg-[#F6F6F7]">
        <img src={`/images/tools/${mark.image}`} alt="" width={26} height={26} loading="lazy" decoding="async" className="size-[26px] object-contain" />
      </span>
    )
  }

  if (mark.icon) {
    const style = { backgroundColor: `color-mix(in srgb, ${mark.color} 10%, white)` } satisfies CSSProperties
    return (
      <span aria-hidden="true" style={style} className="grid size-10 shrink-0 place-items-center rounded-eduvert-8">
        <svg viewBox="0 0 24 24" width="22" height="22" fill={mark.color}>
          <path d={toolIconPaths[mark.icon]} />
        </svg>
      </span>
    )
  }

  const letters = mark.monogram ?? name.slice(0, 1)
  return (
    <span
      aria-hidden="true"
      style={{ backgroundColor: mark.color, color: mark.ink ?? "#FFFFFF" }}
      className={`grid size-10 shrink-0 place-items-center rounded-eduvert-8 font-eduvert-700 tracking-[-0.02em] ${letters.length > 2 ? "text-[11px]" : "text-sm"}`}
    >
      {letters}
    </span>
  )
}
