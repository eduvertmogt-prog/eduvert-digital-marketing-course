import type { Metadata } from "next"
import { FlagshipStickyDemo } from "@/components/programs/flagship-booking"
import { FlagshipComparison } from "@/components/programs/flagship-comparison"
import { PracticalLearning } from "@/components/programs/practical-learning"
import { ProgramAudience } from "@/components/programs/program-audience"
import { ProgramBatches } from "@/components/programs/program-batches"
import { ProgramCareer } from "@/components/programs/program-career"
import { ProgramCurriculum } from "@/components/programs/program-curriculum"
import { CtaBand } from "@/components/landing-flagship/cta-band"
import { DemoSteps } from "@/components/landing-flagship/demo-steps"
import { LandingFaq } from "@/components/landing-flagship/landing-faq"
import { LandingHero } from "@/components/landing-flagship/landing-hero"
import { LandingReviews } from "@/components/landing-flagship/landing-reviews"
import { ReadyToStart } from "@/components/landing-flagship/ready-to-start"
import { ScrollToEnquiry } from "@/components/landing-flagship/scroll-to-enquiry"
import { TrustStrip } from "@/components/landing-flagship/trust-strip"
import { LandingFooter } from "@/components/landing-footer"
import { SiteHeader } from "@/components/site-header"
import { SyllabusGate } from "@/components/syllabus-gate"
import { vePage } from "@/ve/core/page"
import { docForPage, seoOverrides } from "@/ve/core/server"
import { flagshipToolGroups } from "@/components/tools/tool-catalog"
import { ToolsSection } from "@/components/tools/tools-section"

const metadata: Metadata = {
  title: "Professional Digital Marketing Program with AI · EduVert",
  description: "Learn digital marketing with AI in four months. Explore seven modules, live campaigns, a capstone, certification, and placement support in Navi Mumbai or live online.",
}

/**
 * The flagship ad landing page, Variation 2 (EduVert landing page recommendation, Dec 2026): the demo form and the
 * GST-inclusive fee in the hero, proof right after it, a call to action after the curriculum, one reviews block under
 * the Google rating, how the free demo works, and the decision questions first in the FAQs. Sections not named in
 * the recommendation are unchanged.
 */
function ProfessionalDigitalMarketingPage() {
  return (
    <>
      <SiteHeader landing />
      <main>
        <LandingHero />
        <TrustStrip />
        <PracticalLearning />
        <ProgramCurriculum />
        <CtaBand />
        <LandingReviews />
        <ToolsSection
          id="tools"
          eyebrow="TOOLS & PLATFORMS"
          title="Tools & Platforms You’ll Learn"
          intro="Tools change; the approach doesn’t. You’ll practise on the platforms marketing teams use today, and learn the thinking that carries over to the next one."
          groups={flagshipToolGroups}
          footnote="…and 50+ more tools covered in class."
        />
        <ProgramAudience />
        <DemoSteps />
        <FlagshipComparison />
        <ProgramCareer />
        <LandingFaq />
        <ProgramBatches />
        <ReadyToStart />
        <FlagshipStickyDemo />
        {/* No pop-up form on this page: lead buttons scroll to the enquiry form. */}
        <ScrollToEnquiry />
        {/* "Download syllabus" asks for the enquiry form first, then downloads. */}
        <SyllabusGate />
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
