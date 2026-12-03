import type { Device, ElementOverride, Geometry, LookStyle, PageDoc } from "../schema"

/** Immutable edits to a page document. Empty values remove the override, so "reset" really returns to the coded design. */

type Patch<T> = { [K in keyof T]?: T[K] | null }

function prune<T extends object>(value: T): T | undefined {
  const out = Object.fromEntries(Object.entries(value).filter(([, v]) => v !== undefined && v !== null && v !== "")) as T
  return Object.keys(out).length ? out : undefined
}

function withElement(doc: PageDoc, id: string, update: (element: ElementOverride) => ElementOverride): PageDoc {
  const next = update({ ...(doc.elements[id] ?? {}) })
  const elements = { ...doc.elements }
  const cleaned = prune(next)
  if (cleaned) elements[id] = cleaned
  else delete elements[id]
  return { v: 1, elements }
}

export function setContent(doc: PageDoc, id: string, patch: Patch<Pick<ElementOverride, "text" | "src" | "alt" | "count" | "suffix">>): PageDoc {
  return withElement(doc, id, (element) => {
    const next = { ...element } as Record<string, unknown>
    for (const [key, value] of Object.entries(patch)) {
      if (value === null || value === undefined) delete next[key]
      else next[key] = value
    }
    return next as ElementOverride
  })
}

function setGroup<T extends object>(doc: PageDoc, id: string, group: "look" | "geo", device: Device, patch: Patch<T>): PageDoc {
  return withElement(doc, id, (element) => {
    const byDevice = { ...((element[group] as Record<string, T> | undefined) ?? {}) }
    const merged = { ...(byDevice[device] ?? {}), ...patch } as T
    const cleaned = prune(merged)
    if (cleaned) byDevice[device] = cleaned
    else delete byDevice[device]
    return { ...element, [group]: prune(byDevice) }
  })
}

export const setLook = (doc: PageDoc, id: string, device: Device, patch: Patch<LookStyle>) => setGroup<LookStyle>(doc, id, "look", device, patch)
export const setGeo = (doc: PageDoc, id: string, device: Device, patch: Patch<Geometry>) => setGroup<Geometry>(doc, id, "geo", device, patch)

export function resetElement(doc: PageDoc, id: string): PageDoc {
  const elements = { ...doc.elements }
  delete elements[id]
  return { v: 1, elements }
}

/** The look value staff see for a device: mobile falls back to desktop (and says so). */
export function lookValue<K extends keyof LookStyle>(doc: PageDoc, id: string, device: Device, key: K): { value: LookStyle[K] | undefined; inherited: boolean } {
  const look = doc.elements[id]?.look
  const own = look?.[device]?.[key]
  if (own !== undefined) return { value: own, inherited: false }
  if (device === "mobile" && look?.desktop?.[key] !== undefined) return { value: look.desktop[key], inherited: true }
  return { value: undefined, inherited: false }
}

export const geoOf = (doc: PageDoc, id: string, device: Device): Geometry => doc.elements[id]?.geo?.[device] ?? {}

export const editedCount = (doc: PageDoc) => Object.keys(doc.elements).length
