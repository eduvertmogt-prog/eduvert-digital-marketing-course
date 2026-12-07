import { test } from "node:test"
import assert from "node:assert/strict"
import { probeNotFound } from "../lib/fast-404.ts"

const status = (path: string) => probeNotFound(new Request(`https://example.com${path}`))?.status ?? "render"

test("scanner probes for files and hidden paths get a plain 404 without rendering", () => {
  for (const p of ["/.env", "/.git/config", "/wp-login.php", "/logs/laravel.log", "/backup/site.sql", "/info.php.1", "/.config/docker-compose.override.yml"]) assert.equal(status(p), 404, p)
})

test("pages, the editor, APIs, media and the sitemap still render", () => {
  for (const p of ["/", "/about", "/blog/some-post", "/study-in-usa", "/edit", "/api/enquiries", "/media/abc.webp", "/_next/static/x.js", "/robots.txt", "/sitemap.xml", "/.well-known/security.txt"]) assert.equal(status(p), "render", p)
})
