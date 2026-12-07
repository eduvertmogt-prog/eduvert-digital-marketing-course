/**
 * eduvert.co used to be a WordPress site. When the domain moved to this website (December 2026), its old addresses
 * were kept working with permanent redirects, so links in search results, ads, emails and other sites still land on
 * the right page. Built from the WordPress sitemaps: 215 posts and 37 pages.
 *
 * - Posts lived at /<slug>/. Those imported here are now /blog/<slug>; the study-abroad posts moved to the Study Abroad
 *   website (/blogs/<slug>); posts that were not carried over go to the blog index.
 * - The study-abroad pages moved to the Study Abroad website at the same addresses.
 * - Old course and landing pages go to their replacements here; WordPress leftovers (categories, tags, authors,
 *   template pages) go to the blog or the home page.
 * - eduvert.co without "www" goes to www.eduvert.co, as before.
 *
 * Query strings (ad and campaign parameters) are kept. Anything not listed here is left to the website as usual.
 */

export const CANONICAL_HOST = "www.eduvert.co"
export const STUDY_ABROAD_ORIGIN = "https://eduvertoverseas.com"

/** Old post slugs that are now /blog/<slug> on this website. */
const POSTS_HERE: readonly string[] = [
  "10-tips-to-optimize-content-for-social-media-platforms",
  "10-ways-to-use-google-search-console-to-boost-your-website-traffic",
  "15-hidden-gem-ai-tools-for-creators-in-2025",
  "5-best-free-ai-powered-tools-for-beginners-to-boost-your-content-writing-skills",
  "7-powerful-reasons-why-every-working-professional-should-learn-digital-marketing",
  "8-ways-to-optimize-your-social-media-marketing-strategy",
  "aeo-vs-seo-whats-the-difference-and-why-both-matter",
  "ai-and-content-discovery-strategies-for-creators-in-the-age-of-algorithmic-search",
  "all-one-must-know-before-pursuing-the-digital-marketing-course",
  "best-ai-tools-to-boost-your-social-media-performance",
  "build-a-standout-digital-marketing-portfolio-with-zero-work-experience-with-eduvert",
  "building-resilient-brands-in-the-new-normal",
  "can-ai-content-rank-on-google-understanding-its-effect-on-authority-and-visibility",
  "career-development-in-digital-marketing-practical-skills-for-professional-growth-and-success",
  "choose-for-affordable-seo-not-for-cheap",
  "common-mistakes-in-performance-max-campaigns-and-how-to-fix-them-for-better-conversions",
  "digital-marketing-a-job-oriented-professional-course-for-fresh-graduates",
  "digital-marketing-for-small-business-owners-skills-every-entrepreneur-should-have",
  "e-commerce-seo-hacks-that-skyrocket-product-page-rankings",
  "e-e-a-t-in-2026-how-to-build-the-authority-google-and-ai-systems-trust",
  "email-marketing-for-e-commerce-boosting-sales-and-engagement",
  "ethics-in-ai-marketing-what-you-need-to-know",
  "everything-you-should-know-about-seo-aeo-and-geo",
  "exploring-the-power-of-social-media-marketing-in-the-digital-age",
  "from-beginner-to-expert-the-best-progressive-seo-courses-to-elevate-your-knowledge",
  "from-course-to-career-how-to-crack-your-first-digital-marketing-interview",
  "from-keywords-to-conversions-the-power-of-intent-based-keyword-research",
  "google-ads-bidding-strategies-explained-which-one-should-you-use",
  "google-november-2024-core-update-what-you-should-know",
  "guide-for-e-commerce-seo-for-beginners",
  "have-you-optimized-your-website-for-conversion",
  "how-ai-is-changing-digital-marketing-jobs-in-2027-2",
  "how-ai-overviews-are-changing-organic-traffic-patterns-what-marketers-need-to-know",
  "how-brands-can-earn-mentions-in-ai-generated-answers-instead-of-chasing-rankings",
  "how-can-remarketing-help-you-grow-conversions",
  "how-can-you-effectively-grow-your-youtube-channel",
  "how-chatbots-and-conversational-marketing-are-revolutionizing-customer-engagement",
  "how-digital-marketing-classes-can-help-for-your-dream-job",
  "how-digital-marketing-course-can-help-housewives-and-stay-at-home-moms-to-begin-career",
  "how-freelancers-are-earning-through-digital-marketing",
  "how-is-ai-improving-ad-copywriting-and-campaign-optimization",
  "how-learning-digital-marketing-can-land-you-a-high-paying-job-in-2026",
  "how-off-page-submissions-drive-traffic-and-improve-organic-rankings",
  "how-smart-keyword-segmentation-boosts-your-organic-search-performance",
  "how-to-build-a-strong-linkedin-profile-as-a-student-graduate",
  "how-to-build-your-first-digital-marketing-portfolio-without-work-experience",
  "how-to-build-your-personal-brand-online-while-youre-still-learning",
  "how-to-create-an-effective-social-media-strategy-for-your-brand-in-2025",
  "how-to-create-the-ultimate-social-media-strategy-that-drives-brand-awareness-roi",
  "how-to-decode-search-engine-algorithms-to-stay-ahead-in-digital-marketing",
  "how-to-improve-your-google-ads-quality-score-quickly",
  "how-to-optimize-your-google-business-profile-for-local-seo",
  "how-to-pursue-a-career-in-digital-marketing-managerial-view",
  "how-to-track-landing-page-conversions-in-google-ads-forms-calls-whatsapp",
  "how-to-use-heatmaps-and-user-tracking-to-improve-website-conversions",
  "how-to-use-ugc-user-generated-content-for-social-media-marketing",
  "how-voice-search-and-conversational-marketing-are-transforming-digital-marketing",
  "is-digital-marketing-a-viable-career-option",
  "learn-the-secret-to-unstoppable-ad-success-with-google-ads-ai",
  "live-projects-and-real-world-experience-institutes-offering-immersion-into-digital-marketing-campaigns",
  "mastering-local-seo-strategies-for-small-business-clients",
  "meta-muse-ai-a-new-step-in-personal-ai-agents-and-why-it-matters",
  "metas-andromeda-update-explained-why-interest-targeting-is-officially-losing-its-power",
  "most-searches-are-now-answered-before-you-click-anything-how-to-win-the-zero-click-ai-search-game",
  "on-page-seo-vs-off-page-seo-understanding-the-difference",
  "practical-training-vs-theoretical-knowledge-in-digital-marketing-striking-the-right-balance",
  "psychology-behind-viral-reels-how-to-hack-the-algorithm-in-a-smart-sustainable-way",
  "scope-of-digital-marketing-careers-in-2025",
  "search-ad-copywriting-tricks-that-turn-clicks-into-customers",
  "search-everywhere-optimization-seo-2-0-why-google-is-just-one-of-7-places-you-now-need-to-rank",
  "see-how-eduvert-turns-learners-into-working-professionals-through-practical-learning",
  "seo-in-2025-experts-reveal-key-trends-and-insights",
  "significant-role-of-emerging-digital-marketing-technologies",
  "simple-steps-to-instantly-boost-your-brand-authority-e-e-a-t-made-easy",
  "skills-every-digital-marketer-needs-in-the-age-of-ai",
  "skills-to-build-a-successful-career-in-digital-marketing",
  "social-media-marketing-the-dynamic-trend-that-keeps-evolving",
  "social-media-smo-effective-solution-for-seo",
  "step-by-step-guide-to-optimizing-your-search-campaign-for-maximum-results",
  "strategies-to-improve-google-discover-visibility-after-the-february-2026-update",
  "the-10-powerful-chatgpt-prompts-will-help-you-create-seo-content-faster",
  "the-3-second-rule-mastering-the-hook-that-stops-the-scroll",
  "the-changing-face-of-seo-whats-new-and-what-still-works",
  "the-future-of-search-why-aeo-is-the-next-big-thing-in-digital-marketing",
  "the-hidden-factors-that-influence-google-rankings-beyond-keywords",
  "the-importance-of-data-analytics-in-digital-marketing",
  "the-importance-of-social-media-marketing-for-your-business-2",
  "the-power-of-analytics-understanding-data-in-digital-marketing-course",
  "the-power-of-headers-in-on-page-seo-how-to-use-h1-h2-and-h3-tags",
  "the-role-of-ai-in-social-media-marketing",
  "the-role-of-content-length-in-seo-how-long-should-your-articles-be",
  "the-value-of-hands-on-learning-exploring-live-projects-in-digital-marketing-courses",
  "this-is-what-happens-after-you-complete-a-course-at-eduvert-practical-skills-real-tools-placements",
  "top-10-digital-marketing-tools-you-need-to-be-using-in-2023",
  "top-10-youtube-channels-every-digital-marketer-should-subscribe-to",
  "top-100-digital-marketing-terminologies-you-need-to-know-in-2025",
  "top-12-best-free-keyword-research-tools-you-dont-want-to-miss",
  "top-5-benefits-of-a-digital-marketing-course-for-students-in-2023",
  "top-5-careers-in-digital-marketing-in-2025",
  "top-ai-tools-every-digital-marketer-should-know-before-2027",
  "top-ai-tools-every-digital-marketer-should-learn-in-2025",
  "top-latest-digital-marketing-trends-in-2021-part-3",
  "top-latest-digital-marketing-trends-in-2021-part-4",
  "top-mistakes-to-avoid-when-running-meta-ads-campaigns",
  "tracking-engagement-vs-conversions-what-metrics-matter-most-in-social-media-marketing",
  "ultimate-guide-on-influencer-marketing-for-2025",
  "understanding-the-funnel-psychology-behind-successful-ad-campaigns",
  "unlocking-advanced-digital-marketing-courses-dive-into-specialised-training-modules-offered-by-institutes-in-navi-mumbai",
  "using-whatsapp-business-for-marketing-a-small-business-success-story",
  "what-consumers-expect-from-an-ideal-digital-marketer-in-2025",
  "what-does-a-digital-marketing-career-look-like-skills-and-opportunities-explained",
  "what-google-may-2026-core-update-reveals-about-the-future-of-search",
  "what-is-keyword-cannibalization-and-why-its-killing-your-seo",
  "why-digital-marketing-is-a-must-have-skill-in-todays-world",
  "why-every-entrepreneur-needs-digital-marketing-skills-in-2025",
  "why-guest-posting-is-still-a-must-have-off-page-seo-strategy",
  "why-search-behavior-analysis-is-more-powerful-than-keyword-research",
  "why-social-media-marketing-is-the-new-age-word-of-mouth",
  "youtube-seo-how-to-rank-your-videos-on-the-top-of-youtube",
]

