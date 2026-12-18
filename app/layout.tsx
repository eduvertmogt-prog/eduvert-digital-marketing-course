import type { Metadata } from "next"
import { DM_Sans } from "next/font/google"
import { AttributionCapture } from "@/components/attribution-capture"
import { LeadFormPopUp } from "@/components/lead-form/site-lead-form"
import { Motion } from "@/components/motion"
import { TrackingNoScript, TrackingScripts } from "@/components/tracking"
import { CANONICAL_HOST } from "@/lib/legacy-redirects"
import "./globals.css"

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-dm-sans",
})

export const metadata: Metadata = {
  // Every page's canonical tag is its own address on www.eduvert.co, without query strings (ad and campaign
  // parameters), so copies of a page reached through other addresses point search engines to one URL.
  metadataBase: new URL(`https://${CANONICAL_HOST}`),
  alternates: { canonical: "./" },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: "/apple-touch-icon.png",
  },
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
