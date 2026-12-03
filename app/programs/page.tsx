import type { Metadata } from "next"
import { LearningFormats } from "@/components/programs/learning-formats"
import { PageFaq } from "@/components/programs/page-faq"
import { ProgramCatalog } from "@/components/programs/program-catalog"
import { ProgramComparison } from "@/components/programs/program-comparison"
import { programQuestions } from "@/components/programs/program-content"
import { ProgramsHero } from "@/components/programs/programs-hero"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { vePage } from "@/ve/core/page"
import { docForPage, seoOverrides } from "@/ve/core/server"

const metadata: Metadata = {
  title: "Programs · EduVert",
  description: "Explore practical Digital Marketing and Data Analytics courses designed around hands-on learning, real projects, and expert guidance.",
}

function ProgramsPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <ProgramsHero />
        <ProgramCatalog />
        <ProgramComparison />
        <LearningFormats />
        <PageFaq
          id="program-questions"
          headingId="program-questions-heading"
          title="Frequently Asked Questions"
          intro="A few things to know before choosing a course."
          questions={programQuestions}
        />
      </main>
      <SiteFooter />
    </>
  )
}


/** Search and sharing fields staff set in the editor, over the coded ones. */
export async function generateMetadata({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const { doc } = await docForPage("/programs", await searchParams)
  return { ...metadata, ...seoOverrides(doc) }
}

// Visitors get the published edits (one KV read); signed-in staff in the editor get the draft.
export default vePage({ path: "/programs" }, ProgramsPage)
