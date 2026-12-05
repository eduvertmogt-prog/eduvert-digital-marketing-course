import { StickyCourseDemo } from "@/components/courses/course-demo-booking"
import { enquiryFormId } from "@/components/enquiry-form"

export const flagshipBooking = {
  courseSlug: "digital-marketing",
  courseLabel: "Professional Digital Marketing Program with AI",
}

export function FlagshipStickyDemo() {
  return <StickyCourseDemo triggerId={enquiryFormId} bookingId="flagship-final-booking" {...flagshipBooking} />
}