/** Old post slugs that are now /blogs/<slug> on the Study Abroad website. */
const POSTS_STUDY_ABROAD: readonly string[] = [
  "admission-requirements-for-top-universities-in-the-uk-usa-canada",
  "australian-visa-rejections-explained-mistakes-to-avoid-for-a-successful-application",
  "best-countries-and-universities-for-ai-and-data-science-courses-abroad",
  "cambridge-computer-science-why-is-it-a-top-choice-for-future-tech-professionals",
  "can-you-study-abroad-with-backlogs-in-2026-the-truth-every-student-needs-to-hear",
  "choosing-between-universities-and-colleges-in-australia-for-business-and-management-courses",
  "choosing-the-right-program-abroad-how-it-impacts-your-career",
  "common-application-mistakes-that-can-cost-you-admission",
  "common-reasons-for-student-visa-rejection-how-to-avoid-them",
  "engineering-courses-in-new-zealand-with-strong-job-scope",
  "free-profile-evaluation-are-you-eligible-to-study-abroad-in-2027",
  "how-international-education-can-accelerate-your-career-growth-in-2025-2026",
  "how-much-does-it-cost-to-study-overseas-country-wise-guide",
  "how-to-ace-your-visa-interview-for-studying-abroad",
  "how-to-build-a-study-abroad-strategy-based-on-your-career-goals",
  "how-to-choose-the-right-uk-university-for-your-career-goals",
  "how-to-improve-your-ielts-speaking-skills-in-30-days",
  "how-to-prepare-for-studying-abroad-a-step-by-step-guide-for-students",
  "how-to-write-a-winning-statement-of-purpose-for-your-study-abroad-application",
  "ielts-toefl-pte-which-exam-should-you-take",
  "imperial-college-london-for-ai-is-it-the-right-university-for-future-ai-professionals",
  "is-studying-in-the-uk-worth-the-investment-in-2026-a-practical-roi-analysis",
  "selecting-the-best-study-in-new-zealand-consultancy-and-what-to-look-for",
  "stem-vs-non-stem-courses-in-the-uk-what-indian-students-should-choose-for-better-careers",
  "step-by-step-guide-to-studying-in-australia-how-eduvert-assists-you-at-every-stage",
  "step-by-step-study-abroad-timeline-for-2027-intake-complete-month-by-month-guide",
  "stop-dreaming-start-applying-why-2026-is-the-best-year-to-study-abroad",
  "student-accommodation-abroad-types-costs-smart-budgeting-strategies",
  "study-abroad-timeline-when-to-start-planning-for-2026-intakes",
  "study-abroad-trends-2027-what-international-students-need-to-know-before-applying",
  "study-law-in-the-uk-an-ultimate-guide-for-undergraduates",
  "studying-in-ireland-benefits-for-indian-students-visa-eligibility-criteria",
  "the-countries-quietly-becoming-the-next-big-study-abroad-destinations",
  "top-10-courses-to-study-in-ireland-for-indian-students",
  "top-business-and-management-courses-in-ireland-for-global-careers",
  "top-courses-abroad-that-are-actually-hiring-in-2027-not-just-popular-ones",
  "top-scholarships-available-for-indian-students-in-ireland-in-2026",
  "uk-masters-in-one-year-is-it-really-better-for-indian-students",
  "visa-interview-prep-guide-top-questions-every-student-should-be-ready-for",
  "why-indian-students-are-choosing-ireland-over-traditional-destinations",
  "why-is-australia-a-top-choice-for-healthcare-and-nursing-students",
]

