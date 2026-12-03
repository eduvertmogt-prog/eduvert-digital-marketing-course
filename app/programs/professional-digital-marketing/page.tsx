import type { Metadata } from "next"
import { FlagshipStickyDemo } from "@/components/programs/flagship-booking"
import { FlagshipComparison } from "@/components/programs/flagship-comparison"
import { PageFaq } from "@/components/programs/page-faq"
import { PracticalLearning } from "@/components/programs/practical-learning"
import { ProgramAudience } from "@/components/programs/program-audience"
import { ProgramBatches } from "@/components/programs/program-batches"
import { EnrolmentBand, ProgramCareer } from "@/components/programs/program-career"
import { ProgramCurriculum } from "@/components/programs/program-curriculum"
import { flagshipQuestions } from "@/components/programs/program-content"
import { ProgramHero } from "@/components/programs/program-hero"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { vePage } from "@/ve/core/page"
import { docForPage, seoOverrides } from "@/ve/core/server"

const metadata: Metadata = {
  title: "Professional Digital Marketing Program with AI · EduVert",
  description: "Learn digital marketing with AI in four months. Explore seven modules, live campaigns, a capstone, certification, and placement support in Navi Mumbai or live online.",
}

function ProfessionalDigitalMarketingPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <ProgramHero />
        <PracticalLearning />
        <ProgramAudience />
        <ProgramCurriculum />
        <FlagshipComparison />
        <ProgramCareer />
        <PageFaq
          id="flagship-questions"
          headingId="flagship-questions-heading"
          title="Program FAQs"
          questions={flagshipQuestions}
          groupHeadings={{
            beginner: "Who the program is for",
            included: "Course work and certification",
            "career-support": "Career support",
            "live-online": "Class formats and fees",
          }}
        />
        <div id="flagship-enrolment">
          <ProgramBatches />
          <EnrolmentBand />
        </div>
        <FlagshipStickyDemo />
      </main>
      <SiteFooter />
    </>
  )
}


/** Search and sharing fields staff set in the editor, over the coded ones. */
export async function generateMetadata({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const { doc } = await docForPage("/programs/professional-digital-marketing", await searchParams)
  return { ...metadata, ...seoOverrides(doc) }
}

// Visitors get the published edits (one KV read); signed-in staff in the editor get the draft.
export default vePage({ path: "/programs/professional-digital-marketing" }, ProfessionalDigitalMarketingPage)
