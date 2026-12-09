---
name: EduVert
description: Practical digital marketing and data analytics institute, Seawoods, Navi Mumbai and live online.
colors:
  canvas-warm: "#fffbf7"
  surface-white: "#ffffff"
  text-primary: "#24252b"
  text-secondary: "#53535a"
  border-subtle: "#ede7e3"
  action-primary: "#1769c2"
  action-hover: "#0f4c93"
  link: "#126f96"
  brand-blue: "#57b7e2"
  brand-yellow: "#f6cd65"
  tint-blue: "#eaf5fe"
  tint-soft-blue: "#f4f8fd"
  tint-yellow: "#fff5db"
typography:
  display:
    fontFamily: "DM Sans, sans-serif"
    fontSize: "52px"
    fontWeight: 700
    lineHeight: "58.24px"
    letterSpacing: "-0.025em"
  display-mobile:
    fontFamily: "DM Sans, sans-serif"
    fontSize: "36px"
    fontWeight: 700
    lineHeight: "41.4px"
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "DM Sans, sans-serif"
    fontSize: "40px"
    fontWeight: 700
    lineHeight: "48px"
  headline-mobile:
    fontFamily: "DM Sans, sans-serif"
    fontSize: "30px"
    fontWeight: 700
    lineHeight: "36px"
  title:
    fontFamily: "DM Sans, sans-serif"
    fontSize: "26px"
    fontWeight: 600
    lineHeight: "33.8px"
  title-small:
    fontFamily: "DM Sans, sans-serif"
    fontSize: "21px"
    fontWeight: 600
    lineHeight: "28.35px"
  body-large:
    fontFamily: "DM Sans, sans-serif"
    fontSize: "18px"
    fontWeight: 400
    lineHeight: "29.7px"
  body:
    fontFamily: "DM Sans, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: "26.4px"
  label:
    fontFamily: "DM Sans, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: "21px"
  button:
    fontFamily: "DM Sans, sans-serif"
    fontSize: "15px"
    fontWeight: 600
    lineHeight: "21px"
rounded:
  sm: "8px"
  md: "12px"
  lg: "16px"
  pill: "999px"
spacing:
  "4": "4px"
  "8": "8px"
  "12": "12px"
  "16": "16px"
  "24": "24px"
  "32": "32px"
  "48": "48px"
  "64": "64px"
  "80": "80px"
  "96": "96px"
components:
  button-primary:
    backgroundColor: "{colors.action-primary}"
    textColor: "{colors.surface-white}"
    typography: "{typography.button}"
    rounded: "{rounded.sm}"
    padding: "0 24px"
    height: "52px"
  button-primary-hover:
    backgroundColor: "{colors.action-hover}"
  button-secondary:
    backgroundColor: "{colors.surface-white}"
    textColor: "{colors.text-primary}"
    typography: "{typography.button}"
    rounded: "{rounded.sm}"
    padding: "0 20px"
    height: "52px"
  button-secondary-hover:
    backgroundColor: "{colors.tint-soft-blue}"
  nav-pill-item:
    textColor: "{colors.text-primary}"
    rounded: "{rounded.pill}"
    padding: "0 12px"
    height: "40px"
  nav-pill-item-current:
    backgroundColor: "{colors.tint-blue}"
    textColor: "{colors.link}"
  topic-chip:
    backgroundColor: "{colors.tint-soft-blue}"
    textColor: "{colors.text-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "4px 12px"
  panel:
    backgroundColor: "{colors.surface-white}"
    rounded: "{rounded.lg}"
    padding: "24px"
  input-field:
    backgroundColor: "{colors.surface-white}"
    textColor: "{colors.text-primary}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: "10px 14px"
  lead-quote-tile:
    backgroundColor: "{colors.action-primary}"
    textColor: "{colors.surface-white}"
    rounded: "{rounded.lg}"
    padding: "40px 36px"
  track-record-tile:
    backgroundColor: "{colors.brand-yellow}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.lg}"
    padding: "20px 28px"
