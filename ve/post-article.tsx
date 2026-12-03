import type { ReactNode } from "react"
import { ArticleContents } from "@/components/blog/article-contents"
import { PracticeCta, RelatedArticles } from "@/components/blog/article-page"
import type { ArticleRecord, RelatedArticle } from "@/components/blog/article-types"
import { EditorialCover } from "@/components/blog/editorial-cover"
import { formatArticleDate } from "@/components/blog/format-article-date"
import { blogHref } from "@/components/site-nav"
import { ve, veListAttrs } from "./core/attrs"
import { headingIds, lines, listItems, numberedStart, parseInline, POST_BLOCK_LABEL, POST_BODY, postFromDoc, safeHref, tableRows, type PostBlock } from "./core/post"
import type { PageDoc } from "./core/schema"

/**
 * A blog post from the editor, in the site's own article design (components/blog/article-page.tsx: same markup and
 * classes), with every part prepared for editing. `coded` is the original article, when the post was imported from
 * one: its cover photo is used unless staff choose another, and its related articles stay.
 */
const STRONG = "font-eduvert-700"
const LINK = "font-eduvert-700 text-eduvert-link underline decoration-eduvert-link/30 underline-offset-2 hover:text-eduvert-action-primary"
const CELL = "border border-eduvert-border-subtle px-3 py-2 align-top"

function Inline({ text }: { text: string }) {
  return (
    <>
      {parseInline(text).map((part, i) => {
        if (part.type === "strong") return <strong key={i} className={STRONG}>{part.text}</strong>
        if (part.type === "em") return <em key={i}>{part.text}</em>
        if (part.type === "br") return <br key={i} />
        if (part.type === "link") {
          const href = safeHref(part.href)
          if (!href) return part.text
          const external = href.startsWith("http")
          return (
            <a key={i} href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined} className={LINK}>
              {part.strong ? <strong className={STRONG}>{part.text}</strong> : part.text}
            </a>
          )
        }
        return part.text
      })}
    </>
  )
}

const fmt = (kind: "inline" | "lines" | "table", text: string) => ({ "data-ve-format": kind, "data-ve-source": text, "data-ve-cls-strong": STRONG, "data-ve-cls-link": LINK, ...(kind === "table" ? { "data-ve-cls-cell": CELL } : {}) })

