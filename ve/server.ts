import { neon, neonConfig } from "@neondatabase/serverless"
import { env } from "cloudflare:workers"
import { cookies } from "next/headers"
import { emptyDoc, validateDoc, type PageDoc } from "./schema"
import { SITE, isEditablePath } from "./site"

/**
 * Visual editor, server side. Same file in both sites.
 *
 * Storage (all on free plans):
 * - Postgres (Neon in production): staff, sessions, each page's draft, every saved version, uploaded-file records.
 *   Only staff actions touch it, so visitors never wake the database.
 * - Workers KV (`VE_PUBLISHED`): the published document of each page. Visitors' page views read only this.
 *   Publishing writes it; unpublishing deletes it, so an unpublished change disappears without waiting for a cache.
 * - R2 (`VE_MEDIA`): uploaded images, served from /media/… with long cache headers.
 *
 * Access: drafts, preview and every editor action need a signed-in staff session (an HttpOnly cookie holding a random
 * token; only its SHA-256 is stored). There is no shared secret in any URL and no website API key.
 */

interface KV {
  get(key: string, type: "json"): Promise<unknown>
  put(key: string, value: string): Promise<void>
  delete(key: string): Promise<void>
}
interface R2Object {
  body: ReadableStream
  httpMetadata?: { contentType?: string }
  httpEtag: string
  size: number
}
interface R2 {
  get(key: string): Promise<R2Object | null>
  put(key: string, value: ArrayBuffer, options: { httpMetadata: { contentType: string } }): Promise<unknown>
}
const bindings = env as unknown as { VE_PUBLISHED?: KV; VE_MEDIA?: R2 }

/** Publishing must never silently skip the live copy. */
function publishedStore(): KV {
  if (!bindings.VE_PUBLISHED) throw new HttpError(503, "The live page store (VE_PUBLISHED) is not configured, so nothing was published.")
  return bindings.VE_PUBLISHED
}

export type Role = "editor" | "publisher" | "admin"
export interface Staff {
  id: string
  email: string
  name: string
  role: Role
}
export const canPublish = (staff: Staff | null) => staff?.role === "publisher" || staff?.role === "admin"

const SESSION_COOKIE = "ve_session"
const SESSION_HOURS = 8

function sql() {
  const url = process.env.DATABASE_URL
  if (!url) throw new Error("DATABASE_URL is not configured.")
  // Local testing only: a stand-in for Neon in front of a local Postgres.
  if (process.env.NEON_FETCH_ENDPOINT) neonConfig.fetchEndpoint = process.env.NEON_FETCH_ENDPOINT
  return neon(url)
}
const query = async <T,>(text: string, params: unknown[] = []) => (await sql().query(text, params)) as T[]

/* ---------- passwords and sessions ---------- */

const encoder = new TextEncoder()
const b64 = (bytes: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
const unb64 = (text: string): Uint8Array<ArrayBuffer> => Uint8Array.from(atob(text.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0))
const sha256 = async (text: string) => b64(await crypto.subtle.digest("SHA-256", encoder.encode(text)))

const PBKDF2_ITERATIONS = 100_000

async function pbkdf2(password: string, salt: Uint8Array<ArrayBuffer>, iterations: number) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"])
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations }, key, 256))
}

export async function hashPassword(password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  return `pbkdf2-sha256$${PBKDF2_ITERATIONS}$${b64(salt)}$${b64(await pbkdf2(password, salt, PBKDF2_ITERATIONS))}`
}

async function passwordMatches(password: string, stored: string) {
  const [scheme, iterations, salt, hash] = stored.split("$")
  if (scheme !== "pbkdf2-sha256" || !salt || !hash) return false
  const actual = await pbkdf2(password, unb64(salt), Number(iterations))
  const expected = unb64(hash)
  if (actual.length !== expected.length) return false
  let diff = 0
  for (let i = 0; i < actual.length; i++) diff |= actual[i] ^ expected[i]
  return diff === 0
}

