"use client"

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react"
import { buildCss } from "../css"
import { DocError, emptyDoc, validateDoc, type Device, type PageDoc } from "../schema"
import { CSS_RULES, SITE } from "../site"
import { Canvas, type GeometryChange } from "./canvas"
import { editedCount, geoOf, setContent, setGeo } from "./doc-ops"
import { Inspector, type ElementInfo } from "./inspector"
import "./editor.css"

interface Staff {
  id: string
  email: string
  name: string
  role: "editor" | "publisher" | "admin"
}
interface PageState {
  path: string
  draft: PageDoc
  rev: number
  draftUpdatedAt: string | null
  draftUpdatedBy: string | null
  publishedRev: number | null
  publishedAt: string | null
  publishedBy: string | null
}
interface Version {
  id: string
  kind: string
  rev: number
  created_at: string
  by: string | null
  note: string | null
  has_doc: boolean
}
interface Original {
  text: string
  src: string
  alt: string
  count?: number
  suffix?: string
  grouped: boolean
}
interface NavItem {
  id: string
  label: string
  kind: string
  depth: number
}

const DESKTOP_WIDTH = 1280
const when = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : ""
const KIND_LABEL: Record<string, string> = {
  draft: "Draft saved",
  published: "Published",
  unpublished: "Unpublished",
  restored: "Restored to draft",
}

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, { ...init, headers: { "content-type": "application/json", ...(init?.headers ?? {}) }, credentials: "same-origin" })
  const body = (await response.json().catch(() => ({}))) as T & { error?: string; problems?: string[] }
  if (!response.ok) {
    const error = new Error(body.error ?? `Request failed (${response.status}).`) as Error & { status?: number; problems?: string[] }
    error.status = response.status
    error.problems = body.problems
    throw error
  }
  return body
}

/* ---------- sign-in ---------- */

function SignIn({ onSignedIn }: { onSignedIn(staff: Staff): void }) {
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setBusy(true)
    setError("")
    try {
      const { staff } = await api<{ staff: Staff }>("/edit/api/session", { method: "POST", body: JSON.stringify({ email: form.get("email"), password: form.get("password") }) })
      onSignedIn(staff)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <main className="vex-signin">
      <form onSubmit={submit}>
        <p className="vex-brand">{SITE.name}</p>
        <h1>Page editor</h1>
        <label>
          Email
          <input name="email" type="email" autoComplete="username" required />
        </label>
        <label>
          Password
          <input name="password" type="password" autoComplete="current-password" required />
        </label>
        {error ? <p className="vex-error" role="alert">{error}</p> : null}
        <button className="vex-btn primary" disabled={busy}>
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </main>
  )
}

/* ---------- the editor ---------- */

export function EditorApp() {
  const [staff, setStaff] = useState<Staff | null | undefined>(undefined)
  useEffect(() => {
    api<{ staff: Staff | null }>("/edit/api/session").then(({ staff }) => setStaff(staff), () => setStaff(null))
  }, [])
  if (staff === undefined) return <main className="vex-loading">Loading the editor…</main>
  if (!staff) return <SignIn onSignedIn={setStaff} />
  return <Editor staff={staff} onSignedOut={() => setStaff(null)} />
}

