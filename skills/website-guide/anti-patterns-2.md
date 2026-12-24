# The web never list (part 2: Motion, Copy, Tech, 2D SaaS widgets)

Verified: 2026-12-14

Part 2 of THE single never list (2D SaaS widgets: LEDGER 4jb). Read
[part 1](anti-patterns.md) first for the rules, the owner rulings and
how items are checked. Same format: rule, why, instead, how checked.
Item ids are quoted in reports.

## Motion and interaction

### M1. Static scroll
- Rule: no sections that sit still as they pass; no fade-and-slide
  entrance on every section as the only movement.
- Why: a page with no depth feels dead; one effect everywhere is noise.
- Instead: one orchestrated moment per section: pins, scrubs, depth.
- Checked: by eye: scroll video; two sections in a row with no motion.

### M2. Basic hover fades
- Rule: no colour swap or opacity change as the only feedback.
- Why: the weakest feedback; it does not say "this is alive".
- Instead: the state matrix: light, depth, shape or spring response.
- Checked: mechanical: states; by eye: hover, focus, pressed frames.

### M3. Abrupt jumps
- Rule: no element appearing unstaged, no hard reload between pages.
- Why: a jump breaks the world the visitor was just in.
- Instead: staged entrances; View Transitions or a transition layer.
- Checked: by eye: page change recorded on video; a white flash fails.

### M4. Layout-thrashing animation
- Rule: never animate width, height, top, left, right, bottom, margin
  or padding; no scroll handler that reads layout.
- Why: it forces layout every frame and drops frames on a mid phone.
- Instead: transform, opacity, clip-path, filters; `will-change` rarely.
- Checked: grep for those properties in motion code; throttled trace.

### M5. Motion with no still, sound unasked, intro with no skip
- Rule: no motion without a designed still for reduced motion; no
  sound before the visitor asks; no intro without a skip.
- Why: motion can hurt or block; the still must say the idea alone.
- Instead: `prefers-reduced-motion` still; sound on tap; skip at once.
- Checked: by eye: reduced-motion capture; the intro skip is present.

### M6. Scroll that fights the visitor
- Rule: no smooth scroll that breaks keyboard, find-in-page or anchors;
  no scroll jank on the throttled phone trace.
- Why: access and trust; a hijacked scroll is a leave signal.
- Instead: native scroll everywhere; scroll position is read, never
  taken over (4sh item 103).
- Checked: keyboard test; throttled phone trace; mechanical: timing.

## Copy

### C1. CSS or technical terms as visible copy
- Rule: no "grid", "flex", "bento", "z-index", "viewport" or any
  build term as text a visitor reads.
- Why: owner ruling 4iz; it shows the demo, not the brand.
- Instead: the brand's real words about what the client does.
- Checked: grep the visible text against build terms; by eye.

### C2. Brand copy that is not real
- Rule: no filler, labels standing for words, or generic "Your brand".
- Why: owner ruling 4iz; copy is the page; generic copy fits no one.
- Instead: real copy in the brand's voice, in both languages.
- Checked: mechanical: placeholder; by eye: the swap test on the lines.

### C3. A fact, figure, review, logo or person not supplied
- Rule: no invented client, count, result, testimonial or face.
- Why: invented proof is a lie under the client's name.
- Instead: ask for it, show real specifics, or cut the section.
- Checked: by eye: every figure traced to a supplied source.

### C4. A claim of compliance or approval without evidence
- Rule: no certification, licence, regulator or "approved" claim. A
  licence number stated as a plain fact is not a claim.
- Why: a false claim is a legal risk the client carries.
- Instead: the client's evidence on file, or no claim.
- Checked: by eye: each badge and "approved by" line has its evidence.

### C5. Machine-written phrasing
- Rule: none of the AI tells: "not just X but Y", threes, stock words
  (elevate, seamless, unlock), borrowed authority, empty intensifiers.
- Why: a buyer who spots one stops trusting the next claim.
- Instead: the plain fact: a number, a name, a place.
- Checked: by eye: run [AI tells](../taste/ai-tells.md) and
  [English slop](../taste/slop-english.md) on every line.

### C6. Arabic that is wrong or flipped English
- Rule: no letters split or spaced, mirrored logo or clock, left to
  right layout under Arabic, Latin fallback type, or unchecked Arabic.
- Why: Arabic readers see the break at once ([Arabic slop](
  ../taste/slop-arabic.md)).
- Instead: designed right to left first; the Arabic gate passed.
- Checked: mechanical: arabic; the Arabic gate scripts (4me).

## Tech

### T1. GSAP and other closed motion tools
- Rule: no GSAP, ScrollTrigger or Spline in anything we build.
- Why: owner ruling 4dx; licence and account limits; open tools match.
- Instead: Motion, CSS scroll-driven animation, Theatre.js.
- Checked: grep imports and the lockfile; map
  (`skills/web-developer/frameworks/gsap-to-open-map.md`) gives each effect its
  open tool.

### T2. Controls you cannot reach or see by keyboard
- Rule: no control without a visible focus state and a label; no
  sticky item hiding the focused field.
