import { phoneHref, whatsAppHref } from "@/components/site-nav"

/** EduVert's campus and contact details, shared by the contact page and the landing-page footer. */
export const campusName = "EduVert · Seawoods"
export const campusAddress = "S-10-B, Haware Centurion Mall, 2nd Floor, Seawoods, Navi Mumbai – 400706"

const mapQuery = encodeURIComponent("EduVert, S-10-B, Hawares Centurion Mall, Nerul East, Sector 19, Nerul, Navi Mumbai, Maharashtra 400706")
export const mapHref = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`
export const mapEmbedHref = `https://maps.google.com/maps?iwloc=near&output=embed&q=${mapQuery}&t=m&z=18`

export const phoneDisplay = "+91 96196 78085"
export const contactEmail = "communication@eduvert.co"
export const emailHref = `mailto:${contactEmail}`
export { phoneHref, whatsAppHref }
