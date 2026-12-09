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
import { ProgramAuthority } from "@/components/programs/program-authority"
import { PlacedCompanies } from "@/components/programs/placed-companies"
import { ProgramHero } from "@/components/programs/program-hero"
import { ProgramTestimonials } from "@/components/programs/program-testimonials"
import { LandingFooter } from "@/components/landing-footer"
import { SiteHeader } from "@/components/site-header"
import { vePage } from "@/ve/core/page"
import { docForPage, seoOverrides } from "@/ve/core/server"
import { flagshipToolGroups } from "@/components/tools/tool-catalog"
import { ToolsSection } from "@/components/tools/tools-section"

const metadata: Metadata = {
  title: "Professional Digital Marketing Program with AI · EduVert",
  description: "Learn digital marketing with AI in four months. Explore seven modules, live campaigns, a capstone, certification, and placement support in Navi Mumbai or live online.",
}

function ProfessionalDigitalMarketingPage() {
  return (
    <>
      <SiteHeader landing />
      <main>
        <ProgramHero />
        <ProgramAuthority />
        <PracticalLearning />
        <ProgramAudience />
        <ProgramCurriculum />
        <ToolsSection
          id="tools"
          eyebrow="TOOLS & PLATFORMS"
          title="Tools & Platforms You’ll Learn"
          intro="Tools change; the approach doesn’t. You’ll practise on the platforms marketing teams use today, and learn the thinking that carries over to the next one."
          groups={flagshipToolGroups}
          footnote="…and 50+ more tools covered in class."
        />
        <FlagshipComparison />
        <ProgramCareer />
        <PlacedCompanies />
        <ProgramTestimonials />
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
      <LandingFooter />
    </>
  )
}


/** Search and sharing fields staff set in the editor, over the coded ones. */
export async function generateMetadata({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const { doc } = await docForPage("/landing/programs/professional-digital-marketing", await searchParams)
  return { ...metadata, ...seoOverrides(doc) }
}

// Visitors get the published edits (one KV read); signed-in staff in the editor get the draft.
export default vePage({ path: "/landing/programs/professional-digital-marketing" }, ProfessionalDigitalMarketingPage)
