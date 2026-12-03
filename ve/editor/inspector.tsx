"use client"

import { useRef, useState, type ReactNode } from "react"
import type { Device, LookStyle, PageDoc } from "../schema"
import { SITE } from "../site"
import { geoOf, lookValue, resetElement, setContent, setGeo, setLook } from "./doc-ops"

export interface ElementInfo {
  kind: string
  label: string
  locked: boolean
  note: string
  text: string
  image: string
  alt: string
  count?: number
  suffix?: string
  grouped: boolean
  computed: CSSStyleDeclaration
  size: { width: number; height: number }
  parent: string | null
}

interface Props {
  doc: PageDoc
  device: Device
  id: string
  info: ElementInfo
  canEditText: boolean
  change(next: PageDoc, label: string, mergeKey?: string): void
  upload(file: File): Promise<string>
  selectParent(): void
  startTyping(): void
}

const toHex = (css: string) => {
  const m = css.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?/)
  if (!m) return ""
  if (m[4] !== undefined && Number(m[4]) === 0) return "transparent"
  return `#${[m[1], m[2], m[3]].map((n) => Number(n).toString(16).padStart(2, "0")).join("")}`
}
const pxNumber = (css: string) => {
  const n = parseFloat(css)
  return Number.isFinite(n) ? Math.round(n * 10) / 10 : undefined
}

function Section({ title, children, open = true }: { title: string; children: ReactNode; open?: boolean }) {
  return (
    <details className="vex-section" open={open}>
      <summary>{title}</summary>
      <div className="vex-section-body">{children}</div>
    </details>
  )
}

function Row({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="vex-row">
      <span className="vex-row-label">
        {label}
        {hint ? <em>{hint}</em> : null}
      </span>
      <span className="vex-row-control">{children}</span>
    </label>
  )
}

function NumberInput({ value, placeholder, onChange, step = 1, min, max, unit = "px" }: { value: number | undefined; placeholder?: number; onChange(value: number | null): void; step?: number; min?: number; max?: number; unit?: string }) {
  return (
    <span className="vex-number">
      <input
        type="number"
        inputMode="decimal"
        value={value ?? ""}
        placeholder={placeholder !== undefined ? String(placeholder) : ""}
        step={step}
        min={min}
        max={max}
        onChange={(event) => {
          const raw = event.target.value
          if (raw === "") return onChange(null)
          const n = Number(raw)
          if (Number.isFinite(n)) onChange(n)
        }}
      />
      {unit ? <i>{unit}</i> : null}
    </span>
  )
}

