/**
 * Imports the coded blog articles into the visual editor as posts (drafts: visitors keep seeing the coded article until
 * a post is edited and published). Runs through the editor's own API as a signed-in editor, so every post passes the
 * same validation as a person's edits. Posts already in the editor are skipped, so it can be run again safely.
 *
 *   VE_EMAIL=… VE_PASSWORD=… node --import ./tests/register.mjs scripts/import-posts-to-editor.ts [http://localhost:5185]
 */
import type { ArticleBlock, ArticleInline } from "@/components/blog/article-types"
import { getArticle, getArticleSlugs } from "@/components/blog/articles"
import { postToDoc, toMarkup } from "@/ve/core/post"
import { editorClient } from "@/ve/core/post-import"
import type { PostBlock } from "@/ve/core/post"

const base = process.argv[2] ?? "http://localhost:5185"
const email = process.env.VE_EMAIL ?? ""
const password = process.env.VE_PASSWORD ?? ""
if (!email || !password) throw new Error("Set VE_EMAIL and VE_PASSWORD (an editor account with the 'pages' permission).")

const markup = (inlines: ArticleInline[] | string) => (typeof inlines === "string" ? inlines : toMarkup(inlines))

function blocks(source: ArticleBlock[]): Omit<PostBlock, "key">[] {
  return source.map((b): Omit<PostBlock, "key"> => {
    switch (b.type) {
      case "paragraph":
        return { kind: "paragraph", text: markup(b.inlines) }
      case "heading":
        return { kind: b.level === 2 ? "heading" : "subheading", text: b.text }
      case "list":
        return { kind: b.ordered ? "numbered" : "list", text: b.items.map((item) => markup(item).replace(/\n+/g, " ")).join("\n") }
      case "table":
        return { kind: "table", text: b.rows.map((row) => row.map((cell) => markup(cell).replace(/\|/g, "/").replace(/\n+/g, " ")).join(" | ")).join("\n") }
    }
  })
}

const client = await editorClient(base, email, password)
const existing = await client.existing()
let made = 0
let skipped = 0
const failed: string[] = []
for (const slug of getArticleSlugs()) {
  if (existing.has(`page:/blog/${slug}`)) {
    skipped++
    continue
  }
  const a = getArticle(slug)!
  const doc = postToDoc({ title: a.title, summary: a.summary, category: a.category, date: a.publishedOn, image: null, blocks: blocks(a.blocks) })
  const r = await client.createPost(a.title, slug, doc)
  if (r.status === 200) made++
  else failed.push(`${slug}: ${r.status} ${JSON.stringify(r.body).slice(0, 300)}`)
}
console.log(`Imported ${made}, already there ${skipped}, failed ${failed.length}.`)
for (const f of failed) console.log("  ", f)