function Editor({ staff, onSignedOut }: { staff: Staff; onSignedOut(): void }) {
  const canPublish = staff.role !== "editor"
  const [path, setPath] = useState<string>(SITE.pages[0].path)
  const [device, setDevice] = useState<Device>("desktop")
  const [doc, setDoc] = useState<PageDoc>(emptyDoc())
  const [saved, setSaved] = useState<PageDoc>(emptyDoc())
  const [state, setState] = useState<PageState | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const [info, setInfo] = useState<ElementInfo | null>(null)
  const [past, setPast] = useState<{ doc: PageDoc; label: string; key?: string; at: number }[]>([])
  const [future, setFuture] = useState<{ doc: PageDoc; label: string }[]>([])
  const [message, setMessage] = useState<{ text: string; tone: "ok" | "error" | "info" } | null>(null)
  const [busy, setBusy] = useState("")
  const [showHistory, setShowHistory] = useState(false)
  const [versions, setVersions] = useState<Version[]>([])
  const [nav, setNav] = useState<NavItem[]>([])
  const [frameKey, setFrameKey] = useState(0)
  const [panelOpen, setPanelOpen] = useState(true)
  const [stage, setStage] = useState({ width: 1000, height: 700 })

  const iframe = useRef<HTMLIFrameElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const canvas = useRef<Canvas | null>(null)
  const docRef = useRef(doc)
  const deviceRef = useRef(device)
  const originals = useRef<Map<string, Original>>(new Map())
  const restoreScroll = useRef(0)
  docRef.current = doc
  deviceRef.current = device

  const dirty = useMemo(() => JSON.stringify(doc) !== JSON.stringify(saved), [doc, saved])
  const unpublishedChanges = state ? state.rev !== (state.publishedRev ?? -1) && state.rev > 0 : false
  const say = (text: string, tone: "ok" | "error" | "info" = "info") => setMessage({ text, tone })

  /* ----- applying the document to the canvas ----- */

  const applyToCanvas = useCallback((next: PageDoc) => {
    const c = canvas.current
    if (!c) return
    c.setCss(buildCss(next, CSS_RULES))
    for (const [id, original] of originals.current) {
      const element = next.elements[id]
      if (original.count !== undefined) c.setCounter(id, element?.count ?? original.count, element?.suffix ?? original.suffix ?? "", original.grouped)
      else if (original.src) c.setImage(id, element?.src ?? original.src, element?.alt ?? original.alt)
      else c.setText(id, element?.text ?? original.text)
    }
  }, [])

  useEffect(() => applyToCanvas(doc), [doc, applyToCanvas])

  /* ----- edits and undo ----- */

  const change = useCallback((next: PageDoc, label: string, mergeKey?: string) => {
    const current = docRef.current
    if (JSON.stringify(next) === JSON.stringify(current)) return
    setPast((stack) => {
      const last = stack[stack.length - 1]
      // Typing in one field (or dragging) is one undo step, not one per keystroke.
      if (mergeKey && last?.key === mergeKey && Date.now() - last.at < 1200) return [...stack.slice(0, -1), { ...last, at: Date.now() }]
      return [...stack.slice(-99), { doc: current, label, key: mergeKey, at: Date.now() }]
    })
    setFuture([])
    setDoc(next)
  }, [])

  const undo = useCallback(() => {
    setPast((stack) => {
      const last = stack[stack.length - 1]
      if (!last) return stack
      setFuture((f) => [...f, { doc: docRef.current, label: last.label }])
      setDoc(last.doc)
      say(`Undid: ${last.label}`)
      return stack.slice(0, -1)
    })
  }, [])
  const redo = useCallback(() => {
    setFuture((stack) => {
      const last = stack[stack.length - 1]
      if (!last) return stack
      setPast((p) => [...p, { doc: docRef.current, label: last.label, at: 0 }])
      setDoc(last.doc)
      say(`Redid: ${last.label}`)
      return stack.slice(0, -1)
    })
  }, [])

  const onKey = useCallback(
    (event: KeyboardEvent) => {
      const mod = event.metaKey || event.ctrlKey
      if (!mod) return
      const target = event.target as HTMLElement | null
      if (target && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))) return
      if (event.key.toLowerCase() === "z") {
        event.preventDefault()
        if (event.shiftKey) redo()
        else undo()
      } else if (event.key.toLowerCase() === "y") {
        event.preventDefault()
        redo()
      } else if (event.key.toLowerCase() === "s") {
        event.preventDefault()
        void saveRef.current()
      }
    },
    [undo, redo],
  )
  useEffect(() => {
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onKey])

  /* ----- the canvas ----- */

  const describe = useCallback((id: string | null) => {
    const facts = id ? canvas.current?.describe(id) : null
    setInfo(facts ? (facts as ElementInfo) : null)
  }, [])

  useEffect(() => {
    canvas.current = new Canvas(() => iframe.current, {
          onSelect: (id) => {
            setSelected(id)
            describe(id)
            if (id) setPanelOpen(true)
          },
          onGeometry: (id, g: GeometryChange, final) => {
            const next = setGeo(docRef.current, id, deviceRef.current, g)
            if (final) change(next, "Move or resize", `${id}:${deviceRef.current}:geo`)
            else {
              // Live while dragging: paint directly, record the undo step on release.
              canvas.current?.setCss(buildCss(next, CSS_RULES))
            }
            if (final) {
              describe(id)
              // Guardrail: free positioning must not hide the page's own links and buttons from visitors.
              window.setTimeout(() => {
                const covered = canvas.current?.coveredControls(id) ?? []
                // The warning clears itself once nothing is covered any more.
                if (!covered.length) setMessage((m) => (m?.text.startsWith("Careful: this now covers") ? null : m))
                else
                  say(`Careful: this now covers “${covered.slice(0, 2).join("”, “")}” on ${deviceRef.current}. Visitors won't be able to click it there. Move or resize it so the button is clear.`, "error")
              }, 150)
            }
          },
          onText: (id, text) => change(setContent(docRef.current, id, { text }), "Edit text"),
          geometryOf: (id) => geoOf(docRef.current, id, deviceRef.current),
        })
    return () => canvas.current?.detach()
  }, [change, describe])

  const loadOriginals = useCallback(async (pagePath: string) => {
    const html = await fetch(`${pagePath}?ve=base`, { credentials: "same-origin", cache: "no-store" }).then((r) => r.text())
    const parsed = new DOMParser().parseFromString(html, "text/html")
    const map = new Map<string, Original>()
    parsed.querySelectorAll<HTMLElement>("[data-ve]").forEach((el) => {
      const kind = el.dataset.veKind
      if (kind === "box" || el.dataset.veLock === "content") return
      const img = el instanceof HTMLImageElement ? el : kind === "image" ? el.querySelector("img") : null
      map.set(el.dataset.ve!, {
        text: (el.textContent ?? "").replace(/\s+/g, " ").trim(),
        src: img?.getAttribute("src") ?? "",
        alt: img?.getAttribute("alt") ?? "",
        count: kind === "counter" && el.dataset.count ? Number(el.dataset.count) : undefined,
        suffix: el.dataset.suffix,
        grouped: el.dataset.grouped === "true",
      })
    })
    originals.current = map
  }, [])

  const onFrameLoad = useCallback(() => {
    const c = canvas.current
    if (!c || !iframe.current?.contentDocument) return
    c.attach()
    const doc = iframe.current.contentDocument
    doc.addEventListener("keydown", onKey)
    applyToCanvas(docRef.current)
    const items: NavItem[] = []
    doc.querySelectorAll<HTMLElement>("[data-ve]").forEach((el) => {
      let depth = 0
      for (let p = el.parentElement?.closest("[data-ve]"); p; p = p.parentElement?.closest("[data-ve]")) depth++
      items.push({ id: el.dataset.ve!, label: el.dataset.veLabel ?? el.dataset.ve!, kind: el.dataset.veKind ?? "box", depth })
    })
    setNav(items)
    if (restoreScroll.current) iframe.current.contentWindow?.scrollTo(0, restoreScroll.current)
    if (selected) {
      c.select(selected)
      describe(selected)
    }
  }, [applyToCanvas, describe, onKey, selected])

  const reloadFrame = () => {
    restoreScroll.current = iframe.current?.contentWindow?.scrollY ?? 0
    setFrameKey((k) => k + 1)
  }

  /* ----- loading a page ----- */

  useEffect(() => {
    let cancelled = false
    setBusy("Opening the page…")
    Promise.all([api<PageState>(`/edit/api/page?path=${encodeURIComponent(path)}`), loadOriginals(path)])
      .then(([page]) => {
        if (cancelled) return
        setState(page)
        setDoc(page.draft)
        setSaved(page.draft)
        setPast([])
        setFuture([])
        setSelected(null)
        setInfo(null)
        restoreScroll.current = 0
        setFrameKey((k) => k + 1)
      })
      .catch((e) => {
        if ((e as { status?: number }).status === 401) onSignedOut()
        else say((e as Error).message, "error")
      })
      .finally(() => !cancelled && setBusy(""))
    return () => {
      cancelled = true
    }
  }, [path, loadOriginals, onSignedOut])

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (dirty) event.preventDefault()
    }
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [dirty])

  /* ----- stage size (desktop is shown scaled to fit) ----- */

  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const observer = new ResizeObserver(() => setStage({ width: el.clientWidth, height: el.clientHeight }))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  const frameWidth = device === "desktop" ? DESKTOP_WIDTH : 390
  const scale = device === "desktop" ? Math.min(1, (stage.width - 24) / DESKTOP_WIDTH) : Math.min(1, (stage.width - 24) / 390)
  const frameHeight = device === "desktop" ? Math.max(400, (stage.height - 24) / scale) : Math.min(844, (stage.height - 24) / scale)

  useEffect(() => {
    // Switching device changes which geometry the inspector edits; refresh its facts once the frame has resized.
    const t = window.setTimeout(() => describe(selected), 350)
    return () => window.clearTimeout(t)
  }, [device, selected, describe, doc])

  /* ----- save, publish, history ----- */

  const save = async (): Promise<PageState | null> => {
    if (!dirty && state && state.rev > 0) return state
    try {
      validateDoc(docRef.current, { fonts: SITE.fonts })
    } catch (e) {
      say((e as DocError).problems?.join(" ") ?? (e as Error).message, "error")
      return null
    }
    setBusy("Saving draft…")
    try {
      const next = await api<PageState>("/edit/api/page", { method: "PUT", body: JSON.stringify({ path, doc: docRef.current, rev: state?.rev ?? 0 }) })
      setState(next)
      setDoc(next.draft)
      setSaved(next.draft)
      say(`Draft saved at ${when(next.draftUpdatedAt)}. Visitors still see the published page.`, "ok")
      reloadFrame()
      return next
    } catch (e) {
      say((e as Error).message, "error")
      return null
    } finally {
      setBusy("")
    }
  }
  const saveRef = useRef(save)
  saveRef.current = save

  const publish = async () => {
    if (!window.confirm("Publish this page? Visitors will see your saved changes straight away.")) return
    const current = await save()
    if (!current) return
    setBusy("Publishing…")
    try {
      const next = await api<PageState>("/edit/api/publish", { method: "POST", body: JSON.stringify({ path, rev: current.rev }) })
      setState(next)
      say(`Published at ${when(next.publishedAt)}. The live page shows these changes now.`, "ok")
      if (showHistory) void openHistory()
    } catch (e) {
      say((e as Error).message, "error")
    } finally {
      setBusy("")
    }
  }

  const unpublish = async () => {
    if (!window.confirm("Unpublish? Visitors will see the original coded page again. Your draft is kept.")) return
    setBusy("Unpublishing…")
    try {
      const next = await api<PageState>("/edit/api/unpublish", { method: "POST", body: JSON.stringify({ path }) })
      setState(next)
      say("Unpublished. Visitors now see the original page.", "ok")
      void openHistory()
    } catch (e) {
      say((e as Error).message, "error")
    } finally {
      setBusy("")
    }
  }

  const openHistory = async () => {
    setShowHistory(true)
    try {
      setVersions((await api<{ versions: Version[] }>(`/edit/api/versions?path=${encodeURIComponent(path)}`)).versions)
    } catch (e) {
      say((e as Error).message, "error")
    }
  }

  const restore = async (version: Version, andPublish: boolean) => {
    if (dirty && !window.confirm("You have unsaved changes. Restoring replaces them. Continue?")) return
    if (andPublish && !window.confirm(`Restore this version and publish it? Visitors will see it straight away.`)) return
    setBusy("Restoring…")
    try {
      const next = await api<PageState>("/edit/api/restore", { method: "POST", body: JSON.stringify({ path, versionId: version.id, rev: state?.rev ?? 0, publish: andPublish }) })
      setState(next)
      setDoc(next.draft)
      setSaved(next.draft)
      setPast([])
      setFuture([])
      say(andPublish ? `Restored version #${version.id} and published it.` : `Restored version #${version.id} as the draft. Publish when ready.`, "ok")
      reloadFrame()
      void openHistory()
    } catch (e) {
      say((e as Error).message, "error")
    } finally {
      setBusy("")
    }
  }

  const upload = async (file: File) => {
    const form = new FormData()
    form.append("file", file)
    const response = await fetch("/edit/api/media", { method: "POST", body: form, credentials: "same-origin" })
    const body = (await response.json().catch(() => ({}))) as { src?: string; error?: string }
    if (!response.ok || !body.src) throw new Error(body.error ?? "Upload failed.")
    return body.src
  }

  const signOut = async () => {
    if (dirty && !window.confirm("You have unsaved changes. Sign out anyway?")) return
    await api("/edit/api/session", { method: "DELETE" }).catch(() => null)
    onSignedOut()
  }

  const selectId = (id: string | null) => {
    setSelected(id)
    canvas.current?.select(id)
    describe(id)
    if (id) canvas.current?.scrollTo(id)
  }

  /* ----- layout ----- */

  return (
    <div className={`vex-app${panelOpen ? "" : " panel-closed"}`}>
      <header className="vex-bar">
        <div className="vex-bar-group">
          <span className="vex-logo" title={SITE.name}>
            {SITE.key.toUpperCase()}
          </span>
          <select className="vex-select dark" value={path} onChange={(e) => (!dirty || window.confirm("Leave without saving?")) && setPath(e.target.value)} aria-label="Page">
            {SITE.pages.map((p) => (
              <option key={p.path} value={p.path}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
        <div className="vex-bar-group vex-devices" role="group" aria-label="Device">
          {(["desktop", "mobile"] as const).map((d) => (
            <button key={d} type="button" className={device === d ? "on" : ""} onClick={() => setDevice(d)} aria-pressed={device === d}>
              {d === "desktop" ? "🖥" : "📱"}
              <span className="vex-wide-only"> {d === "desktop" ? "Desktop" : "Mobile"}</span>
            </button>
          ))}
        </div>
        <div className="vex-bar-group">
          <button type="button" className="vex-icon" onClick={undo} disabled={!past.length} title={past.length ? `Undo: ${past[past.length - 1].label}` : "Nothing to undo"} aria-label="Undo">
            ↶
          </button>
          <button type="button" className="vex-icon" onClick={redo} disabled={!future.length} title="Redo" aria-label="Redo">
            ↷
          </button>
          <button type="button" className="vex-btn ghost" onClick={() => (showHistory ? setShowHistory(false) : void openHistory())}>
            History
          </button>
          <a className="vex-btn ghost vex-wide-only" href={`${path}?ve=edit`} target="_blank" rel="noreferrer" title="Opens your saved draft in a new tab (staff only)">
            Preview
          </a>
          <button type="button" className="vex-btn" onClick={() => void save()} disabled={!!busy || !dirty}>
            {dirty ? "Save draft" : "Saved"}
          </button>
          <button
            type="button"
            className="vex-btn primary"
            onClick={() => void publish()}
            disabled={!canPublish || !!busy || (!dirty && !unpublishedChanges)}
            title={canPublish ? "Publish the saved draft to the live site" : "Only a publisher can publish"}
          >
            Publish
          </button>
          <button type="button" className="vex-btn ghost vex-wide-only" onClick={() => void signOut()} title={`${staff.name} (${staff.role})`}>
            Sign out
          </button>
        </div>
      </header>

      <div className="vex-status" aria-live="polite">
        <span>
          {busy ||
            (dirty
              ? `Unsaved changes · ${editedCount(doc)} edited elements`
              : state?.publishedAt
                ? unpublishedChanges
                  ? `Draft saved ${when(state.draftUpdatedAt)} · not yet published (live version from ${when(state.publishedAt)})`
                  : `Live · published ${when(state.publishedAt)} by ${state.publishedBy ?? "staff"}`
                : state?.rev
                  ? `Draft saved ${when(state.draftUpdatedAt)} · never published (visitors see the coded page)`
                  : "No edits yet · visitors see the coded page")}
        </span>
        {message ? (
          <span className={`vex-msg ${message.tone}`}>
            {message.text}
            <button type="button" aria-label="Dismiss" onClick={() => setMessage(null)}>
              ×
            </button>
          </span>
        ) : null}
      </div>

      <aside className="vex-panel" aria-label={selected ? "Element settings" : "Page elements"}>
        <button type="button" className="vex-panel-toggle" onClick={() => setPanelOpen((o) => !o)}>
          {panelOpen ? "Hide panel ▾" : selected ? `Edit: ${info?.label ?? selected} ▴` : "Elements ▴"}
        </button>
        {selected && info ? (
          <>
            <button type="button" className="vex-back" onClick={() => selectId(null)}>
              ← All elements
            </button>
            <Inspector
              doc={doc}
              device={device}
              id={selected}
              info={info}
              canEditText
              change={change}
              upload={upload}
              selectParent={() => info.parent && selectId(info.parent)}
              startTyping={() => {
                const el = canvas.current?.element(selected)
                if (el) canvas.current?.startEditing(el)
              }}
            />
          </>
        ) : (
          <div className="vex-nav">
            <h2>Page elements</h2>
            <p className="vex-muted">Click an element on the page, or choose it here. Double-click text on the page to type.</p>
            <ul>
              {nav.map((item) => (
                <li key={item.id}>
                  <button type="button" style={{ paddingLeft: 8 + item.depth * 14 }} onClick={() => selectId(item.id)}>
                    <span>{item.label}</span>
                    <em>
                      {doc.elements[item.id] ? "● " : ""}
                      {item.kind}
                    </em>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </aside>

      <section className={`vex-stage ${device}`} ref={stageRef} aria-label="Page canvas">
        <div className="vex-frame-wrap" style={{ width: frameWidth * scale, height: frameHeight * scale }}>
          <iframe
            key={frameKey}
            ref={iframe}
            title="Page being edited"
            src={`${path}?ve=edit&f=${frameKey}`}
            onLoad={onFrameLoad}
            style={{ width: frameWidth, height: frameHeight, transform: `scale(${scale})` }}
          />
        </div>
      </section>

      {showHistory ? (
        <aside className="vex-history" aria-label="History">
          <div className="vex-history-head">
            <h2>History</h2>
            <button type="button" className="vex-icon" onClick={() => setShowHistory(false)} aria-label="Close history">
              ×
            </button>
          </div>
          <span className="vex-buttons vex-narrow-only">
            <a className="vex-btn" href={`${path}?ve=edit`} target="_blank" rel="noreferrer">
              Preview draft
            </a>
            <button type="button" className="vex-btn" onClick={() => void signOut()}>
              Sign out ({staff.name})
            </button>
          </span>
          {canPublish && state?.publishedAt ? (
            <button type="button" className="vex-btn danger" onClick={() => void unpublish()}>
              Unpublish this page
            </button>
          ) : null}
          <ol>
            {versions.map((v) => (
              <li key={v.id}>
                <p>
                  <strong>{KIND_LABEL[v.kind] ?? v.kind}</strong> · #{v.id}
                </p>
                <p className="vex-muted">
                  {when(v.created_at)} · {v.by ?? "staff"}
                  {v.note ? ` · ${v.note}` : ""}
                </p>
                {v.has_doc ? (
                  <span className="vex-buttons">
                    <button type="button" className="vex-link" onClick={() => void restore(v, false)}>
                      Restore as draft
                    </button>
                    {canPublish ? (
                      <button type="button" className="vex-link" onClick={() => void restore(v, true)}>
                        Restore &amp; publish
                      </button>
                    ) : null}
                  </span>
                ) : null}
              </li>
            ))}
            {!versions.length ? <li className="vex-muted">No history yet.</li> : null}
          </ol>
        </aside>
      ) : null}
    </div>
  )
}
