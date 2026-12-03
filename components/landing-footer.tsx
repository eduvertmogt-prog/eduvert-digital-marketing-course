import type { ReactNode } from "react"
import {
  campusAddress,
  campusName,
  contactEmail,
  emailHref,
  mapEmbedHref,
  mapHref,
  phoneDisplay,
  phoneHref,
  whatsAppHref,
} from "@/components/contact-details"
import { SiteContactActions } from "@/components/site-contact-actions"

/**
 * Footer for lead-generation landing pages.
 *
 * Plain words: the address, phone, email and a Google Map, with no menus that
 * send visitors elsewhere. The only links leave for the map, a call, an email,
 * WhatsApp, or the legal pages (which open in a new tab, so the page stays open).
 * The copyright and legal links sit on the left: the floating Call/WhatsApp
 * buttons occupy the bottom-right corner on desktop.
 */
export function LandingFooter() {
  return (
    <footer className="site-footer bg-eduvert-surface-white">
      <section aria-labelledby="landing-contact-heading" className="border-t border-eduvert-border-subtle">
        <div className="mx-auto grid w-full max-w-[1440px] gap-8 px-6 py-12 min-[1100px]:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] min-[1100px]:items-stretch min-[1100px]:gap-14 min-[1100px]:px-10 min-[1100px]:py-16 min-[1440px]:px-[120px]">
          <div className="flex flex-col gap-7">
            <h2 id="landing-contact-heading" className="eduvert-h2 tracking-[-0.025em] text-eduvert-text-primary">
              Have More Questions?
            </h2>
            <ContactItem icon={<MailIcon />} title="Write to us" note="Our team is here to help.">
              <a href={emailHref} className="font-eduvert-600 text-eduvert-link underline underline-offset-4">{contactEmail}</a>
            </ContactItem>
            <ContactItem icon={<PhoneIcon />} title="Call us" note="Speak with a counsellor about courses, fees and batches.">
              <span className="flex flex-wrap gap-x-4 gap-y-1">
                <a href={phoneHref} className="font-eduvert-600 text-eduvert-link underline underline-offset-4">{phoneDisplay}</a>
                <a href={whatsAppHref} target="_blank" rel="noopener noreferrer" className="font-eduvert-600 text-eduvert-link underline underline-offset-4">WhatsApp us</a>
              </span>
            </ContactItem>
            <ContactItem icon={<PinIcon />} title="Visit us" note={campusName}>
              <address className="not-italic text-eduvert-text-primary">{campusAddress}</address>
              <a href={mapHref} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 w-fit items-center font-eduvert-600 text-eduvert-link underline underline-offset-4">
                Get directions
              </a>
            </ContactItem>
          </div>
          <iframe
            src={mapEmbedHref}
            title="Map of EduVert’s Seawoods campus"
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
            className="block h-[300px] w-full rounded-eduvert-16 border border-eduvert-border-subtle bg-eduvert-tint-blue min-[1100px]:h-full min-[1100px]:min-h-[420px]"
          />
        </div>
      </section>
      <div className="border-t border-eduvert-border-subtle">
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-x-8 gap-y-2 px-6 py-6 eduvert-support text-eduvert-text-secondary min-[1100px]:flex-row min-[1100px]:items-center min-[1100px]:px-10 min-[1440px]:px-[120px]">
          <p>© 2026 EduVert. All rights reserved.</p>
          <ul className="flex flex-wrap gap-x-5 gap-y-1">
            {policyLinks.map(link => (
              <li key={link.href}>
                <a href={link.href} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center hover:text-eduvert-link">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <SiteContactActions />
    </footer>
  )
}

const policyLinks = [
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms & Conditions", href: "/terms-and-conditions" },
]

function ContactItem({ icon, title, note, children }: { icon: ReactNode; title: string; note: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[44px_minmax(0,1fr)] gap-x-4">
      <span aria-hidden="true" className="grid size-11 place-items-center rounded-eduvert-12 bg-eduvert-tint-yellow text-eduvert-text-primary">
        {icon}
      </span>
      <div className="grid gap-1 eduvert-body">
        <h3 className="eduvert-h4 text-eduvert-text-primary">{title}</h3>
        <p className="text-eduvert-text-secondary">{note}</p>
        {children}
      </div>
    </div>
  )
}

const iconProps = { width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round" } as const

function MailIcon() {
  return (
    <svg {...iconProps}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3.5 6.5 8.5 6.5 8.5-6.5" />
    </svg>
  )
}

function PhoneIcon() {
  return (
    <svg {...iconProps}>
      <path d="M6.6 3.5h2.6l1.3 4.1-2 1.3a12 12 0 0 0 6.6 6.6l1.3-2 4.1 1.3v2.6A2 2 0 0 1 18.4 20 15.5 15.5 0 0 1 4 5.6a2 2 0 0 1 2.6-2.1Z" />
    </svg>
  )
}

function PinIcon() {
  return (
    <svg {...iconProps}>
      <path d="M12 21s7-6.2 7-11.5a7 7 0 1 0-14 0C5 14.8 12 21 12 21Z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
  )
}
