/**
 * Imports the coded blog articles into the visual editor as posts (drafts: visitors keep seeing the coded article until
 * a post is edited and published). Posts already in the editor are skipped, so it can be run again safely: nothing is
 * duplicated and a post staff have edited is never overwritten.
 *
 * Production (editors sign in only through the CRM): writes straight to this site's editor database with the editor's
 * own checks (ve/core/post-import.ts importPostsToDatabase), in one transaction. A dry run unless --write is given.
 *
 *   DATABASE_URL=… VE_IMPORT_AS=<editor email> node --import ./tests/register.mjs scripts/import-posts-to-editor.ts --database [--write]
 *
 * Local development (password sign-in on): through the editor's API as a signed-in editor.
 *
 *   VE_EMAIL=… VE_PASSWORD=… node --import ./tests/register.mjs scripts/import-posts-to-editor.ts [http://localhost:5185]
 */
import type { ArticleBlock, ArticleInline } from "@/components/blog/article-types"
import { getArticle, getArticleSlugs } from "@/components/blog/articles"
import { postToDoc, toMarkup } from "@/ve/core/post"
import { editorClient, importPostsToDatabase } from "@/ve/core/post-import"
import type { PostBlock } from "@/ve/core/post"
import { SITE_RULES } from "@/ve/site"

const args = process.argv.slice(2)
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

// The cover photo stays the coded article's (ve/post-article.tsx uses it while the post has none), as do related articles.
const posts = getArticleSlugs().map((slug) => {
  const a = getArticle(slug)!
  return { slug, title: a.title, doc: postToDoc({ title: a.title, summary: a.summary, category: a.category, date: a.publishedOn, image: null, blocks: blocks(a.blocks) }) }
})

if (args.includes("--database")) {
  const url = process.env.DATABASE_URL ?? ""
  const staffEmail = process.env.VE_IMPORT_AS ?? ""
  if (!url || !staffEmail) throw new Error("Set DATABASE_URL and VE_IMPORT_AS (the editor account the posts are recorded as created by).")
  const write = args.includes("--write")
  const r = await importPostsToDatabase({ url, staffEmail, postPrefix: SITE_RULES.postPrefix, posts, rules: SITE_RULES, write })
  console.log(`${write ? "Imported" : "Dry run: would import"} ${write ? r.imported : r.toImport.length} of ${r.total}; already in the editor ${r.alreadyThere.length}.`)
} else {
  const base = args.find((a) => !a.startsWith("--")) ?? "http://localhost:5185"
  const email = process.env.VE_EMAIL ?? ""
  const password = process.env.VE_PASSWORD ?? ""
  if (!email || !password) throw new Error("Set VE_EMAIL and VE_PASSWORD (an editor account with the 'pages' permission), or use --database.")
  const client = await editorClient(base, email, password)
  const existing = await client.existing()
  let made = 0
  let skipped = 0
  const failed: string[] = []
  for (const p of posts) {
    if (existing.has(`page:${SITE_RULES.postPrefix}/${p.slug}`)) {
      skipped++
      continue
    }
    const r = await client.createPost(p.title, p.slug, p.doc)
    if (r.status === 200) made++
    else failed.push(`${p.slug}: ${r.status} ${JSON.stringify(r.body).slice(0, 300)}`)
  }
  console.log(`Imported ${made}, already there ${skipped}, failed ${failed.length}.`)
  for (const f of failed) console.log("  ", f)
}
