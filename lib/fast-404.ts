/**
 * Scanners probe every new site for files like /.env, /wp-login.php or /logs/laravel.log. Rendering the "not found"
 * page for each costs more CPU than Workers Free allows per request, so such requests get a tiny 404 instead.
 *
 * Real files (images, scripts, fonts) never reach the Worker: static assets are served first. So a request that does
 * reach it and names a file (an extension in the last part of the address) or a hidden path (a part starting with ".")
 * does not exist here. Pages, the editor, APIs, uploaded media, robots.txt and sitemap.xml are left alone.
 */
const ALWAYS_RENDER = /^\/(edit|api|media|_next|\.well-known)(\/|$)/
const ROUTES_WITH_EXTENSION = new Set(["/robots.txt", "/sitemap.xml"])

export function probeNotFound(request: Request): Response | null {
  const { pathname } = new URL(request.url)
  if (ALWAYS_RENDER.test(pathname) || ROUTES_WITH_EXTENSION.has(pathname)) return null
  const last = pathname.slice(pathname.lastIndexOf("/") + 1)
  const hidden = /\/\.[^/]/.test(pathname)
  if (!hidden && !last.includes(".")) return null
  return new Response("Not found", {
    status: 404,
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600", "x-robots-tag": "noindex" },
  })
}