/** Same answer for an unknown email, a wrong password and a locked or disabled account. */
export async function signIn(email: string, password: string): Promise<{ token: string; staff: Staff } | null> {
  const [row] = await query<Staff & { password_hash: string; active: boolean; locked: boolean }>(
    `select id::text, email, name, role, password_hash, active, coalesce(locked_until > now(), false) as locked
       from ve_staff where lower(email) = lower($1)`,
    [email.trim()],
  )
  if (!row || !row.active || row.locked) return null
  if (!(await passwordMatches(password, row.password_hash))) {
    // Five wrong passwords lock the account for 15 minutes.
    await query(
      `update ve_staff set failed_count = failed_count + 1,
              locked_until = case when failed_count + 1 >= 5 then now() + interval '15 minutes' else locked_until end
        where id = $1`,
      [row.id],
    )
    return null
  }
  await query(`update ve_staff set failed_count = 0, locked_until = null where id = $1`, [row.id])
  const token = b64(crypto.getRandomValues(new Uint8Array(32)))
  await query(`insert into ve_sessions (token_hash, staff_id, expires_at) values ($1, $2, now() + make_interval(hours => $3))`, [
    await sha256(token),
    row.id,
    SESSION_HOURS,
  ])
  return { token, staff: { id: row.id, email: row.email, name: row.name, role: row.role } }
}

export async function signOut(token: string | undefined) {
  if (token) await query(`delete from ve_sessions where token_hash = $1`, [await sha256(token)])
}

export function sessionCookie(token: string, secure: boolean) {
  return `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${SESSION_HOURS * 3600}${secure ? "; Secure" : ""}`
}
export const clearedSessionCookie = `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0`

function tokenFromCookieHeader(header: string | null) {
  const match = header?.match(/(?:^|;\s*)ve_session=([A-Za-z0-9_-]{20,})/)
  return match?.[1]
}

async function staffForToken(token: string | undefined): Promise<Staff | null> {
  if (!token) return null
  const [row] = await query<Staff>(
    `select s.id::text, s.email, s.name, s.role
       from ve_sessions x join ve_staff s on s.id = x.staff_id
      where x.token_hash = $1 and x.expires_at > now() and s.active`,
    [await sha256(token)],
  )
  return row ?? null
}

export const staffForRequest = (request: Request) => staffForToken(tokenFromCookieHeader(request.headers.get("cookie")))
export const tokenForRequest = (request: Request) => tokenFromCookieHeader(request.headers.get("cookie"))

/** For server components (the page itself in edit mode). */
export async function staffFromCookies() {
  return staffForToken((await cookies()).get(SESSION_COOKIE)?.value)
}

/* ---------- request guards for the editor API ---------- */

export class HttpError extends Error {
  status: number
  extra: Record<string, unknown>
  constructor(status: number, message: string, extra: Record<string, unknown> = {}) {
    super(message)
    this.status = status
    this.extra = extra
  }
}

/** Editor API calls must come from this site's own pages (the session cookie is also SameSite=Strict). */
export function assertSameOrigin(request: Request) {
  const origin = request.headers.get("origin")
  if (!origin || origin !== new URL(request.url).origin) throw new HttpError(403, "Requests must come from the editor.")
}

export async function requireStaff(request: Request, publish = false) {
  const staff = await staffForRequest(request)
  if (!staff) throw new HttpError(401, "Sign in to the editor.")
  if (publish && !canPublish(staff)) throw new HttpError(403, "Only a publisher can do this.")
  return staff
}

export function assertEditablePath(path: unknown): string {
  if (typeof path !== "string" || !isEditablePath(path)) throw new HttpError(400, "This page is not set up for the editor.")
  return path
}

export function errorResponse(error: unknown) {
  if (error instanceof HttpError) return Response.json({ error: error.message, ...error.extra }, { status: error.status })
  const problems = (error as { problems?: string[] }).problems
  if (problems) return Response.json({ error: "Some changes are not allowed.", problems }, { status: 422 })
  console.error("[ve]", error)
  return Response.json({ error: "Something went wrong. Nothing was changed." }, { status: 500 })
}

/* ---------- pages, versions, publishing ---------- */

export interface PageState {
  path: string
  draft: PageDoc
  rev: number
  draftUpdatedAt: string | null
  draftUpdatedBy: string | null
  publishedRev: number | null
  publishedAt: string | null
  publishedBy: string | null
}

