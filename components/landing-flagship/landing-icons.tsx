/**
 * Line icons for the flagship ad landing page (components/landing-flagship).
 * One stroke weight (1.6) on a 24px grid; colour comes from `currentColor`.
 */

type IconProps = { className?: string; size?: number }

function Line({ className = "", size = 18, children }: IconProps & { children: React.ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`shrink-0 ${className}`}>
      {children}
    </svg>
  )
}

export function CalendarIcon(props: IconProps) {
  return (
    <Line {...props}>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </Line>
  )
}

export function ClockIcon(props: IconProps) {
  return (
    <Line {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </Line>
  )
}

export function PeopleIcon(props: IconProps) {
  return (
    <Line {...props}>
      <circle cx="9" cy="8.5" r="3.2" />
      <path d="M3 19.5c.6-3.2 3-5 6-5s5.4 1.8 6 5" />
      <path d="M15.5 5.6a3.2 3.2 0 0 1 0 6M17.5 14.8c1.9.6 3.1 2.2 3.5 4.7" />
    </Line>
  )
}

export function PinIcon(props: IconProps) {
  return (
    <Line {...props}>
      <path d="M12 21s6.5-5.9 6.5-11.2a6.5 6.5 0 1 0-13 0C5.5 15.1 12 21 12 21Z" />
      <circle cx="12" cy="9.8" r="2.3" />
    </Line>
  )
}

export function PhoneIcon(props: IconProps) {
  return (
    <Line {...props}>
      <path d="M6.6 3.5h2.6l1.3 4.1-2 1.3a12 12 0 0 0 6.6 6.6l1.3-2 4.1 1.3v2.6A2 2 0 0 1 18.4 20 15.5 15.5 0 0 1 4 5.6a2 2 0 0 1 2.6-2.1Z" />
    </Line>
  )
}

export function ChatIcon(props: IconProps) {
  return (
    <Line {...props}>
      <path d="M5 5.5h14a1.5 1.5 0 0 1 1.5 1.5v8.5a1.5 1.5 0 0 1-1.5 1.5H10l-4.5 3.5V17H5a1.5 1.5 0 0 1-1.5-1.5V7A1.5 1.5 0 0 1 5 5.5Z" />
    </Line>
  )
}

export function ScreenIcon(props: IconProps) {
  return (
    <Line {...props}>
      <rect x="3" y="4.5" width="18" height="12" rx="2" />
      <path d="M9 20.5h6M12 16.5v4" />
    </Line>
  )
}

export function PlanIcon(props: IconProps) {
  return (
    <Line {...props}>
      <rect x="5" y="4" width="14" height="17" rx="2" />
      <path d="M9 4V3h6v1M8.5 10.5l2 2 4-4M8.5 16.5h7" />
    </Line>
  )
}

export function CapIcon(props: IconProps) {
  return (
    <Line {...props}>
      <path d="m2.5 9 9.5-4.5L21.5 9 12 13.5 2.5 9Z" />
      <path d="M6.5 11v4.5c1.5 1.5 3.4 2.2 5.5 2.2s4-.7 5.5-2.2V11M21.5 9v5" />
    </Line>
  )
}

export function AwardIcon(props: IconProps) {
  return (
    <Line {...props}>
      <circle cx="12" cy="9" r="5.5" />
      <path d="m8.8 13.5-1.3 7 4.5-2.4 4.5 2.4-1.3-7" />
    </Line>
  )
}

export function DownloadIcon(props: IconProps) {
  return (
    <Line {...props}>
      <path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14" />
    </Line>
  )
}

export function ArrowIcon(props: IconProps) {
  return (
    <Line {...props}>
      <path d="M5 12h13M13 7l5 5-5 5" />
    </Line>
  )
}

export function ChevronIcon(props: IconProps) {
  return (
    <Line {...props}>
      <path d="m6.5 9.5 5.5 5.5 5.5-5.5" />
    </Line>
  )
}

export function PlusIcon(props: IconProps) {
  return (
    <Line {...props}>
      <path d="M12 5.5v13M5.5 12h13" />
    </Line>
  )
}

export function CheckIcon(props: IconProps) {
  return (
    <Line {...props}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </Line>
  )
}

/** WhatsApp's glyph, drawn as a filled mark (the brand's own shape, used on the site's WhatsApp buttons). */
export function WhatsAppIcon({ className = "", size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={`shrink-0 ${className}`}>
      <path d="M12 2.2A9.7 9.7 0 0 0 3.7 16.9L2.3 21.8l5-1.3A9.7 9.7 0 1 0 12 2.2Zm0 17.7a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 19.9Zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6a2.6 2.6 0 0 0 1.7-1.2 2.1 2.1 0 0 0 .1-1.2c0-.1-.2-.2-.4-.3Z" />
    </svg>
  )
}

/** Google's "G", in its four brand colours. */
export function GoogleIcon({ className = "", size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={`shrink-0 ${className}`}>
      <path fill="#4285F4" d="M22.6 12.3c0-.8-.1-1.5-.2-2.3H12v4.3h5.9a5.1 5.1 0 0 1-2.2 3.3v2.8h3.6c2.1-1.9 3.3-4.8 3.3-8.1Z" />
      <path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.8c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.9A11 11 0 0 0 12 23Z" />
      <path fill="#FBBC05" d="M5.8 14.1a6.6 6.6 0 0 1 0-4.2V7H2.1a11 11 0 0 0 0 10l3.7-2.9Z" />
      <path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A11 11 0 0 0 2.1 7l3.7 2.9C6.7 7.3 9.1 5.4 12 5.4Z" />
    </svg>
  )
}

/** One filled star (the rating tile's icon). */
export function StarIcon({ className = "", size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="#f5a623" aria-hidden="true" className={`shrink-0 ${className}`}>
      <path d="m10 1.8 2.5 5.3 5.8.7-4.3 4 1.1 5.8L10 14.8l-5.1 2.8L6 11.8l-4.3-4 5.8-.7L10 1.8Z" />
    </svg>
  )
}

/** Five filled stars for the overall Google rating. */
export function Stars({ className = "", size = 14 }: IconProps) {
  return (
    <span className={`inline-flex items-center gap-0.5 text-[#f5a623] ${className}`} aria-hidden="true">
      {Array.from({ length: 5 }, (_, index) => (
        <svg key={index} width={size} height={size} viewBox="0 0 20 20" fill="currentColor">
          <path d="m10 1.8 2.5 5.3 5.8.7-4.3 4 1.1 5.8L10 14.8l-5.1 2.8L6 11.8l-4.3-4 5.8-.7L10 1.8Z" />
        </svg>
      ))}
    </span>
  )
}