function Block({ block, index, ids }: { block: PostBlock; index: number; ids: Map<string, string> }): ReactNode {
  const id = `post.body.${block.key}`
  const item = { "data-ve-item": block.key, "data-ve-list": "post.body", "data-ve-variant": block.kind }
  const label = `${POST_BLOCK_LABEL[block.kind]} ${index + 1}`
  const text = ve(`${id}.text`, "text", label[0].toUpperCase() + label.slice(1), { max: POST_BODY.fields!.text.max })
  switch (block.kind) {
    case "heading":
      return <h2 id={ids.get(block.key)} className="scroll-mt-28 pt-4 eduvert-h2 tracking-[-0.02em] text-eduvert-text-primary" {...item} {...text}>{block.text}</h2>
    case "subheading":
    case "minorheading":
      return <h3 id={ids.get(block.key)} className="scroll-mt-28 pt-2 eduvert-h3 text-eduvert-text-primary" {...item} {...text}>{block.text}</h3>
    case "list":
    case "numbered": {
      const Tag = block.kind === "numbered" ? "ol" : "ul"
      const { start, items } = block.kind === "numbered" ? numberedStart(block.text) : { start: undefined, items: lines(block.text) }
      return (
        <Tag start={start} className={`${block.kind === "numbered" ? "list-decimal" : "list-disc"} space-y-2 pl-6 eduvert-body-large text-eduvert-text-primary`} {...item} {...text} {...fmt("lines", block.text)}>
          {listItems(items).map((entry, i) => (
            <li key={i}>
              <Inline text={entry.text} />
              {entry.sub.length ? (
                <Tag className={`${block.kind === "numbered" ? "list-decimal" : "list-disc"} space-y-2 pl-6`}>
                  {entry.sub.map((line, j) => (
                    <li key={j}>
                      <Inline text={line} />
                    </li>
                  ))}
                </Tag>
              ) : null}
            </li>
          ))}
        </Tag>
      )
    }
    case "table":
      return (
        <div className="overflow-x-auto" {...item}>
          <table className="w-full border-collapse text-left eduvert-body text-eduvert-text-primary" {...text} {...fmt("table", block.text)}>
            <tbody>
              {tableRows(block.text).map((row, r) => (
                <tr key={r}>
                  {row.map((cell, c) => (
                    <td key={c} className={CELL}>
                      <Inline text={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    case "quote":
      return (
        <blockquote className="border-l-4 border-eduvert-brand-blue pl-5 eduvert-body-large italic text-eduvert-text-primary" {...item} {...text} {...fmt("inline", block.text)}>
          <Inline text={block.text} />
        </blockquote>
      )
    case "spacer":
      // An empty line between blocks (imported articles use them for spacing); selectable so staff can remove it.
      return (
        <p className="eduvert-body-large text-eduvert-text-primary" {...item} {...ve(id, "box", `Empty line ${index + 1}`)}>
          {"\u00a0"}
        </p>
      )
    case "image":
      return block.image?.src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={block.image.src} alt={block.image.alt} className="h-auto w-full rounded-eduvert-16" loading="lazy" {...item} {...ve(`${id}.image`, "image", `Image ${index + 1}`)} />
      ) : (
        <div className="grid aspect-[16/9] place-items-center rounded-eduvert-16 border border-dashed border-eduvert-border-subtle eduvert-body text-eduvert-text-secondary" {...item} {...ve(`${id}.image`, "image", `Image ${index + 1}`)}>
          Choose an image
        </div>
      )
    default:
      return (
        <p className="eduvert-body-large text-eduvert-text-primary" {...item} {...text} {...fmt("inline", block.text)}>
          <Inline text={block.text} />
        </p>
      )
  }
}

export function PostArticle({ doc, coded, related, editing = false }: { doc: PageDoc | null; coded: ArticleRecord | null; related: RelatedArticle[]; editing?: boolean }) {
  const post = postFromDoc(doc)
  const codedImage = coded ? (coded.hero ?? coded.featuredImage) : null
  const image = post.image ?? (codedImage ? { src: codedImage.src, alt: codedImage.alt } : null)
  const ids = headingIds(post.blocks)
  const headings = post.blocks.flatMap((b) => (b.kind === "heading" ? [{ type: "heading" as const, level: 2 as const, id: ids.get(b.key)!, text: b.text }] : []))
  return (
    <>
      <article className="bg-eduvert-canvas-warm">
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-6 py-12 min-[1100px]:px-10 min-[1100px]:py-16 min-[1440px]:px-[120px]">
          <header className="flex max-w-[860px] flex-col gap-4">
            <a href={blogHref} className="w-fit eduvert-body font-eduvert-700 text-eduvert-link hover:text-eduvert-action-hover">
              ← Back to All Articles
            </a>
            <p className="eduvert-body text-eduvert-text-secondary">
              <span className="font-eduvert-700 text-eduvert-action-primary" {...ve("post.category", "text", "Category", { max: 40 })}>
                {post.category}
              </span>
              <span aria-hidden="true"> · </span>
              <time dateTime={post.date} data-ve-format="date" data-ve-source={post.date} data-ve-date-order="mdy" {...ve("post.date", "text", "Date (YYYY-MM-DD)", { max: 10, note: "Write the date as YYYY-MM-DD. Visitors see it written out." })}>
                {/^\d{4}-\d{2}-\d{2}$/.test(post.date) ? formatArticleDate(post.date) : post.date}
              </time>
            </p>
            <h1 className="eduvert-h1 text-eduvert-text-primary" {...ve("post.title", "text", "Title", { max: 140 })}>
              {post.title}
            </h1>
          </header>
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image.src} alt={image.alt || post.title} width={codedImage?.width} height={codedImage?.height} className="h-auto w-full rounded-eduvert-16" {...ve("post.image", "image", "Cover photo")} />
          ) : (
            <EditorialCover title={post.title} category={post.category} variant="hero" attrs={ve("post.image", "image", "Cover (choose a photo to replace the drawn cover)")} />
          )}
          <div className="grid gap-10 min-[1100px]:grid-cols-[minmax(0,1fr)_280px] min-[1100px]:gap-16">
            <div className="order-2 flex min-w-0 flex-col gap-5 min-[1100px]:order-1" {...veListAttrs("post.body", "Article body", POST_BODY, "block")}>
              {post.blocks.map((block, index) => (
                <Block key={block.key} block={block} index={index} ids={ids} />
              ))}
            </div>
            <div className="order-1 min-[1100px]:order-2">
              <ArticleContents headings={headings} />
            </div>
          </div>
        </div>
      </article>
      {/* The summary isn't part of the article; staff see it here while editing (the blog list and search use it). */}
      {editing ? (
        <div className="bg-eduvert-canvas-warm">
          <div className="mx-auto w-full max-w-[1440px] px-6 pb-8 min-[1100px]:px-10 min-[1440px]:px-[120px]">
            <p className="eduvert-support font-eduvert-700 text-eduvert-text-secondary">SUMMARY (shown on the blog list and in search results, not in the article)</p>
            <p className="max-w-[860px] eduvert-body text-eduvert-text-primary" {...ve("post.summary", "text", "Summary", { max: 320 })}>
              {post.summary}
            </p>
          </div>
        </div>
      ) : null}
      <RelatedArticles related={related} />
      <PracticeCta />
    </>
  )
}
