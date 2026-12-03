import assert from "node:assert/strict"
import { describe, test } from "node:test"
import { buildCss } from "../ve/css.ts"
import { geoOf, lookValue, resetElement, setContent, setGeo, setLook } from "../ve/editor/doc-ops.ts"
import { DocError, emptyDoc, validateDoc } from "../ve/schema.ts"
import { CSS_RULES, SITE } from "../ve/site.ts"

/* Visual editor: document validation, CSS output and the editing helpers. Same file in both sites. */

const rules = { fonts: SITE.fonts }
const problems = (input: unknown) => {
  try {
    validateDoc(input, rules)
    return []
  } catch (error) {
    return (error as DocError).problems
  }
}

describe("page documents are validated against allow-lists", () => {
  test("a normal edit passes and is cleaned", () => {
    const doc = validateDoc(
      {
        v: 1,
        elements: {
          "hero.title": { text: "New\u0007 title", look: { desktop: { color: "#1769C2", fontSize: 44.04, fontWeight: 640 } }, geo: { desktop: { x: -40, y: 30, width: 600 } } },
        },
      },
      rules,
    )
    assert.equal(doc.elements["hero.title"].text, "New title")
    assert.deepEqual(doc.elements["hero.title"].look?.desktop, { color: "#1769c2", fontSize: 44, fontWeight: 600 })
  })
  test("CSS injection, unknown properties, bad ids and out-of-range values are refused", () => {
    assert.match(problems({ v: 1, elements: { a: { look: { desktop: { color: "red;}body{display:none" } } } } }).join(), /colour/)
    assert.match(problems({ v: 1, elements: { a: { look: { desktop: { position: "fixed" } } } } }).join(), /not an editable property/)
    assert.match(problems({ v: 1, elements: { 'x"]{}body{': { text: "x" } } }).join(), /not an element id/)
    assert.match(problems({ v: 1, elements: { a: { geo: { desktop: { x: 99999 } } } } }).join(), /between/)
    assert.match(problems({ v: 1, elements: { a: { look: { tablet: { fontSize: 12 } } } } }).join(), /desktop or mobile/)
    assert.match(problems({ v: 1, elements: { a: { look: { desktop: { fontFamily: "Comic Sans" } } } } }).join(), /fonts/)
    assert.match(problems({ v: 1, elements: { a: { src: "javascript:alert(1)" } } }).join(), /uploaded image/)
    assert.match(problems({ v: 1, elements: { a: { src: "https://elsewhere.example/x.png" } } }).join(), /uploaded image/)
    assert.match(problems({ v: 1, elements: { a: { look: { desktop: { backgroundImage: 'x.png") ;}' } } } } }).join(), /uploaded image/)
    assert.match(problems({ v: 1, elements: { a: { count: -1 } } }).join(), /whole number/)
    assert.match(problems({ v: 1, elements: { a: { script: "x" } } }).join(), /not editable/)
  })
  test("uploaded and site images are accepted", () => {
    assert.deepEqual(problems({ v: 1, elements: { a: { src: "/media/dm/2026-12/ab12-photo.png" }, b: { src: "/reach/courses.jpg" } } }), [])
  })
})

describe("CSS output", () => {
  test("look applies everywhere; geometry is per device; moves use translate, never transform", () => {
    const css = buildCss(
      {
        v: 1,
        elements: {
          t: { look: { desktop: { fontSize: 44, color: "#112233" }, mobile: { fontSize: 30 } }, geo: { desktop: { x: -40, y: 30 }, mobile: { hidden: true } } },
        },
      },
      CSS_RULES,
    )
    assert.match(css, /^\[data-ve="t"\]\{font-size:44px !important;color:#112233 !important/)
    assert.match(css, new RegExp(`@media \\(min-width:${SITE.mobileMax + 1}px\\)\\{\\[data-ve="t"\\]\\{translate:-40px 30px !important\\}\\}`))
    assert.match(css, new RegExp(`@media \\(max-width:${SITE.mobileMax}px\\)\\{\\[data-ve="t"\\]\\{font-size:30px !important\\}\\[data-ve="t"\\]\\{display:none !important\\}\\}`))
    assert.doesNotMatch(css, /transform|opacity/)
  })
  test("an empty or missing document adds nothing", () => {
    assert.equal(buildCss(null, CSS_RULES), "")
    assert.equal(buildCss(emptyDoc(), CSS_RULES), "")
  })
})

describe("editing helpers", () => {
  test("setting and clearing values; reset returns to the coded design", () => {
    let doc = setLook(emptyDoc(), "t", "desktop", { color: "#112233" })
    doc = setGeo(doc, "t", "mobile", { x: 5 })
    doc = setContent(doc, "t", { text: "Hi" })
    assert.deepEqual(lookValue(doc, "t", "mobile", "color"), { value: "#112233", inherited: true })
    assert.deepEqual(geoOf(doc, "t", "desktop"), {})
    doc = setLook(doc, "t", "desktop", { color: null })
    assert.equal(doc.elements.t.look, undefined)
    assert.deepEqual(resetElement(doc, "t"), emptyDoc())
  })
})