---

# Design System: EduVert

## Overview

**Creative North Star: "The Counsellor's Desk"**

A warm, well-lit desk where a counsellor lays out what a course really involves: cream paper underneath, white sheets on top, one blue folder that holds the thing worth reading first, one yellow card with the honest numbers. The system is calm and plain-spoken. It persuades with real students, concrete work and a stated fee, not with ornament.

Density is moderate: generous section padding (56px mobile, 96px desktop), content held in a 1440px shell, and a recurring two-column split where a short heading column (about 380px) sits beside the material it introduces. Surfaces are flat white panels with a warm hairline; depth is a faint, low shadow reserved for things that float (the sticky form, the open curriculum module, the scrolled header). Everything is set in DM Sans.

The shared course page (`components/course-page`, used by the five course routes) is the reference surface for new work. The ad landing pages under `app/landing/` still use an older shared landing design and are not the reference.

Imagery is the institute's own: student video thumbnails (`public/images/shorts/*.jpg`), placed-company logos (`public/images/companies`), classroom photos and tool logos already on the site. No generated imagery ships. Icons are small drawn inline SVGs (check, arrow, plus, phone, quote mark).

**Key Characteristics:**
- Warm cream ground with white panels and a warm hairline border.
- EduVert blue as the one heavy colour field; brand yellow as the second field for track record and fee.
- One family, DM Sans, with a bold 700 display and 600 titles.
- 16px panel corners, 8px button corners, pill chips and navigation.
- Real student voices and honest qualifiers carried in the layout, not tucked away.

## Colors

A warm neutral base with one saturated blue for action and emphasis and one sunny yellow as its partner field.

### Primary
- **EduVert Action Blue** (action-primary): every primary button, the lead review tile on the course page, check icons, step numbers in the practice aside, the selected demo-time chip. Deepens to **Night Blue** (action-hover) on hover; Night Blue also colours form error text.
- **Reading Teal-Blue** (link): text links, the focus ring, the current navigation item.

### Secondary
- **Sunny Brand Yellow** (brand-yellow): the second colour field. Track-record tile, the play disc on voice-wall video tiles, the quote mark inside the blue tile, text selection on course pages.
- **Sky Brand Blue** (brand-blue): ordered step numerals in the practice list; low-opacity colour blocks in the older studio hero illustration.

### Neutral
- **Warm Cream** (canvas-warm): page ground and alternating section backgrounds; also the inset panel colour when a panel sits on a white section.
- **Paper White** (surface-white): panels, cards, form card, alternating sections, the header nav pill.
- **Ink** (text-primary): headings and primary text; also the dark ground behind video thumbnails.
- **Graphite** (text-secondary): intros, details, captions, field labels.
- **Warm Hairline** (border-subtle): 1px borders on panels, rules between list rows, chip outlines.
- **Pale Sky** (tint-blue): the student-voices section ground, current/hover nav item, the comparison table header row.
- **Mist Blue** (tint-soft-blue): topic chips, career path cards, secondary-button hover, invalid-field background.
- **Butter** (tint-yellow): the closing fee and form section, the fee row of the comparison table.

### Named Rules
**The Two Fields Rule.** Only two colours ever fill a block: Action Blue (the one heavy field per view, such as the lead review) and Brand Yellow (track record, fee). Everything else is cream, white or a pale tint.

**The Fee Is Yellow Rule.** Money is set on or next to yellow: the fee row of the comparison table and the closing section use Butter; the hero fee sits in plain Ink beside the primary button.

## Typography

**Display Font:** DM Sans (with sans-serif)
**Body Font:** DM Sans (with sans-serif)

**Character:** One friendly geometric sans doing everything: tight, bold 700 headlines for confidence, 600 titles for structure, 400 body for plain reading.

