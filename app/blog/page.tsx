import type { Metadata } from "next"
import { BlogPage } from "@/components/blog/blog-page"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { vePage } from "@/ve/core/page"
import { docForPage, publishedPosts, seoOverrides } from "@/ve/core/server"

const metadata: Metadata = {
  title: "Blog · EduVert",
  description: "Explore articles on digital marketing, SEO, performance marketing, AI tools, and building practical skills.",
}

async function BlogRoute() {
  const editorPosts = await publishedPosts()
  return (
    <>
      <SiteHeader />
      <main>
        <BlogPage editorPosts={editorPosts} />
      </main>
      <SiteFooter />
    </>
  )
}


/** Search and sharing fields staff set in the editor, over the coded ones. */
export async function generateMetadata({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const { doc } = await docForPage("/blog", await searchParams)
  return { ...metadata, ...seoOverrides(doc) }
}

// Visitors get the published edits (one KV read); signed-in staff in the editor get the draft.
export default vePage({ path: "/blog" }, BlogRoute)