- Why: access failure, and an unlabelled box hides the destination.
- Instead: native elements, labels, a focus ring from the tokens.
- Checked: keyboard pass through the page; mechanical: states.

### T3. A form or button that does nothing
- Rule: no thank-you with no lead behind it; no dead button.
- Why: a lost lead is worse than no form.
- Instead: a test lead arrives, in both languages, before hand-off.
- Checked: submit a test lead and see it arrive.

### T4. A consent choice that is not even-handed
- Rule: no refusal lighter than acceptance; nothing fires before choice.
- Why: consent design
  (`skills/web-developer/frameworks/consent-and-trust-design.md`).
- Instead: reject with the weight of accept; tags wait for consent.
- Checked: debug view shows no event before the choice; by eye.

### T5. A scene or film that blocks the first paint
- Rule: no headline or action that waits for WebGL, video or fonts.
- Why: a failed scene leaves a blank page; speed is a gate.
- Instead: text in the first paint; dynamic import; a designed poster.
- Checked: mechanical: timing; by eye: capture with the scene blocked.

## 2D SaaS widgets

Owner rule 4jb. The page is an experience, not a software screenshot.
Instead of all five below: a live 3D WebGL scene as the centrepiece
(three.js or R3F), spatial scroll that drives the camera through depth,
and massive editorial type over the canvas.

### D1. Mock browser windows and app-window frames
- Rule: no fake browser chrome or app window around a screenshot, except
  the browser-frame preview image of a concept (4qj).
- Why: it is the stock SaaS hero; it shows a template, not the product.
- Instead: the live scene, or the real interface shown full-bleed.
- Checked: by eye: any title bar, traffic-light dots or window frame.

### D2. Dashboards and widget panels as page content
- Rule: no analytics dashboard or widget panel as a section's main
  content. A few floating glass data cards beside a 3D centrepiece, where
  the owner's preview style places them (4qj), are allowed.
- Why: it reads as a product tour, and the figures are usually invented.
- Instead: the object or place in 3D; one real figure as large type.
- Checked: by eye: charts, stat tiles or toggles standing as a section.

### D3. Pill buttons and pill filter or segment bars
- Rule: no default pill buttons, pill filters or segmented controls.
  Soft pill controls designed for the brand (4ng) are allowed.
- Why: the default 2D control set of every SaaS page.
- Instead: actions designed from the brand: type, shape, motion.
- Checked: by eye: fully rounded controls in a row or as the action.

### D4. Rounded rectangular cards as the content unit
- Rule: no rounded cards as the way a page holds its content. Glass
  data cards in the owner's preview style (4qj) and cards that show the
  same facts in the same order (judge floor) are allowed.
- Why: cards flatten every idea to the same box.
- Instead: type on the canvas, depth, scale shifts, spatial sections.
- Checked: by eye: three or more rounded boxes carrying a section.

### D5. HTML boxes on dark standing in for an experience
- Rule: no dark ground with HTML boxes passing as a designed scene.
- Why: dark plus boxes is a template with the lights off.
- Instead: a real scene with light and depth; type that fills it.
- Checked: by eye: remove the boxes; if no scene remains, it fails.

## Added from the master guide (LEDGER 4jg)

Same format. Ids continue the S and M series of the lists above.
The guide's other avoid items already sit in items L1-L3, S1, S2,
M1, M2, M4, I1, D1-D3 and C1; see [master guide, part 2](
master-guide-2.md).

### S7. Pure black or pure white
- Rule: never an opaque `#000`, `#fff`, `black`, `white` or lightness 0
  or 1 in CSS, SVG or inline styles, nor as a WebGL clear or
  background colour; a translucent highlight is allowed ([G46](
  master-guide-3.md)).
- Why: pure black hides depth and glares; pure white glares.
- Instead: tinted charcoal or slate, warm off-white ([G2](
  master-guide.md)).
- Checked: search styles and scene code for each form; any hit fails.

### M7. `transition: all` and unnamed fades
- Rule: no `transition: all` and no lazy `0.2s ease` fade standing as
  the motion; every transition names the properties it moves.
- Why: `all` animates layout and paint properties by accident.
- Instead: name transform, opacity or clip-path ([G27](
  master-guide-2.md)).
- Checked: search `transition` declarations for `all`; any hit fails.

### C7. Generic fluff or labels
- Rule: no "Revolutionize your workflow" style copy; no "Learn more",
  "Click here", "Read more", "Submit" or their Arabic forms. A headline
  aims at 2 to 4 words: past that ask for a shorter one; no word count
  alone fails a line, and an approved line stands.
- Why: generic copy fits any company and says nothing.
- Instead: short, concrete headlines and bespoke labels ([G43-G45](
  master-guide-3.md)).
- Checked: search the copy in both languages; read each headline.

### I7. Media off the site's grade
- Rule: no image, loop or model outside the one colour grade and
  lighting mood of the site; no unedited bright stock on a dark page.
- Why: one off-grade asset breaks the world the scene built.
- Instead: regrade or remake it, or cut it ([G51](master-guide-3.md)).
- Checked: by eye: assets side by side against the stated grade.