### Hierarchy
- **Display** (700, 36px mobile / 52px from 1100px, -0.025em): the page H1 only.
- **Headline** (700, 30px / 40px): section headings; course pages add -0.025em tracking and balanced wrapping.
- **Title** (600, 23px / 26px): panel and aside headings, the form heading, career path roles.
- **Title Small** (600, 20px / 21px): list-item titles, module titles, the track-record sentence.
- **Body Large** (400, 17px / 18px): section intros and the hero outcome line.
- **Body** (400, 16px, 25.6px / 26.4px line height): running text, held to 62 to 68ch in detail paragraphs.
- **Label** (400 to 700, 14px / 21px): captions, facts line, chips, review sources, field labels, qualifiers.
- **Button** (600, 15px / 21px): all buttons and button-like links.

Large figures on the course page sit outside the scale and stay local to it: the hero fee (700, 28px / 34px from 1100px, -0.02em, tabular) and the lead review quote (700, 32px / 44px with 50px line height, -0.02em).

### Named Rules
**The No Eyebrow Rule.** Headings stand alone. No small uppercase or tracked label sits above a heading; the heading and its intro paragraph carry the meaning.

**The Tabular Money Rule.** Fees, totals, step numbers and timetables use tabular figures.

## Layout

A centred shell, max 1440px, with 24px side padding on mobile, 40px from 1100px and 120px from 1440px. Sections stack full-bleed and alternate grounds (cream, white, pale sky, butter) to separate topics without dividers; vertical padding is 56px on mobile and 96px from 1100px.

The single desktop breakpoint that changes layout is 1100px; 700px introduces two-column grids for lists and the voice wall; 480px puts hero buttons side by side. The recurring desktop composition is a heading column (minmax(0, 380px)) beside content with a 64px gap, the heading column often sticky at top 112px. The course hero splits a 540px offer column from a voice wall (1.35fr / 1fr, first row 250px).

Lists prefer ruled rows (1px Warm Hairline top and bottom, 16 to 24px vertical padding) over grids of equal cards. Below 1100px a fixed contact bar (60px plus safe area) sits at the bottom; content and footer pad for it.

## Elevation & Depth

Flat by default. Panels separate from the ground by colour and a 1px Warm Hairline, not by shadow. Shadows are soft, low-contrast, ink-tinted and appear only on elements that float, stick or respond to the pointer.

### Shadow Vocabulary
- **Resting card** (`box-shadow: 0 12px 32px color-mix(in srgb, var(--color-eduvert-text-primary) 6%, transparent)`): the most-used card shadow across the site.
- **Form card** (`box-shadow: 0 12px 32px rgb(36 37 43 / 8%)`): the enquiry card.
- **Sticky panel** (`box-shadow: 0 18px 40px -24px rgb(36 37 43 / 0.3)`): course-page sticky aside and the closing form; a tight negative spread so only the bottom edge darkens.
- **Hover lift** (`box-shadow: 0 10px 28px rgb(36 37 43 / 8%)` with translateY(-2px)): cards marked to lift, mouse only.
- **Scrolled header** (`box-shadow: 0 1px 0 var(--color-eduvert-border-subtle), 0 8px 24px rgb(36 37 43 / 5%)`).

### Named Rules
**The Float Earns Shadow Rule.** A surface gets a shadow only when it floats (sticky, open, hovered, scrolled-over). Static panels use the hairline.

## Shapes

Gently rounded. Panels, tiles, modules and the form card use 16px corners; inner tiles and tool badges 12px; buttons and fields 8px. Chips, navigation items, time slots, the play disc and numbered markers are full pills or circles. Borders are 1px Warm Hairline everywhere except the audience list's 2px Ink top rule. Video tiles clip their thumbnail inside a 16px (voice wall) or 12px (shorts row) corner on an Ink ground.

## Components

