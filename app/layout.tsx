import type { Metadata } from "next"
import { DM_Sans } from "next/font/google"
import { AttributionCapture } from "@/components/attribution-capture"
import { LeadFormPopUp } from "@/components/lead-form/site-lead-form"
import { Motion } from "@/components/motion"
import { TrackingNoScript, TrackingScripts } from "@/components/tracking"
import "./globals.css"

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-dm-sans",
})

export const metadata: Metadata = {
  title: "EduVert",
  description:
    "Hands-on courses, real projects, and expert guidance. Learn in Seawoods, Navi Mumbai, or live online.",
  // Google Search Console ownership check.
  verification: { google: "0pTJsdKpXlR1UNflcQ_x8tfkK-PmdUTCaadjiY8Whi4" },
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={dmSans.variable}>
      <head>
        <TrackingScripts />
      </head>
      <body className="font-eduvert">
        <TrackingNoScript />
        <AttributionCapture />
        {children}
        <LeadFormPopUp />
        <Motion />
      </body>
    </html>
  )
}
