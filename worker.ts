/// <reference types="vite/client" />
import vinext from "vinext/server/fetch-handler"
import { withPageCache } from "./ve/core/page-cache"
import { probeNotFound } from "./lib/fast-404"
import { siteRedirect } from "./lib/legacy-redirects"

declare const __VE_BUILD__: string

/**
 * The Worker entry: vinext's handler behind the visitor page cache (ve/core/page-cache.ts), so a repeat page view
 * costs almost no CPU on Workers Free. Everything else (editor, APIs, navigations) goes straight to vinext.
 * Old eduvert.co (WordPress) addresses and bare eduvert.co are redirected first (lib/legacy-redirects.ts).
 */
type Handler = { fetch(request: Request, env: unknown, ctx: unknown): Promise<Response> }
const app = vinext as unknown as Handler

export default {
  fetch(request: Request, env: { VE_PUBLISHED?: { get(key: string): Promise<string | null> } }, ctx: { waitUntil(p: Promise<unknown>): void }) {
    const probe = probeNotFound(request)
    if (probe) return probe
    const redirect = siteRedirect(request)
    if (redirect) return redirect
    // In development the build id is fixed when the dev server starts, so a cached page would outlive code edits and
    // hydrate against newer client code (a hydration mismatch). Always render there; deploys get a new build id.
    if (import.meta.env.DEV) return app.fetch(request, env, ctx)
    return withPageCache(request, env, ctx, (r) => app.fetch(r, env, ctx), __VE_BUILD__)
  },
}
