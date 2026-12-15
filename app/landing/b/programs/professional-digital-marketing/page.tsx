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
import { SyllabusGate } from "@/components/syllabus-gate"
import { vePage } from "@/ve/core/page"
import { docForPage, seoOverrides } from "@/ve/core/server"
import { flagshipToolGroups } from "@/components/tools/tool-catalog"
import { ToolsSection } from "@/components/tools/tools-section"

/**
 * A/B test, version B: the ad landing page as it was before the Variation 2 redesign (commit 335b53d), kept so its
 * results can be compared with version A at /landing/programs/professional-digital-marketing. Only the sections and
 * their order are the old ones; shared parts (header, fees, button labels, enquiry form, tracking) are the current
 * ones, as on every other page. Leads from here carry this address as their page_url in the CRM.
 * Kept out of search results: it repeats version A's content.
 */
const metadata: Metadata = {
  title: "Professional Digital Marketing Program with AI · EduVert",
  description: "Learn digital marketing with AI in four months. Explore seven modules, live campaigns, a capstone, certification, and placement support in Navi Mumbai or live online.",
  robots: { index: false, follow: true },
}

const pagePath = "/landing/b/programs/professional-digital-marketing"

function ProfessionalDigitalMarketingPageB() {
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
        {/* "Download syllabus" asks for the enquiry form first, then downloads. */}
        <SyllabusGate />
      </main>
      <LandingFooter />
    </>
  )
}


/** Search and sharing fields staff set in the editor, over the coded ones. */
export async function generateMetadata({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const { doc } = await docForPage(pagePath, await searchParams)
  return { ...metadata, ...seoOverrides(doc) }
}

// Visitors get the published edits (one KV read); signed-in staff in the editor get the draft.
export default vePage({ path: pagePath }, ProfessionalDigitalMarketingPageB)