/** Old post slugs that were not carried over: they go to the blog index. */
const POSTS_RETIRED: readonly string[] = [
  "20-free-tips-to-get-on-the-first-page-of-google",
  "5-essential-digital-marketing-workflows-for-successful-business",
  "5-must-know-things-of-seo-freelancing-to-be-successful",
  "5-of-the-best-e-commerce-platforms",
  "all-about-digital-marketing-for-beginners",
  "alternative-of-google-analytics-for-analyzing-website-performance",
  "alternative-of-google-keyword-planner-for-keyword-research",
  "best-growth-hacking-seo-tools-to-increase-the-traffic",
  "carееr-growth-in-digital-markеting-climbing-thе-corporatе-laddеr",
  "digital-marketer-salaries-in-india-how-much-do-they-make",
  "digital-skills-that-can-make-students-employable-in-2023",
  "driving-personalization-at-scale",
  "enhance-your-networking-skills-and-expand-your-industry-network-with-a-practical-digital-marketing-course",
  "exploring-digital-marketing-specializations-and-finding-your-niche",
  "find-your-career-path-with-the-help-of-digital-marketing",
  "find-your-career-path-with-the-help-of-digital-marketing-2",
  "hands-on-learning-real-projects-in-advanced-digital-marketing-courses-2",
  "how-an-advanced-digital-marketing-course-can-elevate-your-career",
  "how-digital-marketing-can-help-you-develop-leadership-skills",
  "how-do-i-get-a-digital-marketing-job",
  "how-important-the-role-of-digital-marketing-is-for-the-company",
  "how-live-projects-prepare-you-for-success-in-digital-marketing",
  "how-to-analyze-competition-and-choose-the-appropriate-strategy-in-digital-marketing",
  "how-to-find-the-best-digital-marketing-courses-for-you",
  "how-to-make-use-of-digital-marketing-to-grow-your-small-businesses",
  "impact-of-covid-19-on-traditional-business-and-education",
  "is-digital-marketing-a-good-career-in-2022",
  "is-meta-first-impression-feed-placement-actually-worth-the-premium-price-tag-in-the-meta-andromeda-2-0-era",
  "reasons-why-email-marketing-is-worth-and-effective",
  "the-10-hottest-digital-marketing-jobs-in-2025",
  "the-complete-guide-how-to-advance-your-career-in-digital-marketing",
  "the-complete-guide-to-google-search-algorithms-and-how-they-affect-your-website-rankings",
  "the-evolution-of-the-non-urban-connected-consumer",
  "the-importance-of-social-media-marketing-for-your-business",
  "the-role-of-artificial-intelligence-ai-in-digital-marketing-enhancing-strategies-and-automation",
  "the-savage-reality-about-google-rankings-who-wins-who-loses",
  "the-seven-pillars-of-digital-marketing",
  "things-to-avoid-in-your-digital-marketing-interview",
  "things-you-should-know-before-joining-the-digital-marketing-course",
  "tips-for-overcoming-fear-of-public-speaking-strategies-to-help-you-conquer-your-interview",
  "top-10-digital-marketing-trends-to-focus-on-in-2025",
  "top-20-cool-chrome-extensions-that-packed-a-punch-for-digital-marketing",
  "top-latest-digital-marketing-trends-in-2025-part-2",
  "top-latest-digital-marketing-trends-you-should-know-about-part-1",
  "top-mistakes-digital-marketer-do",
  "upskilling-in-digital-marketing-continuing-education-and-professional-development",
  "webinar-alert-practical-guidance-on-digital-marketing-google-ads-facebook-ads-and-how-get-best-results",
  "what-are-the-benefits-of-creating-quality-content",
  "what-do-need-to-know-about-your-target-audience",
  "what-have-we-learnt-in-the-world-of-digital-in-2025",
  "what-is-crawl-budget-why-does-it-matter-in-seo",
  "what-should-you-know-about-the-history-and-evolution-of-digital-marketing",
  "what-will-drive-e-commerces-growth-in-2025-and-beyond",
  "why-digital-marketing-is-the-most-effective-channel-to-reach-your-target-audience",
]

