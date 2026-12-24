# Skill matrix: the web developer

Version 3, 2026-12-11 (round 56: a Taught in field per row, from the
rebuilt pack; no state changed, since no tool run changed. Version 2,
audit 49: every row re-marked against the tests and judge runs of that
day; rows 25 to 34 added). Owner directions: `LEDGER.md` 4el
(the galleries are the minimum), 4en (mastery, a proof per skill), 4eo
(websites only, better than Lovable, Figma and Wix on the same brief),
4ep (no GSAP).
The logo designer has its own file: `skill-matrix-logo.md`.

## How to read it

One row per skill. A row has eight fields:

- **Mastery**: what an expert does, in one sentence.
- **Proof task**: the work that shows it, runnable by someone else.
- **Measured by**: the tool or sheet that gives the number or verdict.
- **Pass line**: the result that counts as passed. A line with no
  number or named verdict is not a pass line.
- **Taught in**: the pack files that teach the skill, read for judgement.
  Teaching is never proof: a row stays at its state until a run passes.
- **State**: `built`, `partly built` or `not built`.
- **Backed by**: the files that exist today and serve the proof.
- **Gap**: what is missing (only for rows not fully built).

`built` means a proof could be run today, start to finish, with the
tool named, and its pass line read from the output. Knowledge in a pack
alone is never `built`: it is `partly built` at most. A tool named but
not yet merged is not backing; it is written in the gap.

Tools named here:

- **site-judge** (`packages/site-judge/`, merged): records a
  scroll-through, screenshots and the numbers; frame rate is software
  GL, so it is a comparison and never a pass.
- **The website sheet** (`skills/quality-reviewer/checklists/
  website-sheet.md`, merged): the scoring headings.
- **A test**: a vitest or node test in the repository.

The agent counts as built only when every row has passed against the
4el references and the owner has seen the proof work (4en). Today no
row has had that last step.

## Summary of state

Built: 2 rows. Partly built: 24. Not built: 8. Rows: 34.

## Rows

### W01. Conversion UX

- Mastery: every page has one job, a visible primary action, proof near the
  action and no dead end.
- Proof task: build a clinic booking landing page from a brief and rank its
  first screen against the brief's single goal.
- Measured by: the website sheet (concept, detail) plus a test that every page
  has one primary action above the fold.
- Pass line: the sheet scores concept 90 of 100 or more (4uc); one primary
  action in the first viewport at 390 and 1440 px.
- State: partly built
- Taught in: playbooks/hero-first.md (first screen, idea said back),
  frameworks/cro-page-design.md, playbooks/landing-page-build.md,
  playbooks/no-dead-ends.md
- Backed by: skills/web-developer/frameworks/cro-page-design.md,
  skills/web-developer/playbooks/landing-page-build.md,
  skills/web-developer/playbooks/no-dead-ends.md,
  packages/proof-clinic/tests/one-action.test.ts
