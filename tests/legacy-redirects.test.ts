import { test } from "node:test"
import assert from "node:assert/strict"
import { readdirSync } from "node:fs"
import { legacyTarget, siteRedirect } from "../lib/legacy-redirects.ts"

const location = (url: string, method = "GET") => {
  const r = siteRedirect(new Request(url, { method }))
  return r ? `${r.status} ${r.headers.get("location")}` : null
}

test("old WordPress posts land on their new pages", () => {
  assert.equal(location("https://www.eduvert.co/top-10-youtube-channels-every-digital-marketer-should-subscribe-to/"),
    "301 https://www.eduvert.co/blog/top-10-youtube-channels-every-digital-marketer-should-subscribe-to")
  // Study-abroad posts moved to the Study Abroad website; posts not carried over go to the blog.
  assert.match(location("https://www.eduvert.co/is-digital-marketing-a-good-career-in-2022/") ?? "", /^301 https:\/\/www\.eduvert\.co\/blog$/)
  assert.equal(legacyTarget("/category/seo-freelancing/"), "/blog")
  assert.equal(legacyTarget("/tag/seo/page/2/"), "/blog")
})

test("old pages go to their replacements, keeping ad parameters", () => {
  assert.equal(location("https://www.eduvert.co/digital-marketing-landing-page/?gclid=abc&utm_source=google"),
    "301 https://www.eduvert.co/programs/professional-digital-marketing?gclid=abc&utm_source=google")
  assert.equal(location("https://www.eduvert.co/study-in-canada/"), "301 https://eduvertoverseas.com/study-in-canada")
  // Encoded slugs (one old post has Cyrillic letters) match however the browser encodes them.
  assert.equal(legacyTarget("/car%D0%B5%D0%B5r-growth-in-digital-mark%D0%B5ting-climbing-th%D0%B5-corporat%D0%B5-ladd%D0%B5r/"),
    legacyTarget("/car%d0%b5%d0%b5r-growth-in-digital-mark%d0%b5ting-climbing-th%d0%b5-corporat%d0%b5-ladd%d0%b5r"))
})

test("bare eduvert.co goes to www in one step; other addresses and forms are left alone", () => {
  assert.equal(location("https://eduvert.co/about?x=1"), "301 https://www.eduvert.co/about?x=1")
  assert.equal(location("https://eduvert.co/study-in-usa/"), "301 https://eduvertoverseas.com/study-in-usa")
  assert.equal(location("https://eduvert.co/digital-marketing/"), "301 https://www.eduvert.co/programs/professional-digital-marketing")
  assert.equal(location("https://www.eduvert.co/about"), null)
  assert.equal(location("https://x.workers.dev/digital-marketing"), "301 https://x.workers.dev/programs/professional-digital-marketing")
  assert.equal(location("https://eduvert.co/api/demo", "POST"), null)
})

test("the course pages and the ad landing page are served, not redirected", () => {
  for (const path of ["/programs/professional-digital-marketing", "/seo-course-in-navi-mumbai", "/sem-course", "/smm-course", "/data-analytics-python"]) {
    assert.equal(location(`https://www.eduvert.co${path}?gclid=abc`), null, path)
  }
  assert.equal(location("https://www.eduvert.co/landing/programs/professional-digital-marketing?gclid=abc"), null)
  assert.equal(location("https://www.eduvert.co/landing/b/programs/professional-digital-marketing?gclid=abc"), null)
})

test("no redirect hides a page this website serves", () => {
  for (const entry of readdirSync(new URL("../app", import.meta.url), { withFileTypes: true })) {
    if (entry.isDirectory() && !entry.name.startsWith("[") && !entry.name.startsWith("(")) assert.equal(legacyTarget(`/${entry.name}`), null, entry.name)
  }
})