/** Old pages, without slashes, and where they are now ("SA:" = the Study Abroad website). */
const PAGES: Readonly<Record<string, string>> = {
  "digital-marketing": "/programs/professional-digital-marketing",
  "eduvert-digital-marketing-course": "/programs/professional-digital-marketing",
  "eduvert-digital-marketing-course-facebook": "/programs/professional-digital-marketing",
  "digital-marketing-landing-page": "/programs/professional-digital-marketing",
  "eduvert-new-landing-page": "/programs/professional-digital-marketing",
  "digital-marketing-new-landing-page-for-eduvert": "/programs/professional-digital-marketing",
  "contact-page-for-landing-page": "/contact",
  "thanks": "/",
  "thank-you-page": "/",
  "sample-page": "/",
  "header": "/",
  "elementor-10": "/",
  "slider-for-home-page": "/",
  "write-for-us": "/contact",
  "study-abroad": "SA:/study-abroad",
  "study-abrod-page-01": "SA:/studyabroad",
  "study-in-usa": "SA:/study-in-usa",
  "study-in-canada": "SA:/study-in-canada",
  "study-in-united-kingdom": "SA:/study-in-united-kingdom",
  "study-in-australia": "SA:/study-in-australia",
  "study-in-ireland": "SA:/study-in-ireland",
  "study-in-france": "SA:/study-in-france",
  "study-in-new-zealand": "SA:/study-in-new-zealand",
  "feed": "/blog",
  "comments/feed": "/blog",
  "category/study-abroad": "SA:/blogs",
}