export async function pageState(path: string): Promise<PageState> {
  const [row] = await query<{
    draft: PageDoc
    draft_rev: number
    draft_updated_at: string | null
    draft_by: string | null
    published_rev: number | null
    published_at: string | null
    published_by: string | null
  }>(
    `select p.draft, p.draft_rev, p.draft_updated_at, d.name as draft_by, p.published_rev, p.published_at, u.name as published_by
       from ve_pages p left join ve_staff d on d.id = p.draft_updated_by left join ve_staff u on u.id = p.published_by
      where p.path = $1`,
    [path],
  )
  return {
    path,
    draft: row?.draft ?? emptyDoc(),
    rev: row?.draft_rev ?? 0,
    draftUpdatedAt: row?.draft_updated_at ?? null,
    draftUpdatedBy: row?.draft_by ?? null,
    publishedRev: row?.published_rev ?? null,
    publishedAt: row?.published_at ?? null,
    publishedBy: row?.published_by ?? null,
  }
}

const conflict = (state: PageState) =>
  new HttpError(409, "Someone else saved this page since you opened it. Reload to see their changes.", { rev: state.rev })

/** Save the draft (validated). `expectedRev` stops two people silently overwriting each other. */
export async function saveDraft(staff: Staff, path: string, input: unknown, expectedRev: number, kind: "draft" | "restored" = "draft", note: string | null = null) {
  const doc = validateDoc(input, { fonts: SITE.fonts })
  const rows = await query<{ draft_rev: number }>(
    `insert into ve_pages (path, draft, draft_rev, draft_updated_at, draft_updated_by) values ($1, $2::jsonb, 1, now(), $3)
     on conflict (path) do update set draft = excluded.draft, draft_rev = ve_pages.draft_rev + 1, draft_updated_at = now(),
            draft_updated_by = excluded.draft_updated_by
      where ve_pages.draft_rev = $4
     returning draft_rev`,
    [path, JSON.stringify(doc), staff.id, expectedRev],
  )
  if (!rows[0]) throw conflict(await pageState(path))
  await query(`insert into ve_versions (path, kind, doc, rev, created_by, note) values ($1, $2, $3::jsonb, $4, $5, $6)`, [
    path,
    kind,
    JSON.stringify(doc),
    rows[0].draft_rev,
    staff.id,
    note,
  ])
  return pageState(path)
}

/** Publish the saved draft: the database records it, then KV serves it to visitors. */
export async function publish(staff: Staff, path: string, expectedRev: number) {
  const store = publishedStore()
  const state = await pageState(path)
  if (state.rev !== expectedRev || state.rev === 0) throw state.rev === 0 ? new HttpError(409, "Save a draft before publishing.") : conflict(state)
  const doc = validateDoc(state.draft, { fonts: SITE.fonts })
  await query(`update ve_pages set published = $2::jsonb, published_rev = draft_rev, published_at = now(), published_by = $3 where path = $1`, [
    path,
    JSON.stringify(doc),
    staff.id,
  ])
  await query(`insert into ve_versions (path, kind, doc, rev, created_by) values ($1, 'published', $2::jsonb, $3, $4)`, [path, JSON.stringify(doc), state.rev, staff.id])
  await store.put(`page:${path}`, JSON.stringify({ doc, rev: state.rev, at: new Date().toISOString() }))
  return pageState(path)
}

/** Take the page's edits off the live site: visitors see the coded page again at once. The draft stays. */
export async function unpublish(staff: Staff, path: string) {
  const store = publishedStore()
  await query(`update ve_pages set published = null, published_rev = null, published_at = null, published_by = null where path = $1`, [path])
  await query(`insert into ve_versions (path, kind, doc, rev, created_by) values ($1, 'unpublished', null, coalesce((select draft_rev from ve_pages where path = $1), 0), $2)`, [path, staff.id])
  await store.delete(`page:${path}`)
  return pageState(path)
}

export async function versions(path: string) {
  return query<{ id: string; kind: string; rev: number; created_at: string; by: string | null; note: string | null; has_doc: boolean }>(
    `select v.id::text, v.kind, v.rev, v.created_at, s.name as by, v.note, v.doc is not null as has_doc
       from ve_versions v left join ve_staff s on s.id = v.created_by
      where v.path = $1 order by v.id desc limit 100`,
    [path],
  )
}

