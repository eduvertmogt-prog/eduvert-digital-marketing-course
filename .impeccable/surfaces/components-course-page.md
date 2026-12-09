---
version: 1
slug: "components-course-page"
primary_target: "components/course-page"
related_targets: ["app/seo-course-in-navi-mumbai","app/sem-course","app/smm-course","app/data-analytics-python","app/programs/professional-digital-marketing"]
---

# Course pages (shared slug design)

Scope: one shared course page design (components/course-page) rendered for five courses at their original addresses: /programs/professional-digital-marketing, /seo-course-in-navi-mumbai, /sem-course, /smm-course, /data-analytics-python. Mode: Persuade.

Audience and job: people comparing institutes (freshers, working professionals, business owners, homemakers, students) deciding whether EduVert is worth it. Action: book a free demo (or call / WhatsApp a counsellor). Proof and content: only what the five /landing pages already say; institute-wide proof (reviews, student videos, figures, placed companies) comes from the flagship landing page. Constraints: honest qualifiers stay ("Illustrative example", "not an official module count", "Employment is not guaranteed"); fees from components/program-fees.ts; editable through vePage; the one EnquiryForm per page.

Memorable moment: the student voice wall in the first viewport.

## Direction contract

THESIS: Students make the case before the syllabus does. Refuses the category default of headline-plus-form hero followed by a stack of equal feature cards.

OWN-WORLD: The site's world, unchanged: warm cream ground, white panels with the warm hairline border, EduVert blue as the one heavy field (the lead review), brand yellow as the second field (track record, fee), DM Sans throughout, 16px radii, no eyebrow labels over headings.

STORY: Within one screen the visitor reads the course promise, sees real students vouching for EduVert, and finds the fee and the demo button. Scrolling, they see what they will practise, what they will learn, who it suits, more student voices midway, the comparison checklist, then a closing fee and the working demo form.

FIRST VIEWPORT: Left column (about 500px): back link to all programs, course title as H1, one-line outcome, a facts line, fee line, primary "Book My Free Demo" button (glides to the form and focuses it) beside a call link. Right column: voice wall: tall blue lead review quote set large, a student video story tile, a white review tile, and a yellow track-record statement spanning the wall.

FORM: Students say it first (voices-first), position 3 on the ordered list, seed: 195c3a50245369d6

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

Signature interaction and motion: the voice wall's tiles settle in once on load (already visible by default, short ease-out, skipped under reduced motion); video tiles play the student Short in place on tap.