const LEGACY = new Map<string, string>()
for (const slug of POSTS_HERE) LEGACY.set(slug, `/blog/${slug}`)
for (const slug of POSTS_STUDY_ABROAD) LEGACY.set(slug, `SA:/blogs/${slug}`)
for (const slug of POSTS_RETIRED) LEGACY.set(slug, "/blog")
for (const [from, to] of Object.entries(PAGES)) LEGACY.set(from, to)

const WORDPRESS_LISTS = /^(category|tag|author)\/[^/]+(\/page\/\d+)?$|^page\/\d+$/

function decode(path: string): string {
  try {
    return decodeURIComponent(path)
  } catch {
    return path
  }
}

/** Where an old WordPress address now lives (a path here or a full Study Abroad URL), or null. */
export function legacyTarget(pathname: string): string | null {
  const key = decode(pathname).replace(/^\/+|\/+$/g, "").toLowerCase()
  if (!key) return null
  const target = LEGACY.get(key) ?? (WORDPRESS_LISTS.test(key) ? "/blog" : null)
  if (!target) return null
  return target.startsWith("SA:") ? `${STUDY_ABROAD_ORIGIN}${target.slice(3)}` : target
}

/**
 * The redirect for a request, or null to serve it as usual. Only GET and HEAD are redirected, so forms and APIs are
 * never affected; the workers.dev address keeps working without the www redirect.
 */
export function siteRedirect(request: Request): Response | null {
  if (request.method !== "GET" && request.method !== "HEAD") return null
  const url = new URL(request.url)
  const legacy = legacyTarget(url.pathname)
  if (legacy) {
    // Same-site targets stay on this address (www.eduvert.co, or workers.dev when testing); bare eduvert.co goes to www.
    const to = new URL(legacy, url.hostname === "eduvert.co" ? `https://${CANONICAL_HOST}` : url.origin)
    to.search = url.search
    return Response.redirect(to.toString(), 301)
  }
  if (url.hostname === "eduvert.co") {
    url.hostname = CANONICAL_HOST
    url.protocol = "https:"
    url.port = ""
    return Response.redirect(url.toString(), 301)
  }
  return null
}
