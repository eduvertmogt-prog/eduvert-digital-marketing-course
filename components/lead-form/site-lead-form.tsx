"use client"

import { useEffect, useState } from "react"
import { demoHref, flagshipProgramHref } from "@/components/site-nav"
import { SYLLABUS_REQUEST_EVENT } from "@/components/syllabus-gate"
import { enquiryAttribution } from "@/lib/enquiry-context"
import { leadFormContent } from "./content"
import { LeadForm, type Answers, type LeadSaveData, type LeadSaveResult } from "./lead-form"

/*
 * The lead form as the Digital Marketing site uses it.
 *
 * Plain words: LeadFormPopUp sits in the root layout, so every "Book a Demo", "Talk to Our
 * Counsellor" and other lead button (they all link to #enquiry) opens it, on every page.
 * LeadFormInline is the same form built into a page (course heroes, the band above the footer,
 * Contact). On a course page, or from a button that names a course, that course is ticked already.
 * Each step is saved through POST /api/lead (lib/lead-intake.ts), which sends the enquiry to the EduVert CRM.
 */

const privacyHref = "/privacy-policy"
const courseValues = new Set(leadFormContent.questions.find((q) => q.key === "courses")?.options.map((o) => o.value) ?? [])

/** The course a page is about, from its address (e.g. /sem-course), if any. */
function pageCourse(): string | undefined {
  const path = window.location.pathname.replace(/\/+$/, "")
  // The flagship programme page, and its ad landing page (/landing/programs/professional-digital-marketing).
  if (path === flagshipProgramHref || path.endsWith(flagshipProgramHref)) return "digital-marketing"
  const first = path.split("/")[1] ?? ""
  return courseValues.has(first) ? first : undefined
}

/** Saves one step of the form, with how the visitor arrived and the button they pressed. */
async function saveLead(data: LeadSaveData): Promise<LeadSaveResult> {
  const response = await fetch("/api/lead", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ ...data, attribution: enquiryAttribution(data.placement) }),
  })
  const reply = (await response.json().catch(() => null)) as { ok?: boolean; reference?: string; error?: string; field?: string } | null
  if (response.ok && reply?.ok) return { ok: true, reference: reply.reference }
  const field = reply?.field === "fullName" || reply?.field === "whatsapp" || reply?.field === "answers" ? reply.field : undefined
  return { ok: false, error: reply?.error || "We couldn't save your details. Please try again.", field }
}

function courseFromButton(opener: HTMLElement): Answers | undefined {
  const course = opener.dataset.demoCourseSlug || pageCourse()
  return course && courseValues.has(course) ? { courses: [course] } : undefined
}

export function LeadFormPopUp() {
  return (
    <LeadForm
      content={leadFormContent}
      privacyHref={privacyHref}
      save={saveLead}
      linkHrefs={[demoHref, `/${demoHref}`]}
      presetFromLink={courseFromButton}
    />
  )
}

export function LeadFormInline({ courseSlug }: { courseSlug?: string }) {
  // A visitor sent here by "Download syllabus" (components/syllabus-gate.tsx): the CRM is told what they asked for.
  const [note, setNote] = useState("")
  useEffect(() => {
    const onSyllabus = () => setNote("Asked to download the syllabus")
    window.addEventListener(SYLLABUS_REQUEST_EVENT, onSyllabus)
    return () => window.removeEventListener(SYLLABUS_REQUEST_EVENT, onSyllabus)
  }, [])

  return (
    <LeadForm
      mode="inline"
      content={leadFormContent}
      privacyHref={privacyHref}
      save={saveLead}
      preset={courseSlug && courseValues.has(courseSlug) ? { courses: [courseSlug] } : undefined}
      note={note}
    />
  )
}