function ColourInput({ value, placeholder, onChange }: { value: string | undefined; placeholder: string; onChange(value: string | null): void }) {
  const shown = value ?? placeholder
  return (
    <span className="vex-colour">
      <span className="vex-colour-row">
        <input type="color" value={/^#[0-9a-f]{6}$/i.test(shown) ? shown : "#ffffff"} onChange={(event) => onChange(event.target.value)} aria-label="Pick a colour" />
        <input
          type="text"
          value={value ?? ""}
          placeholder={placeholder || "none"}
          maxLength={11}
          onChange={(event) => {
            const v = event.target.value.trim().toLowerCase()
            if (v === "") onChange(null)
            else if (/^#[0-9a-f]{6}$/.test(v) || v === "transparent") onChange(v)
          }}
        />
        {value ? (
          <button type="button" className="vex-link" onClick={() => onChange(null)}>
            Clear
          </button>
        ) : null}
      </span>
      <span className="vex-swatches">
        {SITE.palette.map((colour) => (
          <button
            key={colour.value}
            type="button"
            title={colour.name}
            aria-label={colour.name}
            className={colour.value === value ? "on" : ""}
            style={{ background: colour.value }}
            onClick={() => onChange(colour.value)}
          />
        ))}
      </span>
    </span>
  )
}

function Choice<T extends string>({ value, options, onChange }: { value: T | undefined; options: { value: T; label: string }[]; onChange(value: T | null): void }) {
  return (
    <span className="vex-choice">
      {options.map((option) => (
        <button key={option.value} type="button" className={value === option.value ? "on" : ""} onClick={() => onChange(value === option.value ? null : option.value)}>
          {option.label}
        </button>
      ))}
    </span>
  )
}

export function Inspector({ doc, device, id, info, canEditText, change, upload, selectParent, startTyping }: Props) {
  const element = doc.elements[id] ?? {}
  const c = info.computed
  const fileInput = useRef<HTMLInputElement>(null)
  const bgInput = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState("")
  const isText = info.kind === "text" || info.kind === "button" || info.kind === "counter"
  const deviceName = device === "desktop" ? "desktop" : "mobile"

  const look = <K extends keyof LookStyle>(key: K) => lookValue(doc, id, device, key)
  const setL = (patch: Partial<Record<keyof LookStyle, unknown>>, label: string, key?: string) =>
    change(setLook(doc, id, device, patch as never), label, key ? `${id}:${device}:${key}` : undefined)
  const geo = geoOf(doc, id, device)
  const setG = (patch: Record<string, unknown>, label: string, key?: string) => change(setGeo(doc, id, device, patch as never), label, key ? `${id}:${device}:geo:${key}` : undefined)
  const inheritedHint = (inherited: boolean) => (inherited ? "from desktop" : undefined)

  const doUpload = async (file: File | undefined, apply: (src: string) => void) => {
    if (!file) return
    setUploading("Uploading…")
    try {
      apply(await upload(file))
      setUploading("")
    } catch (error) {
      setUploading((error as Error).message)
    }
  }

  return (
    <div className="vex-inspector">
      <div className="vex-insp-head">
        <div>
          <p className="vex-insp-kind">{info.kind === "box" ? "Section / box" : info.kind}</p>
          <h2>{info.label}</h2>
        </div>
        <div className="vex-insp-actions">
          {info.parent ? (
            <button type="button" className="vex-link" onClick={selectParent}>
              Select parent
            </button>
          ) : null}
          {doc.elements[id] ? (
            <button type="button" className="vex-link danger" onClick={() => change(resetElement(doc, id), `Reset ${info.label}`)}>
              Reset all
            </button>
          ) : null}
        </div>
      </div>
      {info.note ? <p className="vex-note">{info.note}</p> : null}

      {info.kind === "text" || info.kind === "button" ? (
        <Section title="Content">
          {info.locked ? (
            <p className="vex-muted">Text is fixed by the site: {info.text}</p>
          ) : (
            <>
              <textarea
                className="vex-textarea"
                rows={3}
                value={element.text ?? info.text}
                disabled={!canEditText}
                onChange={(event) => change(setContent(doc, id, { text: event.target.value.replace(/\s+/g, " ") || null }), `Edit ${info.label}`, `${id}:text`)}
              />
              <p className="vex-muted">
                Or double-click it on the page to type there.{" "}
                <button type="button" className="vex-link" onClick={startTyping}>
                  Type on the page
                </button>
              </p>
            </>
          )}
        </Section>
      ) : null}

      {info.kind === "counter" ? (
        <Section title="Counter">
          <Row label="Number">
            <NumberInput value={element.count} placeholder={info.count} unit="" min={0} max={10_000_000} onChange={(v) => change(setContent(doc, id, { count: v === null ? null : Math.round(v) }), `Change ${info.label}`, `${id}:count`)} />
          </Row>
          <Row label="After the number">
            <input
              className="vex-text"
              value={element.suffix ?? info.suffix ?? ""}
              maxLength={4}
              onChange={(event) => {
                const v = event.target.value
                if (/^[A-Za-z+%]{0,4}$/.test(v)) change(setContent(doc, id, { suffix: v }), `Change ${info.label}`, `${id}:suffix`)
              }}
            />
          </Row>
          <p className="vex-muted">The page counts up to this number as visitors scroll. The new number animates after you save.</p>
        </Section>
      ) : null}

      {info.kind === "image" ? (
        <Section title="Image">
          {info.image ? <img className="vex-thumb" src={element.src ?? info.image} alt="" /> : null}
          <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden onChange={(event) => doUpload(event.target.files?.[0], (src) => change(setContent(doc, id, { src }), `Replace ${info.label}`))} />
          <span className="vex-buttons">
            <button type="button" className="vex-btn" onClick={() => fileInput.current?.click()}>
              Replace image…
            </button>
            {element.src ? (
              <button type="button" className="vex-link" onClick={() => change(setContent(doc, id, { src: null }), `Restore ${info.label}`)}>
                Use original
              </button>
            ) : null}
          </span>
          {uploading ? <p className="vex-muted">{uploading}</p> : null}
          <Row label="Alt text" hint="read aloud to blind visitors">
            <input className="vex-text" value={element.alt ?? info.alt} maxLength={300} onChange={(event) => change(setContent(doc, id, { alt: event.target.value }), `Alt text for ${info.label}`, `${id}:alt`)} />
          </Row>
          <Row label="Fit">
            <Choice value={look("objectFit").value} options={[{ value: "cover", label: "Fill" }, { value: "contain", label: "Fit" }]} onChange={(v) => setL({ objectFit: v }, "Image fit")} />
          </Row>
        </Section>
      ) : null}

      {isText ? (
        <Section title={`Typography · ${deviceName}`}>
          <Row label="Font" hint={inheritedHint(look("fontFamily").inherited)}>
            <select className="vex-select" value={look("fontFamily").value ?? ""} onChange={(event) => setL({ fontFamily: event.target.value || null }, "Font")}>
              <option value="">Unchanged</option>
              {Object.keys(SITE.fonts).map((key) => (
                <option key={key} value={key}>
                  {SITE.fontLabels[key] ?? key}
                </option>
              ))}
            </select>
          </Row>
          <Row label="Size" hint={inheritedHint(look("fontSize").inherited)}>
            <NumberInput value={look("fontSize").value} placeholder={pxNumber(c.fontSize)} min={8} max={200} onChange={(v) => setL({ fontSize: v }, "Font size", "fontSize")} />
          </Row>
          <Row label="Weight" hint={inheritedHint(look("fontWeight").inherited)}>
            <select className="vex-select" value={look("fontWeight").value ?? ""} onChange={(event) => setL({ fontWeight: event.target.value ? Number(event.target.value) : null }, "Font weight")}>
              <option value="">Unchanged ({c.fontWeight})</option>
              {[300, 400, 500, 600, 700, 800].map((w) => (
                <option key={w} value={w}>
                  {w}
                </option>
              ))}
            </select>
          </Row>
          <Row label="Style">
            <Choice value={look("fontStyle").value} options={[{ value: "normal", label: "Normal" }, { value: "italic", label: "Italic" }]} onChange={(v) => setL({ fontStyle: v }, "Font style")} />
          </Row>
          <Row label="Align">
            <Choice value={look("textAlign").value} options={[{ value: "left", label: "Left" }, { value: "center", label: "Centre" }, { value: "right", label: "Right" }]} onChange={(v) => setL({ textAlign: v }, "Alignment")} />
          </Row>
          <Row label="Line height" hint={inheritedHint(look("lineHeight").inherited)}>
            <NumberInput value={look("lineHeight").value} placeholder={pxNumber(c.lineHeight) && pxNumber(c.fontSize) ? Math.round((pxNumber(c.lineHeight)! / pxNumber(c.fontSize)!) * 100) / 100 : undefined} step={0.05} min={0.8} max={3} unit="×" onChange={(v) => setL({ lineHeight: v }, "Line height", "lineHeight")} />
          </Row>
          <Row label="Letter spacing">
            <NumberInput value={look("letterSpacing").value} placeholder={c.letterSpacing === "normal" ? 0 : pxNumber(c.letterSpacing)} step={0.1} min={-5} max={20} onChange={(v) => setL({ letterSpacing: v }, "Letter spacing", "letterSpacing")} />
          </Row>
          <Row label="Text colour" hint={inheritedHint(look("color").inherited)}>
            <ColourInput value={look("color").value} placeholder={toHex(c.color)} onChange={(v) => setL({ color: v }, "Text colour", "color")} />
          </Row>
        </Section>
      ) : null}

      <Section title={`Background · ${deviceName}`} open={info.kind === "box"}>
        <Row label="Colour" hint={inheritedHint(look("backgroundColor").inherited)}>
          <ColourInput value={look("backgroundColor").value} placeholder={toHex(c.backgroundColor)} onChange={(v) => setL({ backgroundColor: v }, "Background colour", "backgroundColor")} />
        </Row>
        <Row label="Image">
          <span className="vex-buttons">
            <input ref={bgInput} type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden onChange={(event) => doUpload(event.target.files?.[0], (src) => setL({ backgroundImage: src }, "Background image"))} />
            <button type="button" className="vex-btn" onClick={() => bgInput.current?.click()}>
              {look("backgroundImage").value ? "Replace…" : "Upload…"}
            </button>
            {look("backgroundImage").value ? (
              <button type="button" className="vex-link" onClick={() => setL({ backgroundImage: null }, "Remove background image")}>
                Remove
              </button>
            ) : null}
          </span>
        </Row>
        {uploading && info.kind !== "image" ? <p className="vex-muted">{uploading}</p> : null}
      </Section>

      <Section title={`Border & corners · ${deviceName}`} open={false}>
        <Row label="Width">
          <NumberInput value={look("borderWidth").value} placeholder={pxNumber(c.borderTopWidth)} min={0} max={40} onChange={(v) => setL({ borderWidth: v }, "Border width", "borderWidth")} />
        </Row>
        <Row label="Style">
          <Choice value={look("borderStyle").value} options={[{ value: "solid", label: "Solid" }, { value: "dashed", label: "Dashed" }, { value: "dotted", label: "Dotted" }, { value: "none", label: "None" }]} onChange={(v) => setL({ borderStyle: v }, "Border style")} />
        </Row>
        <Row label="Colour">
          <ColourInput value={look("borderColor").value} placeholder={toHex(c.borderTopColor)} onChange={(v) => setL({ borderColor: v }, "Border colour", "borderColor")} />
        </Row>
        <Row label="Rounded corners" hint={inheritedHint(look("borderRadius").inherited)}>
          <NumberInput value={look("borderRadius").value} placeholder={pxNumber(c.borderTopLeftRadius)} min={0} max={400} onChange={(v) => setL({ borderRadius: v }, "Rounded corners", "borderRadius")} />
        </Row>
      </Section>

      <Section title={`Spacing · ${deviceName}`} open={false}>
        <p className="vex-muted">Padding is space inside the element; margin is space around it.</p>
        <div className="vex-grid4">
          {(["Top", "Right", "Bottom", "Left"] as const).map((side) => (
            <Row key={`p${side}`} label={`Padding ${side.toLowerCase()}`}>
              <NumberInput value={look(`padding${side}`).value} placeholder={pxNumber(c.getPropertyValue(`padding-${side.toLowerCase()}`))} min={0} max={400} onChange={(v) => setL({ [`padding${side}`]: v }, "Padding", `padding${side}`)} />
            </Row>
          ))}
          {(["Top", "Right", "Bottom", "Left"] as const).map((side) => (
            <Row key={`m${side}`} label={`Margin ${side.toLowerCase()}`}>
              <NumberInput value={look(`margin${side}`).value} placeholder={pxNumber(c.getPropertyValue(`margin-${side.toLowerCase()}`))} min={-400} max={400} onChange={(v) => setL({ [`margin${side}`]: v }, "Margin", `margin${side}`)} />
            </Row>
          ))}
        </div>
      </Section>

      <Section title={`Position & size · ${deviceName} only`}>
        <p className="vex-muted">Drag the element or its label to move it; drag the white handles to resize. These apply to the {deviceName} layout only.</p>
        <div className="vex-grid4">
          <Row label="Move X">
            <NumberInput value={geo.x} placeholder={0} min={-2000} max={2000} onChange={(v) => setG({ x: v }, "Move", "x")} />
          </Row>
          <Row label="Move Y">
            <NumberInput value={geo.y} placeholder={0} min={-2000} max={2000} onChange={(v) => setG({ y: v }, "Move", "y")} />
          </Row>
          <Row label="Width">
            <NumberInput value={geo.width} placeholder={info.size.width} min={1} max={4000} onChange={(v) => setG({ width: v }, "Width", "width")} />
          </Row>
          <Row label="Height">
            <NumberInput value={geo.height} placeholder={info.size.height} min={1} max={4000} onChange={(v) => setG({ height: v }, "Height", "height")} />
          </Row>
        </div>
        <span className="vex-buttons">
          <button type="button" className="vex-link" disabled={geo.x === undefined && geo.y === undefined} onClick={() => setG({ x: null, y: null }, "Reset position")}>
            Reset position
          </button>
          <button type="button" className="vex-link" disabled={geo.width === undefined && geo.height === undefined} onClick={() => setG({ width: null, height: null, display: null }, "Reset size")}>
            Reset size
          </button>
        </span>
        <label className="vex-check">
          <input type="checkbox" checked={Boolean(geo.hidden)} onChange={(event) => setG({ hidden: event.target.checked || null }, event.target.checked ? `Hide on ${deviceName}` : `Show on ${deviceName}`)} />
          Hide on {deviceName}
        </label>
      </Section>
    </div>
  )
}
