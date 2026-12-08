import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { ArticlePage, articlePageDescription } from "@/components/blog/article-page"
import { getArticle, getArticleSlugs, getRelatedArticles } from "@/components/blog/articles"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { postFromDoc } from "@/ve/core/post"
import { docForKey, pageKey, seoOverrides } from "@/ve/core/server"
import { VeStyles } from "@/ve/core/styles"
import { PostArticle } from "@/ve/post-article"

/**
 * A blog post. Visitors see the version published from the editor if there is one (one KV read), otherwise the coded
 * article. Posts written in the editor exist only as editor documents. Signed-in staff in the editor see the draft.
 */
export function generateStaticParams() {
  return getArticleSlugs().map((slug) => ({ slug }))
}

const key = (slug: string) => pageKey(`/blog/${slug}`)

export async function generateMetadata({ params, searchParams }: BlogArticleRouteProps): Promise<Metadata> {
  const { slug } = await params
  const { doc } = await docForKey(key(slug), await searchParams)
  const article = getArticle(slug)
  if (doc) {
    const post = postFromDoc(doc)
    // An imported article whose summary staff haven't changed keeps the description search engines already have.
    const description = article && post.summary === article.summary ? articlePageDescription(article) : post.summary
    return { title: `${post.title} · EduVert`, description, ...seoOverrides(doc) }
  }
  if (!article) return { title: "Article · EduVert" }
  return {
    title: `${article.title} · EduVert`,
    description: articlePageDescription(article),
  }
}

export default async function BlogArticleRoute({ params, searchParams }: BlogArticleRouteProps) {
  const { slug } = await params
  const { doc, mode } = await docForKey(key(slug), await searchParams)
  const article = getArticle(slug) ?? null
  // The publishing checks compare a draft with the original: the coded article, or a new post's starting layout.
  const showPost = doc !== null || (mode === "check-base" && !article)
  if (!showPost && !article) notFound()
  const related = getRelatedArticles(article?.relatedSlugs ?? [])
  return (
    <>
      <SiteHeader />
      <main>
        {mode !== "live" ? <VeStyles doc={doc} editing mode={mode} /> : <VeStyles doc={doc} />}
        {showPost ? <PostArticle doc={doc} coded={article} related={related} editing={mode === "edit"} /> : <ArticlePage article={article!} related={related} />}
      </main>
      <SiteFooter />
    </>
  )
}

interface BlogArticleRouteProps {
  params: Promise<{ slug: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}