### Buttons
Confident and squared-off, never shouty.
- **Shape:** 8px corners; 48 to 52px tall.
- **Primary:** Action Blue with white Button text, 24px side padding, often with a trailing 18px arrow.
- **Hover / Focus:** Night Blue background; press scales to 0.97 (motion allowed); 2px Reading Teal-Blue focus outline offset 2px.
- **Secondary:** white with Warm Hairline border and Ink text; Mist Blue on hover.
- **Header variant:** the site header's primary action is a pill (999px) in Action Blue.
- **Quiet outline (course close):** transparent with a 16% Ink border, white on hover, for the counsellor link under the form.

### Chips
- **Topic chips:** Mist Blue pill, 1px hairline, Label 500, 4px by 12px.
- **Time slots (form):** white 40px pill with hairline; selected state fills Action Blue with white text.

### Cards / Containers
- **Corner Style:** 16px.
- **Background:** white on cream sections; cream inset when sitting on a white section.
- **Shadow Strategy:** none at rest; see Elevation.
- **Border:** 1px Warm Hairline.
- **Internal Padding:** 24px, 28 to 32px from 1100px.

### Inputs / Fields
- **Style:** white box, 1px hairline, 8px corners, 10px by 14px padding; the Label-size field name sits inside the box above the input.
- **Focus:** 2px Reading Teal-Blue outline drawn inside the field (offset -2px).
- **Error:** border turns Action Blue and the field fills Mist Blue; the message is Label in Night Blue.
- **Disabled submit:** Mist Blue with Graphite text and a hairline.

### Navigation
Sticky 76px header on 95% cream with background blur. Desktop links sit in a white pill container (hairline, 4px inner padding, soft shadow); each link is a 40px pill, 14px 600 Ink, turning Pale Sky with Reading Teal-Blue text on hover and when current. Mobile uses a menu sheet plus the fixed bottom contact bar. Course pages add a breadcrumb in Label: a teal "All programs" link, a drawn chevron, the course name.

### Voice Wall (signature)
The course hero's right column: a tall Action Blue lead review (Brand Yellow quote mark, quote set large in white, name and source beneath), a student video tile, a white review tile with hairline, and a full-width Brand Yellow track-record tile stating figures in a sentence with its qualifier ("Employment is not guaranteed.") directly beneath. Tiles settle in once on load: 760ms, cubic-bezier(0.16, 1, 0.3, 1), rising 16px from 40% opacity with a 6px blur, staggered 90ms; tiles are visible without the animation and it is skipped under reduced motion.

### Video Tile
A student Short thumbnail filling a rounded Ink tile, an ink gradient over the bottom 65%, a 56px Brand Yellow play disc, and a white name with a Label "Student video · plays here". The YouTube player loads only on tap. The shorts row variant is 9:16 at 12px corners with an Action Blue disc.

### Ruled List
Rows separated by 1px hairlines, each with a 16px filled check icon in Action Blue, or a numeral in Sky Brand Blue (28px, 700, tabular) only when the order carries meaning.

## Do's and Don'ts

### Do:
- **Do** start new pages from the course page's grammar: alternating section grounds, a 380px heading column beside content, ruled lists, 16px white panels with a hairline.
- **Do** keep one heavy Action Blue field per view and use Brand Yellow as its only partner field.
- **Do** state figures in a sentence with their qualifier at Label size directly beneath ("Employment is not guaranteed.").
- **Do** number items only when order matters; otherwise use the Action Blue check.
- **Do** keep exactly one enquiry form per page at `#enquiry`; other demo buttons glide to it.
- **Do** move only opacity and transform (the voice wall's one-time blur is the exception), 150 to 760ms, ease-out (`cubic-bezier(0.22, 1, 0.36, 1)` by default), gated on `prefers-reduced-motion: no-preference`, with content visible without motion.

### Don't:
- **Don't** put eyebrow or kicker labels above headings.
- **Don't** use a row of big standalone numbers as a stats band.
- **Don't** use thick coloured side borders on cards or list items.
- **Don't** add shadows to static panels; the hairline carries separation.
- **Don't** crop landscape thumbnails into portrait tiles where text breaks; drop the asset instead.
- **Don't** introduce a second typeface.
