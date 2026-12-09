# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

People comparing digital marketing and data analytics institutes before they commit: freshers starting a career, working professionals upskilling or switching into marketing, business owners who want to market their own business, homemakers preparing to return to work or promote a home-based business, and students. Most are in and around Navi Mumbai; others join live online. Their job on the site is to decide whether EduVert is worth their time and fee, then book a free demo or speak with a counsellor.

## Product Purpose

EduVert (www.eduvert.co) runs practical digital marketing and data analytics courses in Seawoods, Navi Mumbai, and live online. The website explains the programs and turns interest into enquiries (free demo bookings, calls, WhatsApp) that flow into the EduVert CRM. Success is a visitor who understands what they will learn and do, trusts the institute, and enquires.

## Positioning

Taken from the site as a whole, with no single reason ranked above the others (user's direction: "take everything from the site"):

- Learn by doing: live campaigns, real projects, practical assignments, and a capstone you can explain in an interview.
- Small batches of 5–8 students with trainer and mentor support.
- Classroom in Seawoods, Navi Mumbai, or live online.
- Track record: 15+ years of expertise, 5,000+ students trained, student reviews on Google, students placed at named companies.
- Placement assistance (career counselling, résumé and portfolio guidance, mock interviews, job referrals). Employment is not guaranteed.
- AI built into the flagship curriculum.

## Operating Context

- Programs: Professional Digital Marketing Program with AI (flagship, 4 months, 120+ hours), Advanced SEO, SEM & Performance Marketing, Social Media Marketing, Data Analytics with Python & Excel.
- The five course pages are also kept as ad landing pages under /landing/…, which the main site does not link to.
- Enquiries go to the CRM through the demo form (app/api/demo → crm_outbox). Staff edit page words, images and styles in the visual editor (/edit), which stores drafts in Postgres and published edits in Workers KV, keyed by page address.
- Fees come from one fee table (components/program-fees.ts) that the CRM also uses; they are never typed by hand.

## Capabilities and Constraints

- Runs on Cloudflare Workers (vinext, Next.js app router) on the free plan: pages must be cheap to render; the visitor page cache serves repeat views.
- Coded pages are prepared for the visual editor automatically; element ids depend on tag order inside each component.
- Course page content must come only from what the existing course pages already say (user's direction). No new facts, numbers, reviews or promises.

## Brand Commitments

- Name: EduVert. Logo: public/images/eduvert-logo.webp.
- Voice: plain, specific and honest. Claims are qualified where needed ("Employment is not guaranteed", "Illustrative example", topic groupings "are not an official module count", "Confirm current availability with EduVert"). Keep that care on every page (user confirmed).
- Contact: +91 96196 78085, communication@eduvert.co, S-10-B, Haware Centurion Mall, 2nd Floor, Seawoods, Navi Mumbai – 400706.

## Evidence on Hand

- Stats used on the site: 5,000+ students trained, 100% placement assistance, 15+ years of expertise, 120+ learning hours (flagship).
- Google review excerpts from named students (components/programs/program-testimonials.tsx) and student video stories (public/images/shorts).
- Logos of companies where students were placed (public/images/companies).
- Classroom photos (public/images/seawoods), tool logos (public/images/tools), syllabus PDF (/downloads/eduvert-digital-marketing-syllabus.pdf).
- Absent: certification body details for SMM ("confirm the current issuing details"), fixed batch dates for focused courses. Do not invent them.

## Product Principles

1. Show the work, not adjectives: what a learner will build, practise and be able to explain.
2. Every claim is one the institute already makes, worded with the same care.
3. One clear next step on every page: book a free demo or talk to a counsellor.
4. The fee is stated plainly, with GST and total, from the shared fee table.
