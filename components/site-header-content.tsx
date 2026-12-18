"use client"

import { usePathname } from "next/navigation"
import { MobileMenu } from "@/components/mobile-menu"
import { ProgramsMenu } from "@/components/programs-menu"
import { phoneDisplay } from "@/components/contact-details"
import { coursesHref, demoHref, phoneHref, primaryNavigation } from "@/components/site-nav"

/**
 * `landing`: for lead-generation pages. Logo (not a link), phone and the "Start Your Learning Journey" button only
 * (it opens the demo form; "Start Learning" on small phones): no menus, so visitors stay on the page.
 */
/** The header's content; SiteHeader (site-header.tsx) gives it the site-wide editor document. */
export function SiteHeaderContent({ landing = false }: { landing?: boolean }) {
  const pathname = usePathname()

  if (landing) return <LandingHeader />

  return (
    <header className="eduvert-site-header sticky top-0 z-40 bg-eduvert-canvas-warm/95 backdrop-blur-md">
      <div className="relative mx-auto flex h-[76px] max-w-[1600px] items-center justify-between gap-4 px-5 min-[1100px]:grid min-[1100px]:grid-cols-[1fr_auto_1fr] min-[1100px]:px-[clamp(2rem,4.5vw,4.5rem)]">
        <a href="/" aria-label="EduVert home" className="inline-flex w-fit rounded-eduvert-8">
          <img src="/images/eduvert-logo.webp" alt="EduVert" width={1080} height={316} className="h-auto w-[154px]" />
        </a>
        <nav className="hidden items-center gap-0.5 rounded-full border border-eduvert-border-subtle bg-eduvert-surface-white p-1 shadow-[0_8px_28px_rgb(36_37_43/8%)] min-[1100px]:flex" aria-label="Primary">
          {primaryNavigation.map((item) =>
            // Programs opens a list of the courses (its own component, so the header's editor ids stay the same).
            item.href === coursesHref ? (
              <ProgramsMenu key={item.href} label={item.label} pathname={pathname} />
            ) : (
            <a
              key={item.href}
              href={item.href}
              aria-current={pathname === item.href ? "page" : undefined}
              data-current={pathname === item.href || pathname?.startsWith(`${item.href}/`) ? "true" : undefined}
              className="flex h-10 items-center whitespace-nowrap rounded-full px-3 text-sm font-eduvert-600 text-eduvert-text-primary hover:bg-eduvert-tint-blue hover:text-eduvert-link data-[current=true]:bg-eduvert-tint-blue data-[current=true]:text-eduvert-link min-[1280px]:px-3.5"
            >
              {item.label}
            </a>
            ),
          )}
        </nav>
        <MobileMenu pathname={pathname} />
        <a
          href={demoHref}
          className="hidden min-h-12 items-center justify-center justify-self-end whitespace-nowrap rounded-full bg-eduvert-action-primary px-4 text-sm font-eduvert-600 text-eduvert-surface-white hover:bg-eduvert-action-hover min-[1100px]:inline-flex min-[1280px]:px-5"
        >
          Start Your Learning Journey
        </a>
      </div>
    </header>
  )
}

function LandingHeader() {
  return (
    <header className="eduvert-site-header sticky top-0 z-40 bg-eduvert-canvas-warm/95 backdrop-blur-md">
      <div className="mx-auto flex h-[76px] max-w-[1600px] items-center justify-between gap-4 px-5 min-[1100px]:px-[clamp(2rem,4.5vw,4.5rem)]">
        <img src="/images/eduvert-logo.webp" alt="EduVert" width={1080} height={316} className="h-auto w-[132px] min-[700px]:w-[154px]" />
        <div className="flex items-center gap-2 min-[700px]:gap-5">
          <a href={phoneHref} className="hidden min-h-11 items-center gap-2 text-sm font-eduvert-600 text-eduvert-text-primary hover:text-eduvert-link min-[700px]:inline-flex">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M6.6 3.5h2.6l1.3 4.1-2 1.3a12 12 0 0 0 6.6 6.6l1.3-2 4.1 1.3v2.6A2 2 0 0 1 18.4 20 15.5 15.5 0 0 1 4 5.6a2 2 0 0 1 2.6-2.1Z" />
            </svg>
            {phoneDisplay}
          </a>
          <a
            href={demoHref}
            className="inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-full bg-eduvert-action-primary px-4 text-sm font-eduvert-600 text-eduvert-surface-white hover:bg-eduvert-action-hover min-[1100px]:min-h-12 min-[1100px]:px-5"
          >
            <span className="min-[480px]:hidden">Start Learning</span>
            <span className="hidden min-[480px]:inline">Start Your Learning Journey</span>
          </a>
        </div>
      </div>
    </header>
  )
}