/** Copy an earlier version into the draft (and optionally publish it straight away). */
export async function restore(staff: Staff, path: string, versionId: string, expectedRev: number, andPublish: boolean) {
  const [version] = await query<{ doc: PageDoc | null; created_at: string }>(`select doc, created_at from ve_versions where id = $1 and path = $2`, [versionId, path])
  if (!version?.doc) throw new HttpError(404, "That version has no content to restore.")
  const state = await saveDraft(staff, path, version.doc, expectedRev, "restored", `Restored version #${versionId}`)
  return andPublish ? publish(staff, path, state.rev) : state
}

/* ---------- what a page renders ---------- */

/** Published document for visitors: one KV read, no database. Null (the coded page) if nothing is published. */
export async function publishedDoc(path: string): Promise<PageDoc | null> {
  try {
    const stored = (await bindings.VE_PUBLISHED?.get(`page:${path}`, "json")) as { doc?: PageDoc } | null
    return stored?.doc ? validateDoc(stored.doc, { fonts: SITE.fonts }) : null
  } catch (error) {
    // A broken or missing published document must never take the page down: show the coded page.
    console.error("[ve] published document unreadable", path, error)
    return null
  }
}

/**
 * The document a page should render. `?ve=edit` shows the saved draft, but only to signed-in staff; everyone else
 * (including someone who copies the URL) gets the published page.
 */
export async function docForPage(path: string, searchParams: Record<string, string | string[] | undefined> | undefined) {
  const mode = searchParams?.ve
  if (mode === "edit" || mode === "base") {
    const staff = await staffFromCookies().catch(() => null)
    // "base" is the coded page with no edits at all; the editor reads it to know each element's original content.
    if (staff) return { doc: mode === "edit" ? (await pageState(path)).draft : null, editing: true }
  }
  return { doc: await publishedDoc(path), editing: false }
}

/* ---------- media ---------- */

const IMAGE_TYPES: Record<string, { ext: string; magic: (b: Uint8Array) => boolean }> = {
  "image/jpeg": { ext: "jpg", magic: (b) => b[0] === 0xff && b[1] === 0xd8 },
  "image/png": { ext: "png", magic: (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 },
  "image/webp": { ext: "webp", magic: (b) => b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50 },
  "image/gif": { ext: "gif", magic: (b) => b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46 },
}
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024

/** Stores an image in R2. SVG is not accepted (it can carry scripts). */
export async function storeImage(staff: Staff, file: File) {
  if (!bindings.VE_MEDIA) throw new HttpError(503, "Image storage is not configured.")
  const type = IMAGE_TYPES[file.type]
  if (!type) throw new HttpError(415, "Upload a JPEG, PNG, WebP or GIF image.")
  if (file.size > MAX_UPLOAD_BYTES) throw new HttpError(413, "Images must be 5 MB or smaller.")
  const bytes = await file.arrayBuffer()
  if (!type.magic(new Uint8Array(bytes.slice(0, 16)))) throw new HttpError(415, "That file is not the image type it claims to be.")
  const stem = file.name.toLowerCase().replace(/\.[a-z0-9]+$/, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "image"
  const key = `${SITE.key}/${new Date().toISOString().slice(0, 7)}/${b64(crypto.getRandomValues(new Uint8Array(6))).toLowerCase().replace(/[^a-z0-9]/g, "x")}-${stem}.${type.ext}`
  await bindings.VE_MEDIA.put(key, bytes, { httpMetadata: { contentType: file.type } })
  await query(`insert into ve_media (key, filename, content_type, bytes, uploaded_by) values ($1, $2, $3, $4, $5)`, [key, file.name.slice(0, 200), file.type, file.size, staff.id])
  return `/media/${key}`
}

export async function mediaResponse(key: string) {
  if (!/^[a-z0-9][a-z0-9/._-]{0,160}$/.test(key) || key.includes("..")) return new Response("Not found", { status: 404 })
  const object = await bindings.VE_MEDIA?.get(key)
  if (!object) return new Response("Not found", { status: 404 })
  return new Response(object.body, {
    headers: {
      "content-type": object.httpMetadata?.contentType ?? "application/octet-stream",
      "cache-control": "public, max-age=31536000, immutable",
      etag: object.httpEtag,
      "x-content-type-options": "nosniff",
    },
  })
}
