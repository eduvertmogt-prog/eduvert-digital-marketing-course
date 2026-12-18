import type { LeadFormContent } from "./lead-form"

/** What the lead form says and asks on the Digital Marketing site (eduvert.co). */
export const ctaLabel = "Start Your Learning Journey"

export const leadFormContent: LeadFormContent = {
  title: "Start Your Learning Journey",
  lede: "Share your details, and we'll get in touch to schedule your session.",
  consent: "We'll use your details to contact you about your free demo, even if you don't finish the next step.",
  stepTwoTitle: "Almost done.",
  stepTwoLede: "A few details so we can suggest the right course.",
  questions: [
    {
      key: "profile",
      label: "Which describes you?",
      columns: 2,
      options: [
        { value: "student", label: "Student" },
        { value: "graduate", label: "Recent graduate" },
        { value: "working", label: "Working professional" },
        { value: "business-owner", label: "Business owner" },
        { value: "career-switch", label: "Switching careers" },
      ],
      missing: "Tell us which describes you.",
    },
    {
      /** Answer values are the course slugs (components/courses/course-data.ts), so a course page or button can pre-tick its course. */
      key: "courses",
      label: "Which course interests you?",
      hint: "Select all that apply",
      multiple: true,
      alone: "not-sure",
      columns: 1,
      options: [
        { value: "digital-marketing", label: "Professional Digital Marketing Program" },
        { value: "seo-course-in-navi-mumbai", label: "Advanced SEO, AEO & GEO" },
        { value: "sem-course", label: "SEM & Performance Marketing" },
        { value: "smm-course", label: "Social Media Marketing & Meta Ads" },
        { value: "data-analytics-python", label: "Data Analytics with Python & Excel" },
        { value: "not-sure", label: "Not sure yet" },
      ],
      missing: "Select a course, or “Not sure yet”.",
      inMessage: "Course",
    },
    {
      key: "mode",
      label: "How would you like to learn?",
      columns: 1,
      options: [
        { value: "classroom", label: "Classroom in Seawoods" },
        { value: "online", label: "Live online" },
        { value: "not-sure", label: "Not sure yet" },
      ],
      missing: "Choose how you'd like to learn.",
      inMessage: "Learning mode",
    },
    {
      key: "start",
      label: "When would you like to start?",
      columns: 1,
      options: [
        { value: "this-month", label: "This month" },
        { value: "1-3-months", label: "In 1–3 months" },
        { value: "exploring", label: "Just exploring" },
      ],
      missing: "Tell us when you'd like to start.",
    },
  ],
  submitLabel: "Submit & Open WhatsApp →",
  doneText: "Your details were saved. Continue on WhatsApp whenever you're ready.",
  doneLabel: "Continue on WhatsApp →",
  whatsappNumber: "919619678085",
  whatsappIntro: "Hi EduVert! I've just booked a free demo class.",
}