- Gap: A browser test holds one primary action in the first screen at 390 and
  1440 px, in both languages, but only on the clinic proof site (it reads that
  site's own marker). No check reads any other site. The sheet's concept score
  needs a reviewer model (no key). Ran 2026-12-11 (audit 49): proof-clinic 40
  tests pass.

### W02. Type scales and grids

- Mastery: a modular scale and a column grid set once, used everywhere, with
  fluid sizes between phone and desktop.
- Proof task: generate a scale and a 12-column grid from two numbers and render
  a page that uses only those steps.
- Measured by: site-judge computed-style read; a test of the scale.
- Pass line: every font size on the page is a scale step; every block edge sits
  on the grid, with zero off-scale values.
- State: partly built
- Taught in: frameworks/style-materials.md (type),
  frameworks/responsive-layout.md, frameworks/html-css-foundations.md
- Backed by: skills/web-developer/frameworks/responsive-layout.md,
  skills/web-developer/frameworks/html-css-foundations.md,
  packages/proof-law/src/scale.ts, packages/proof-law/tests/scale.test.ts
- Gap: A scale and a 12-column grid come from two numbers in proof-law, tested
  (63 tests pass). The generator lives in a proof package, not the runtime, and
  no run reads computed font sizes from a page to show every size is a step.

### W03. 8-point spacing

- Mastery: all space is on a 4 px base and a 4 and 8 scale, so the rhythm is
  visible and tokens are few.
- Proof task: build a page and list every margin, padding and gap.
- Measured by: site-judge computed-style read; a test over the tokens.
- Pass line: 100 percent of spacing values are on the 4 and 8 scale (multiples
  of 4).
- State: not built
- Taught in: frameworks/design-system-and-tokens.md,
  frameworks/responsive-layout.md
- Backed by: skills/web-developer/frameworks/design-system-and-tokens.md
- Gap: Spacing tokens sit in the proof sites' CSS (proof-clinic tokens.css). No
  test or judge run reads computed spacing against the 4 and 8 rule.

### W04. Accessibility

- Mastery: built to the WCAG 2.2 AA criteria, reported by criterion:
  contrast, focus, names, keyboard order, reduced motion, Arabic order.
- Proof task: build a three-page site, then drive it by keyboard only and walk
  the accessibility tree.
- Measured by: an axe-core run (MPL-2.0, run only, not bundled) in site-judge,
  plus the website sheet's accessibility row.
- Pass line: zero serious or critical axe findings on every page; every control
  reachable and visible on focus; contrast 4.5:1 text.
- State: partly built
- Taught in: frameworks/accessibility-aa.md, frameworks/accessible-design.md,
  frameworks/never-ship-may-bend.md (contrast, focus, keyboard)
- Backed by: packages/site-runtime/src/tokens.ts,
  packages/site-runtime/tests/tokens.test.ts,
  skills/web-developer/frameworks/accessibility-aa.md,
  skills/quality-reviewer/frameworks/accessibility-rows.md
- Gap: Token pairs (site-runtime) and proof-law's 17 text pairs are tested for
  contrast; proof-clinic tests focus and an error summary. No axe run, no
  whole-page scan, no keyboard walk; site-judge does not read the accessibility
  tree.

### W05. Speed budgets

- Mastery: LCP under 2.5 s and INP under 200 ms on a mid phone, with a byte
  budget set before the build and held after.
- Proof task: build the page, then measure on emulated mid phone and slow 4G;
  break the budget on purpose and see it caught.
- Measured by: site-judge (LCP, layout shift, bytes, frame rate); PageSpeed
  through packages/connect-google for a live URL.
- Pass line: LCP under 2.5 s, INP under 200 ms, CLS under 0.1, total first-load
  bytes under the brief's budget, on three runs.
- State: partly built
- Taught in: frameworks/performance-budget.md, playbooks/core-web-vitals.md,
  frameworks/never-ship-may-bend.md (first paint)
- Backed by: packages/connect-google/src/pagespeed.ts,
  packages/scroll-kit/src/budget.ts,
  skills/web-developer/frameworks/performance-budget.md,
  skills/web-developer/playbooks/core-web-vitals.md,
  packages/site-judge/src/judge.ts, packages/site-judge/src/inp.ts
- Gap: site-judge (merged) reads LCP, CLS, INP, bytes and a throttled phone run
  from a local build. Ran 2026-12-11 (audit 49): five proof sites judged: LCP 60
  to 448 ms unthrottled, up to 520 ms throttled; CLS under 0.05; worst INP 216
  ms (proof-cafe desktop, over the 200 ms line, software GL, five runs at once).
  Missing: the byte budget is not an input, so a broken budget is not caught;
  one run, not three; PageSpeed on a live URL not run (no key).

### W06. Scroll choreography

- Mastery: scroll drives story beats with pacing, scrub and pin; the page still
  reads with scripts off and with reduced motion.
- Proof task: build a five-beat scroll story with a frame-sequence hero and a
  pinned section, on phone and desktop.
- Measured by: packages/scroll-kit probe and budget; site-judge frame rate
  during scroll; reduced-motion form checked by test.
- Pass line: at least 30 new frames a second (at most 60) on the scroll
  recording at desktop and on the phone preset; transfer under the kit budget.
- State: partly built
- Taught in: frameworks/award-techniques.md (motion),
  frameworks/motion-design.md, frameworks/open-motion-stack.md,
  frameworks/gsap-to-open-map.md
- Backed by: packages/scroll-kit/src/pacing.ts,
  packages/scroll-kit/src/budget.ts, packages/site-runtime/src/reveal.ts,
  skills/web-developer/frameworks/motion-design.md,
  packages/site-runtime/src/scroll-timeline/pin.ts,
  packages/site-runtime/src/scroll-timeline/scrub.ts,
  packages/proof-scroll/PROOF.md
- Gap: Pin and scrub now exist on CSS scroll timelines with a Motion fallback
  (site-runtime 194 and proof-scroll 9 tests pass). Frame rate cannot be read as
  a pass: the judge uses software GL. Ran 2026-12-11 (audit 49): proof-scroll
  desktop 40.4 fps mean; phone 0 (a still page reads 0, so the number means
  nothing there). Needs a GPU-backed measure.

### W07. Interactive 3D

- Mastery: a scene that earns its weight: model, light, material and pointer
  response, loaded late, with a poster first.
- Proof task: a product hero in Three.js with orbit-light response, its model
  under the byte budget, on phone and desktop.
- Measured by: packages/scene-kit model checks; site-judge for first paint,
  frame rate and WebGL memory.
- Pass line: model within the budget the concept writes (1.5 MB is a starting
  point), poster painted first, at least 30 frames a second on desktop and the
  phone preset, no console errors.
- State: partly built
- Taught in: frameworks/3d-asset-rules.md,
  frameworks/scene-craft-techniques.md, frameworks/award-techniques.md (3D
  ladder)
- Backed by: packages/site-runtime/src/hero3d.ts,
  packages/site-runtime/src/hero-scene.ts,
  packages/scene-kit/src/checks/model-check.ts,
  skills/web-developer/frameworks/scene-craft-techniques.md,
  packages/proof-cafe/src/bag-model.ts, packages/proof-cafe/src/glb.ts
- Gap: proof-cafe has a 91 KB model, poster first, a pointer lamp and four
  forms, browser-tested (104 tests pass). One product scene and one hero
  template only. Frame rate is unreadable under software GL (desktop 15 fps with
  five judges at once); no WebGL memory pass line is set.

### W08. Shaders

- Mastery: written GLSL for distortion, grain, reveal and light on a real
  picture or model, each with a phone tier and a still fallback. No shader
  background: code builds no visual (5bd).
- Proof task: three effects on a supplied picture, each in four forms
  (full, phone, reduced motion, no WebGL).
- Measured by: a browser test of each form; site-judge frame rate.
- Pass line: all four forms render without error for all three effects; full
  form holds at least 30 new frames a second (at most 60) on desktop; a
  shader background is refused.
- State: partly built
- Taught in: frameworks/scene-craft-techniques.md,
  frameworks/award-techniques.md (open tools for effects),
  frameworks/scene-fallbacks-and-rtl.md
- Backed by: packages/site-runtime/src/shader-bg.ts,
  packages/site-runtime/tests/browser.test.ts,
  packages/site-runtime/src/shaders/index.ts,
  packages/site-runtime/tests/shaders-browser.test.ts
- Gap: Eight shader modules (flow field, fluid gradient, iridescent, film,
  distortion, ripple, reveal masks, post) with a fallback module, browser-tested
  for desktop, phone tier, reduced motion, no WebGL and right to left (pass).
  The frame rate line is not readable on software GL.

### W09. WebGPU with fallback

- Mastery: WebGPU where present for heavy effects, WebGL2 and then a still image
  elsewhere, chosen by feature test, never by browser.
- Proof task: one compute-driven particle field over a real picture that falls
  back through WebGL2 to a poster, run in a browser with WebGPU off.
- Measured by: a browser test forcing each rung; site-judge.
- Pass line: all 3 rungs (WebGPU, WebGL2, poster) render their form; the ladder
  never ends empty; the choice is logged by feature test.
- State: built
- Taught in: frameworks/scene-fallbacks-and-rtl.md,
  frameworks/scene-craft-techniques.md (device tiers)
- Backed by: packages/site-runtime/src/capabilities.ts,
  skills/web-developer/frameworks/scene-fallbacks-and-rtl.md,
  packages/site-runtime/src/gpu/ladder.ts,
  packages/site-runtime/tests/gpu.browser.test.ts, packages/proof-gpu/PROOF.md
- Gap: None for the rungs. Ran 2026-12-11 (audit 49): gpu.browser tests force
  WebGPU, WebGPU off, no navigator.gpu, both off, WebGL missing and an injected
  failure: all pass, each rung logged. Hardware WebGPU frame rate is not read
  (software Vulkan: proof-gpu desktop 19.7 fps). The owner has not yet seen it.

### W10. Design systems and tokens

- Mastery: tokens for colour, type, space, radius, shadow and motion, light and
  dark, exported once and used by every component.
- Proof task: from two brand colours produce the full token set and a
  ten-component sheet that uses only tokens.
- Measured by: a test that every pair reaches the AA contrast ratio; a
  scan for any raw value in the component CSS.
- Pass line: zero failing pairs; zero raw colour, size or space values outside
  the token file.
- State: partly built
- Taught in: frameworks/design-system-and-tokens.md,
  frameworks/colour-tokens-oklch.md, frameworks/style-materials.md (material
  sheet)
- Backed by: packages/site-runtime/src/tokens.ts,
  packages/site-runtime/src/colour-ramp.ts,
  packages/site-runtime/tests/tokens.test.ts,
  skills/web-developer/frameworks/design-system-and-tokens.md,
  packages/proof-law/tests/css.test.ts
- Gap: Colour tokens and a no-raw-colour test exist (proof-law). Type, space,
  radius, shadow and motion tokens are made per proof site, not by one shared
  generator, and no scan covers raw size or space values.

### W11. Browser QA and visual checks

- Mastery: every release is opened in a real browser at set sizes in both
  languages, with screenshots compared and faults listed.
- Proof task: take a built site, change one block, and have the check name the
  changed block and nothing else.
- Measured by: site-judge screenshots and diff; packages/site-look.
- Pass line: all pages captured at 320, 390, 768, 1024, 1440 and 1920 px and
  on a phone held sideways, in the client's languages; an unchanged page
  differs by under 0.1 percent of pixels.
- State: partly built
- Taught in: playbooks/eight-widths.md, playbooks/pre-launch-qa.md,
  playbooks/automated-ux-checks.md
- Backed by: packages/site-look/src/shots.ts,
  packages/site-look/src/audit-run.ts,
  skills/web-developer/playbooks/pre-launch-qa.md,
  skills/web-developer/playbooks/automated-ux-checks.md,
  packages/site-judge/src/run.ts
- Gap: site-judge shoots 1440 and 390 px, English and Arabic, from a local build
  or local URL. No 768 px, no image diff, so the changed-block proof cannot run.

### W12. Design rules and critique

- Mastery: states the rule broken and the fix, scores against a rubric, and two
  reviewers agree.
- Proof task: critique five sites (two at the 4el level, three below) blind,
  then compare to a second reviewer.
- Measured by: the website sheet; agreement between two reviewers.
- Pass line: the 4el sites score at or above the sheet pass mark; the weaker
  ones below it; reviewers within one point on every heading.
- State: partly built
- Taught in: checklists/design-review.md, frameworks/never-ship-may-bend.md,
  playbooks/hero-first.md (cold review), playbooks/present-design-decisions.md
- Backed by: skills/web-developer/checklists/design-review.md,
  skills/quality-reviewer/frameworks/the-bar-at-the-reviewers-desk.md,
  skills/quality-reviewer/templates/review-design-deliverable.md,
  skills/quality-reviewer/checklists/website-sheet.md
- Gap: The website sheet is merged and site-judge fills its numbers. No blind
  trial of two reviewers has run, and scoring needs reviewer models (no key).

### W13. Typography

- Mastery: pairs, sizes, weights, measure and leading chosen for the brand and
  the language, with fonts subset and loaded without shift.
- Proof task: set one article page in Latin and Arabic with a pair chosen from
  the brief and loaded with swap and size-adjust.
- Measured by: site-judge (layout shift, font bytes); the sheet's type heading.
- Pass line: CLS under 0.05 from fonts; fonts under 150 KB per language; line
  measure 60 to 75 characters at desktop.
- State: partly built
- Taught in: frameworks/style-materials.md (type),
  frameworks/media-and-fonts.md, frameworks/brand-and-art-direction.md
- Backed by: skills/web-developer/frameworks/media-and-fonts.md,
  skills/web-developer/frameworks/brand-and-art-direction.md,
  packages/brand-kit/src/fonts.ts, packages/proof-law/tests/css.test.ts
- Gap: Swap and a size-adjusted fallback per face are tested on proof-law. No
  check of font bytes per language or of line measure; subsetting is done inside
  the proof build, not a shared tool.

### W14. Composition

- Mastery: hierarchy, contrast of scale, whitespace and alignment that guide the
  eye in order; one focal point per screen.
- Proof task: arrange one hero and two sections from the same content in three
  layouts, and rank them by the sheet.
- Measured by: the website sheet (craft, detail) and a squint test on a blurred
  screenshot.
- Pass line: sheet craft 90 of 100 or more (4uc); a blurred screenshot keeps
  one clear focal point.
- State: not built
- Taught in: frameworks/studied-sites.md (ten patterns as decisions),
  frameworks/page-patterns-from-teardown.md, playbooks/hero-first.md
- Backed by: skills/web-developer/frameworks/page-patterns-from-teardown.md
- Gap: No automated squint or focal check. The sheet is merged but its craft
  score needs a reviewer model.

### W15. Colour theory

- Mastery: a palette built in a perceptual space with roles, states and dark
  mode, checked for contrast and colour-blind safety.
- Proof task: from one brand colour build roles, states and dark mode, and
  simulate three kinds of colour blindness.
- Measured by: tokens test; a simulation check.
- Pass line: all text pairs 4.5:1, large text and controls 3:1; no state relies
  on colour alone in any simulation.
- State: partly built
- Taught in: frameworks/colour-tokens-oklch.md, frameworks/style-materials.md
  (colour), frameworks/accessible-design.md
- Backed by: packages/site-runtime/src/colour-ramp.ts,
  packages/site-runtime/src/tokens.ts,
  skills/web-developer/frameworks/colour-tokens-oklch.md
- Gap: Ramps use HSL, not OKLCH; no colour-blind simulation exists anywhere in
  the packages. Contrast pairs are tested.

### W16. Arabic

- Mastery: Arabic designed as a first language: mirrored layout, Arabic type
  with its own scale, numerals chosen, no broken joins.
- Proof task: the same site in English and Arabic from one source, with logical
  properties and bidi-safe numbers and links.
- Measured by: site-judge in both languages; the Arabic gate (4me); a test for
  physical left and right in CSS.
- Pass line: zero physical left or right in layout CSS; no clipped or
  overlapping text in Arabic at three widths; the Arabic gate (4me) passes.
- State: partly built
- Taught in: playbooks/bilingual-rtl-pages.md,
  frameworks/scene-fallbacks-and-rtl.md, frameworks/studied-sites.md (Gulf and
  Arabic), uae.md
- Backed by: skills/web-developer/playbooks/bilingual-rtl-pages.md,
  skills/web-developer/frameworks/scene-fallbacks-and-rtl.md,
  skills/web-developer/uae.md, packages/arabic-check/src/page-scan.ts,
  packages/reader-panel/src/panel.ts, packages/proof-law/tests/css.test.ts
- Gap: One stylesheet test bans physical left and right (proof-law only).
  site-judge runs Arabic at desktop and phone, two widths not three.
  arabic-check (render, OCR, shaping) and reader-panel exist but were not run on
  a site here; the panel needs the key (4eg).

### W17. Phone

- Mastery: designed for the thumb first: tap targets, safe areas, light effects,
  no hover-only meaning, the phone profile run.
- Proof task: take the site through the phone preset and the throttled phone
  profile with touch, checking every control and effect.
- Measured by: site-judge phone run; a tap-target test.
- Pass line: every target at least 44 px; no horizontal scroll at 320 px; LCP
  under 2.5 s on the phone preset on slow 4G.
- State: partly built
- Taught in: frameworks/responsive-layout.md, frameworks/award-techniques.md
  (phone version), playbooks/eight-widths.md
- Backed by: packages/site-runtime/src/capabilities.ts,
  skills/web-developer/frameworks/responsive-layout.md,
  packages/site-judge/src/run.ts
- Gap: site-judge records sideways scroll (none on all proof runs) and a
  throttled phone run. No target-size scan except the clinic's primary action;
  no 320 px width.

### W18. Design files and prototype (Figma's part)

- Mastery: tokens and components handed over as files a designer can open and
  edit, with a clickable prototype of the flow.
- Proof task: export the token set and ten components to a design file format,
  and a clickable prototype of the booking flow.
- Measured by: opening the files in a design tool; a round-trip test.
- Pass line: a designer opens the files with all tokens as variables and edits
  one colour; the site rebuilds with the change.
- State: not built
- Taught in: playbooks/design-to-dev-handoff.md,
  frameworks/brand-and-art-direction.md
- Backed by: skills/web-developer/playbooks/design-to-dev-handoff.md
- Gap: No export, no prototype, no round trip. brand-kit writes CSS variables
  only. Open formats to study: W3C design tokens JSON, SVG, and an editable HTML
  prototype.

### W19. Hosting

- Mastery: guides the client to stage, go live, set the domain and
  certificates, roll back and back up on their own host, without a
  developer. We never host or sell a domain (4rz).
- Proof task: write the zip and set-up guides for staging, go-live and
  rollback, and follow them on a test host: break the site, roll it back.
- Measured by: packages/site-deploy tests; a live check of the URL.
- Pass line: staging, go-live and rollback each finish in under 10 minutes in
  the test, with the previous version served after rollback.
- State: partly built
- Taught in: frameworks/staging-and-rollback.md,
  playbooks/host-and-domain-setup.md, playbooks/domains-dns-hosting.md
- Backed by: packages/site-deploy/src/staging.ts,
  packages/site-deploy/src/golive.ts, packages/site-deploy/src/backup.ts,
  packages/site-deploy/tests/golive.test.ts,
  skills/web-developer/frameworks/staging-and-rollback.md,
  packages/site-deploy/src/dns.ts, packages/site-deploy/tests/adapters.test.ts
- Gap: Ran 2026-12-11 (audit 49): site-deploy 62 tests pass on fakes: staging,
  go live, a failed smoke test and a 60-minute watch roll back. No live host
  run, no live account.

### W20. Client editing

- Mastery: says plainly that we give the client no editor (4qt): the
  hand-over notes show how text, images and prices change on their own host,
  and a change from us is a new order.
- Proof task: a client asks to edit a heading themselves after delivery.
- Measured by: the hand-over pack read against the answer.
- Pass line: no editor on our side is offered; the notes say where the
  heading is and how to keep a way back.
- State: not built
- Taught in: playbooks/no-code-and-cms-builds.md, playbooks/handover-notes.md
- Backed by: skills/web-developer/playbooks/no-code-and-cms-builds.md
- Gap: No editing layer of our own; knowledge on buying a CMS only.

### W21. Shop

- Mastery: catalogue, cart and checkout for a website, with local payment, tax
  and delivery.
- Proof task: a five-product shop taking a test payment through Stripe
  and sending an order email.
- Measured by: a test order end to end; the sheet's detail.
- Pass line: 1 test order completes; totals, tax and delivery match hand
  calculation; the order email arrives.
- State: partly built
- Taught in: frameworks/gulf-commerce.md, playbooks/shopify-store-setup.md,
  playbooks/woocommerce-setup.md
- Backed by: packages/pay-stripe/package.json,
  skills/web-developer/frameworks/gulf-commerce.md,
  skills/web-developer/playbooks/shopify-store-setup.md,
  packages/connect-shopify/src/cart.ts
- Gap: Payment adapters and a Shopify cart reader exist; no catalogue or cart on
  a site we build, no test order.

### W22. Bookings

- Mastery: a booking widget with real availability, reminders and a calendar
  entry, in both languages.
- Proof task: book, move and cancel a slot on a clinic site, with a reminder
  sent.
- Measured by: a browser test of the three actions; a mail check.
- Pass line: 1 booking blocks its slot; a cancel frees it; a reminder arrives;
  the calendar entry has the right time zone.
- State: not built
- Taught in: playbooks/integrations-more.md, playbooks/integrations.md
- Backed by: skills/web-developer/playbooks/integrations-more.md
- Gap: proof-clinic has a request form with a day and time window, not a
  booking: no availability store, no reminder, no calendar entry.

### W23. Forms

- Mastery: clear labels, inline errors, spam control, consent and a reliable
  route to the client's inbox or CRM and WhatsApp.
- Proof task: a contact form that reaches email, CRM and WhatsApp, with a bot
  caught and an error shown in Arabic.
- Measured by: a browser test; a delivery check in each channel.
- Pass line: a real entry reaches all three channels in 60 seconds; a scripted
  bot is blocked; every error is announced to a screen reader.
- State: partly built
- Taught in: playbooks/forms-crm-whatsapp.md, frameworks/form-spam-controls.md
- Backed by: skills/web-developer/frameworks/form-spam-controls.md,
  skills/web-developer/playbooks/forms-crm-whatsapp.md,
  packages/connect-whatsapp/package.json, packages/connect-email/package.json,
  packages/proof-clinic/tests/booking.test.ts
- Gap: proof-clinic's form is browser-tested: a field error each, focus on the
  first, retry, and Arabic. Nothing is sent, so no channel delivery; no spam
  control in code.

### W24. A working site from a brief (Lovable's part)

- Mastery: from a plain brief to a finished multi-page site, with copy, images,
  forms and a live link, in one run.
- Proof task: three different briefs (clinic, cafe, law firm), each run once,
  side by side against the same brief given to Lovable.
- Measured by: the website sheet on both outputs, scored blind.
- Pass line: ours scores above the other on at least two of three briefs and
  meets the 4el pass mark on all three.
- State: partly built
- Taught in: playbooks/brief-to-build.md, frameworks/studied-sites.md,
  frameworks/style-materials.md, playbooks/hero-first.md,
  playbooks/eight-widths.md
- Backed by: skills/web-developer/playbooks/brief-to-build.md,
  skills/web-developer/examples/clinic-landing-page-build.md,
  packages/proof-clinic/PROOF.md, packages/proof-cafe/PROOF.md,
  packages/proof-law/PROOF.md
- Gap: Three proof sites (clinic, cafe, law) were built from briefs by workers
  and pass their tests. No single agent run goes brief to live site, and no
  side-by-side against Lovable has been made.

### W25. Analytics, tags and consent

- Mastery: a measurement plan, tags fired once, events named for the funnel, and
  consent that gates every tag.
- Proof task: set up GA4 and a tag manager on a proof site with four events and
  a consent banner; read the tags back.
- Measured by: packages/site-look tag reading and its rules; a browser test.
- Pass line: the four events fire once each; no tag fires before consent; the
  reader lists every tag with its owner.
- State: partly built
- Taught in: playbooks/tracking-implementation.md,
  frameworks/consent-and-data-layer.md, frameworks/consent-and-trust-design.md
- Backed by: packages/site-look/src/tags-inspect.ts,
  packages/site-look/src/tags-rules.ts,
  skills/web-developer/playbooks/tracking-implementation.md,
  skills/web-developer/frameworks/consent-and-data-layer.md
- Gap: site-look reads the tags of a live site and tests pass; nothing writes
  them into our builds and no consent banner component exists.

### W26. Domains, DNS and migration

- Mastery: a launch guide that moves the domain and redirects without
  breaking mail, with the old zone kept; the client makes every DNS change
  (4rz).
- Proof task: write each record as type, host and value to move a test domain
  to staging then live, leave mail records alone, then restore the zone.
- Measured by: packages/site-deploy dns, registrar and golive tests.
- Pass line: only web records change, and the client makes the change; no mail
  record changes; the zone restores exactly (1 of 1 trials).
- State: partly built
- Taught in: playbooks/domains-dns-hosting.md,
  playbooks/host-and-domain-setup.md, frameworks/structured-data-redirects.md
- Backed by: packages/site-deploy/src/dns.ts,
  packages/site-deploy/src/cloudflare-dns.ts,
  packages/site-deploy/tests/dns.test.ts,
  skills/web-developer/playbooks/domains-dns-hosting.md
- Gap: Proven on fakes; no live registrar or DNS account has been used.

### W27. Security and privacy of a site

- Mastery: headers, cookies, forms and third-party scripts set so a client site
  is hard to abuse and says what it keeps.
- Proof task: scan a proof site for security headers, cookie flags, form abuse
  and external scripts.
- Measured by: a header and cookie check run by site-audit or site-judge.
- Pass line: every required header present; no cookie without Secure and
  SameSite; zero unlisted third-party scripts.
- State: not built
- Taught in: frameworks/security-basics.md, frameworks/never-ship-may-bend.md
  (consent, claims)
- Backed by: skills/web-developer/frameworks/security-basics.md
- Gap: knowledge only: neither site-audit nor site-judge reads headers or
  cookies. Size S to M.

### W28. Reading an existing site

- Mastery: reads a client's live site as a visitor and returns findings ranked
  by effect, each with evidence and an owner.
- Proof task: run the site audit on a fixture site with planted faults.
- Measured by: packages/site-audit tests (23 pass).
- Pass line: each planted fault is reported with the address, the element and
  the number; every finding names an owner pack; the report is ranked.
- State: built
- Taught in: playbooks/assess-client-site.md, playbooks/redesign-diagnostic.md,
  playbooks/site-audit-fix-list.md
- Backed by: packages/site-audit/src/audit.ts,
  packages/site-audit/tests/audit.test.ts,
  skills/web-developer/playbooks/assess-client-site.md
- Gap: Ran 2026-12-11 on a local fixture only; no live client site, and the
  Arabic is never scored (a reader model must read it).

### W29. Platform builds: WordPress and Shopify

- Mastery: builds and hands over on the platform the client already runs, when
  that is the right call.
- Proof task: set up a test store and a test WordPress site from the brief and
  hand them over.
- Measured by: connector tests; a test order or page published.
- Pass line: 1 page or product published through the connector and read back,
  for each of the 2 platforms.
- State: partly built
- Taught in: playbooks/wordpress-build-maintain.md,
  playbooks/shopify-store-setup.md,
  playbooks/site-builders.md
- Backed by: packages/connect-shopify/src/setup.ts,
  skills/web-developer/playbooks/wordpress-build-maintain.md
- Gap: connect-shopify only. No WordPress connector on this branch
  (the brief names connect-wordpress; it is not here). Size M each.

### W30. Images, video and fonts delivered light

- Mastery: responsive images in modern formats, posters before video, lazy
  loading and subset fonts.
- Proof task: ship a gallery page and a video hero under the byte budget.
- Measured by: site-judge bytes and LCP; site-audit image findings.
- Pass line: page under budget; no image over its display size by 2x; no finding
  for heavy or unsized images.
- State: partly built
- Taught in: frameworks/media-and-fonts.md, frameworks/video-led-pages.md,
  frameworks/3d-asset-rules.md
- Backed by: packages/site-audit/src/checks-page.ts,
  packages/brand-kit/src/webp.ts,
  skills/web-developer/frameworks/media-and-fonts.md
- Gap: the audit finds heavy and unsized images; no builder makes the responsive
  set or poster for our sites.

### W31. Page transitions and micro-interactions

- Mastery: small motion that confirms an action, never blocks, and is off for
  reduced motion.
- Proof task: add a transition, a hover response and a loader to a proof site.
- Measured by: site-runtime browser tests; site-judge INP.
- Pass line: all forms render; reduced motion shows the end state; INP under 200
  ms.
- State: partly built
- Taught in: frameworks/motion-design.md, frameworks/prerender-and-passkeys.md,
  frameworks/style-materials.md (motion)
- Backed by: packages/site-runtime/src/interact/page-transition.ts,
  packages/site-runtime/tests/interact-browser.test.ts,
  packages/site-runtime/src/interact/tilt.ts
- Gap: Browser tests pass. INP under software GL is a comparison, not a phone.

### W32. Safari, Firefox and a real phone

- Mastery: every release checked in the engines clients use, including iPhone
  Safari.
- Proof task: run the proof sites in WebKit and Firefox and on a phone profile.
- Measured by: a cross-browser run of the judge.
- Pass line: no console error and no layout fault in all three engines.
- State: not built
- Taught in: playbooks/eight-widths.md, playbooks/automated-ux-checks.md (a
  real phone is not available to the agent)
- Backed by: packages/site-judge/src/browser.ts
- Gap: `tools/device-run.mjs` opens pages in WebKit and mobile Chromium in
  the check run and reads sideways scroll only: no Firefox, no console
  errors, no real phone. iPhone Safari is common in the UAE. Size M.

### W33. Information architecture and wireframes

- Mastery: a sitemap, page jobs and wireframes agreed before a pixel is drawn.
- Proof task: from a brief, produce a sitemap, three wireframes and a navigation
  test.
- Measured by: the sheet's concept heading; a link and depth check on the
  sitemap.
- Pass line: every page within 2 clicks (stricter owner list); one job a
  page; no dead end.
- State: not built
- Taught in: playbooks/ux-architecture.md, playbooks/no-dead-ends.md,
  playbooks/brief-to-build.md
- Backed by: skills/web-developer/playbooks/ux-architecture.md,
  skills/web-developer/playbooks/no-dead-ends.md
- Gap: knowledge only; nothing draws or checks a sitemap or wireframe.

### W34. Handover and upkeep

- Mastery: the client gets the zip, notes and a guide; after delivery we keep
  no watch and no access (4qt, 4rz).
- Proof task: hand over a proof site and check the pack as the client would.
- Measured by: site-deploy handover and backup tests; site-audit.
- Pass line: handover pack lists every login owner; the restore is timed; the
  audit at hand-over shows no high finding.
- State: partly built
- Taught in: playbooks/handover-notes.md, playbooks/monitor-and-maintain.md,
  frameworks/auto-fix-limits.md
- Backed by: packages/site-deploy/src/handover.ts,
  packages/site-deploy/src/backup.ts,
  skills/web-developer/playbooks/monitor-and-maintain.md
- Gap: fakes only; no scheduled monthly run exists.
