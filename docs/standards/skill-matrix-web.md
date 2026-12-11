# Skill matrix: the web developer

Version 1, 2026-12-11. Owner directions: `LEDGER.md` 4el (the galleries
are the minimum), 4en (mastery, a proof per skill), 4eo (websites only,
better than Lovable, Figma and Wix on the same brief), 4ep (no GSAP).
The logo designer has its own file: `skill-matrix-logo.md`.

## How to read it

One row per skill. A row has seven fields:

- **Mastery**: what an expert does, in one sentence.
- **Proof task**: the work that shows it, runnable by someone else.
- **Measured by**: the tool or sheet that gives the number or verdict.
- **Pass line**: the result that counts as passed. A line with no
  number or named verdict is not a pass line.
- **State**: `built`, `partly built` or `not built`.
- **Backed by**: the files that exist today and serve the proof.
- **Gap**: what is missing (only for rows not fully built).

`built` means a proof could be run today, start to finish, with the
tool named, and its pass line read from the output. Knowledge in a pack
alone is never `built`: it is `partly built` at most. A tool named but
not yet merged is not backing; it is written in the gap.

Tools named here:

- **site-judge** (`packages/site-judge/`, round 37, VJ1): records a
  scroll-through, screenshots and the numbers. Not merged when this
  file was written.
- **The website sheet** (`skills/quality-reviewer/`, round 37, WS1):
  the scoring headings. Not merged when this file was written.
- **A test**: a vitest or node test in the repository.

The agent counts as built only when every row has passed against the
4el references and the owner has seen the proof work (4en). Today no
row has had that last step.

## Summary of state

Built: 0 rows. Partly built: 16. Not built: 8. Rows: 24.

## Rows

### W01. Conversion UX

- Mastery: every page has one job, a visible primary action, proof near
  the action and no dead end.
- Proof task: build a clinic booking landing page from a brief and
  rank its first screen against the brief's single goal.
- Measured by: the website sheet (concept, detail) plus a test that
  every page has one primary action above the fold.
- Pass line: the sheet scores concept 4 of 5 or more; one primary
  action in the first viewport at 390 and 1440 px.
- State: partly built
- Backed by: skills/web-developer/frameworks/cro-page-design.md,
  skills/web-developer/playbooks/landing-page-build.md,
  skills/web-developer/playbooks/no-dead-ends.md
- Gap: no automatic check of the first screen; sheet not merged.

### W02. Type scales and grids

- Mastery: a modular scale and a column grid set once, used
  everywhere, with fluid sizes between phone and desktop.
- Proof task: generate a scale and a 12-column grid from two numbers
  and render a page that uses only those steps.
- Measured by: site-judge computed-style read; a test of the scale.
- Pass line: every font size on the page is a scale step; every block
  edge sits on the grid, with zero off-scale values.
- State: not built
- Backed by: skills/web-developer/frameworks/responsive-layout.md,
  skills/web-developer/frameworks/html-css-foundations.md
- Gap: no scale or grid generator; no computed-style check.

### W03. 8-point spacing

- Mastery: all space is a multiple of 8 (4 for fine detail), so the
  rhythm is visible and tokens are few.
- Proof task: build a page and list every margin, padding and gap.
- Measured by: site-judge computed-style read; a test over the tokens.
- Pass line: 100 percent of spacing values are multiples of 4 and 95
  percent are multiples of 8.
- State: not built
- Backed by: skills/web-developer/frameworks/design-system-and-tokens.md
- Gap: the tokens package makes colour only; no spacing tokens or check.

### W04. Accessibility

- Mastery: WCAG 2.2 AA met by construction: contrast, focus, names,
  keyboard order, reduced motion, Arabic reading order.
- Proof task: build a three-page site, then drive it by keyboard only
  and walk the accessibility tree.
- Measured by: an axe-core run (MPL-2.0, run only, not bundled) in
  site-judge, plus the website sheet's accessibility row.
- Pass line: zero serious or critical axe findings on every page;
  every control reachable and visible on focus; contrast 4.5:1 text.
- State: partly built
- Backed by: packages/site-runtime/src/tokens.ts,
  packages/site-runtime/tests/tokens.test.ts,
  skills/web-developer/frameworks/accessibility-aa.md,
  skills/quality-reviewer/frameworks/accessibility-rows.md
- Gap: contrast of token pairs is tested; whole pages are not scanned.

### W05. Speed budgets

- Mastery: LCP under 2.5 s and INP under 200 ms on a mid phone, with
  a byte budget set before the build and held after.
- Proof task: build the page, then measure on emulated mid phone and
  slow 4G; break the budget on purpose and see it caught.
- Measured by: site-judge (LCP, layout shift, bytes, frame rate);
  PageSpeed through packages/connect-google for a live URL.
- Pass line: LCP under 2.5 s, INP under 200 ms, CLS under 0.1, total
  first-load bytes under the brief's budget, on three runs.
- State: partly built
- Backed by: packages/connect-google/src/pagespeed.ts,
  packages/scroll-kit/src/budget.ts,
  skills/web-developer/frameworks/performance-budget.md,
  skills/web-developer/playbooks/core-web-vitals.md
- Gap: field reading exists for live URLs; no local measure of a
  build; INP needs a scripted interaction run; site-judge not merged.

### W06. Scroll choreography

- Mastery: scroll drives story beats with pacing, scrub and pin; the
  page still reads with scripts off and with reduced motion.
- Proof task: build a five-beat scroll story with a frame-sequence
  hero and a pinned section, on phone and desktop.
- Measured by: packages/scroll-kit probe and budget; site-judge frame
  rate during scroll; reduced-motion form checked by test.
- Pass line: at least 50 frames a second on the scroll recording at
  desktop, 30 on the phone preset; transfer under the kit budget.
- State: partly built
- Backed by: packages/scroll-kit/src/pacing.ts,
  packages/scroll-kit/src/budget.ts,
  packages/site-runtime/src/reveal.ts,
  packages/site-runtime/src/smooth-scroll.ts,
  skills/web-developer/frameworks/motion-design.md
- Gap: no pin or section-scrub primitive on CSS scroll timelines;
  frame rate is not measured until site-judge lands.

### W07. Interactive 3D

- Mastery: a scene that earns its weight: model, light, material and
  pointer response, loaded late, with a poster first.
- Proof task: a product hero in Three.js with orbit-light response,
  its model under the byte budget, on phone and desktop.
- Measured by: packages/scene-kit model checks; site-judge for first
  paint, frame rate and WebGL memory.
- Pass line: model under 1.5 MB, poster painted first, 45 frames a
  second on desktop, 30 on the phone preset, no console errors.
- State: partly built
- Backed by: packages/site-runtime/src/hero3d.ts,
  packages/site-runtime/src/hero-scene.ts,
  packages/scene-kit/src/checks/model-check.ts,
  skills/web-developer/frameworks/scene-craft-techniques.md
- Gap: one hero template; custom components and pointer physics are
  not built; frame rate unmeasured.

### W08. Shaders

- Mastery: written GLSL for flow, distortion, grain, reveal and
  light, each with a phone tier and a still fallback.
- Proof task: three shader backgrounds with typed uniforms, each in
  four forms (full, phone, reduced motion, no WebGL).
- Measured by: a browser test of each form; site-judge frame rate.
- Pass line: all four forms render without error for all three
  shaders; full form holds 50 frames a second on desktop.
- State: partly built
- Backed by: packages/site-runtime/src/shader-bg.ts,
  packages/site-runtime/tests/browser.test.ts
- Gap: one gradient and noise shader; the library (round 37, SH1)
  is not merged.

### W09. WebGPU with fallback

- Mastery: WebGPU where present for heavy effects, WebGL2 and then
  a still image elsewhere, chosen by feature test, never by browser.
- Proof task: one compute-driven particle field that falls back
  through WebGL2 to a poster, run in a browser with WebGPU off.
- Measured by: a browser test forcing each rung; site-judge.
- Pass line: all 3 rungs (WebGPU, WebGL2, poster) render their form;
  the ladder never ends empty; the choice is logged by feature test.
- State: not built
- Backed by: packages/site-runtime/src/capabilities.ts,
  skills/web-developer/frameworks/scene-fallbacks-and-rtl.md
- Gap: the ladder covers scene, video and poster; no WebGPU rung.

### W10. Design systems and tokens

- Mastery: tokens for colour, type, space, radius, shadow and motion,
  light and dark, exported once and used by every component.
- Proof task: from two brand colours produce the full token set and a
  ten-component sheet that uses only tokens.
- Measured by: a test that every pair meets AA; a scan for any raw
  value in the component CSS.
- Pass line: zero failing pairs; zero raw colour, size or space
  values outside the token file.
- State: partly built
- Backed by: packages/site-runtime/src/tokens.ts,
  packages/site-runtime/src/colour-ramp.ts,
  packages/site-runtime/tests/tokens.test.ts,
  skills/web-developer/frameworks/design-system-and-tokens.md
- Gap: colour only; type, space, radius, motion tokens and the raw
  value scan are not built.

### W11. Browser QA and visual checks

- Mastery: every release is opened in a real browser at set sizes in
  both languages, with screenshots compared and faults listed.
- Proof task: take a built site, change one block, and have the check
  name the changed block and nothing else.
- Measured by: site-judge screenshots and diff; packages/site-look.
- Pass line: all pages captured at 390, 768 and 1440 px, English and
  Arabic; an unchanged page differs by under 0.1 percent of pixels.
- State: partly built
- Backed by: packages/site-look/src/shots.ts,
  packages/site-look/src/audit-run.ts,
  skills/web-developer/playbooks/pre-launch-qa.md,
  skills/web-developer/playbooks/automated-ux-checks.md
- Gap: site-look reads and shoots a live site; no local-build run, no
  image diff, no Arabic pass until site-judge lands.

### W12. Design rules and critique

- Mastery: states the rule broken and the fix, scores against a
  rubric, and two reviewers agree.
- Proof task: critique five sites (two at the 4el level, three
  below) blind, then compare to a second reviewer.
- Measured by: the website sheet; agreement between two reviewers.
- Pass line: the 4el sites score at or above the sheet pass mark; the
  weaker ones below it; reviewers within one point on every heading.
- State: partly built
- Backed by: skills/web-developer/checklists/design-review.md,
  skills/quality-reviewer/frameworks/the-bar-at-the-reviewers-desk.md,
  skills/quality-reviewer/templates/review-design-deliverable.md
- Gap: the sheet for websites (round 37, WS1) is not merged; no
  blind trial has been run.

### W13. Typography

- Mastery: pairs, sizes, weights, measure and leading chosen for the
  brand and the language, with fonts subset and loaded without shift.
- Proof task: set one article page in Latin and Arabic with a pair
  chosen from the brief and loaded with swap and size-adjust.
- Measured by: site-judge (layout shift, font bytes); the sheet's
  type heading.
- Pass line: CLS under 0.05 from fonts; fonts under 150 KB per
  language; line measure 45 to 75 characters at desktop.
- State: partly built
- Backed by: skills/web-developer/frameworks/media-and-fonts.md,
  skills/web-developer/frameworks/brand-and-art-direction.md,
  packages/brand-kit/src/fonts.ts
- Gap: knowledge only on pages; no subsetting or measure check.

### W14. Composition

- Mastery: hierarchy, contrast of scale, whitespace and alignment
  that guide the eye in order; one focal point per screen.
- Proof task: arrange one hero and two sections from the same content
  in three layouts, and rank them by the sheet.
- Measured by: the website sheet (craft, detail) and a squint test on
  a blurred screenshot.
- Pass line: sheet craft 4 of 5 or more; a blurred screenshot keeps
  one clear focal point.
- State: not built
- Backed by: skills/web-developer/frameworks/page-patterns-from-teardown.md
- Gap: no automated squint or focal check; sheet not merged.

### W15. Colour theory

- Mastery: a palette built in a perceptual space with roles, states
  and dark mode, checked for contrast and colour-blind safety.
- Proof task: from one brand colour build roles, states and dark mode,
  and simulate three kinds of colour blindness.
- Measured by: tokens test; a simulation check.
- Pass line: all text pairs 4.5:1, large text and controls 3:1; no
  state relies on colour alone in any simulation.
- State: partly built
- Backed by: packages/site-runtime/src/colour-ramp.ts,
  packages/site-runtime/src/tokens.ts,
  skills/web-developer/frameworks/colour-tokens-oklch.md
- Gap: ramps use HSL, not OKLCH; no colour-blind simulation.

### W16. Arabic

- Mastery: Arabic designed as a first language: mirrored layout,
  Arabic type with its own scale, numerals chosen, no broken joins.
- Proof task: the same site in English and Arabic from one source,
  with logical properties and bidi-safe numbers and links.
- Measured by: site-judge in both languages; a reader-panel pass;
  a test for physical left and right in CSS.
- Pass line: zero physical left or right in layout CSS; no clipped or
  overlapping text in Arabic at three widths; reader signs off.
- State: partly built
- Backed by: skills/web-developer/playbooks/bilingual-rtl-pages.md,
  skills/web-developer/frameworks/scene-fallbacks-and-rtl.md,
  skills/web-developer/uae.md
- Gap: no CSS scan, no Arabic screenshot run, no reader-panel trial.

### W17. Phone

- Mastery: designed for the thumb first: tap targets, safe areas,
  light effects, no hover-only meaning, the phone profile run.
- Proof task: take the site through the phone preset and the
  throttled phone profile with touch, checking every control and effect.
- Measured by: site-judge phone run; a tap-target test.
- Pass line: every target at least 44 px; no horizontal scroll at
  360 px; LCP under 2.5 s on the phone preset on slow 4G.
- State: partly built
- Backed by: packages/site-runtime/src/capabilities.ts,
  skills/web-developer/frameworks/responsive-layout.md
- Gap: tier choice is tested; no target-size or overflow check.

### W18. Design files and prototype (Figma's part)

- Mastery: tokens and components handed over as files a designer can
  open and edit, with a clickable prototype of the flow.
- Proof task: export the token set and ten components to a design
  file format, and a clickable prototype of the booking flow.
- Measured by: opening the files in a design tool; a round-trip test.
- Pass line: a designer opens the files with all tokens as variables and
  edits one colour; the site rebuilds with the change.
- State: not built
- Backed by: skills/web-developer/playbooks/design-to-dev-handoff.md
- Gap: no export, no prototype, no round trip. Open formats to study:
  W3C design tokens JSON, SVG, and an editable HTML prototype.

### W19. Hosting

- Mastery: staging, the live site, the domain, certificates, rollback
  and a backup, run without a developer.
- Proof task: stage a site, go live on a test domain, break it, roll
  it back.
- Measured by: packages/site-deploy tests; a live check of the URL.
- Pass line: staging, go-live and rollback each finish in under 10
  minutes in the test, with the previous version served after rollback.
- State: partly built
- Backed by: packages/site-deploy/src/staging.ts,
  packages/site-deploy/src/golive.ts,
  packages/site-deploy/src/backup.ts,
  packages/site-deploy/tests/golive.test.ts,
  skills/web-developer/frameworks/staging-and-rollback.md
- Gap: proven on fakes; no live host run.

### W20. Client editing

- Mastery: the client changes text, images and prices alone, safely,
  with a published and a draft state and a way back.
- Proof task: the client edits a heading, swaps an image and reverts,
  with no developer.
- Measured by: a browser test of the edit flow; the sheet's detail.
- Pass line: an edit goes live in under 1 minute; a revert restores
  the earlier page exactly; the layout cannot be broken by the editor.
- State: not built
- Backed by: skills/web-developer/playbooks/no-code-and-cms-builds.md
- Gap: knowledge on buying a CMS only; no editing layer of our own.

### W21. Shop

- Mastery: catalogue, cart and checkout for a website, with local
  payment, tax and delivery.
- Proof task: a five-product shop taking a test payment through
  Telr or Stripe and sending an order email.
- Measured by: a test order end to end; the sheet's detail.
- Pass line: 1 test order completes; totals, tax and delivery match
  hand calculation; the order email arrives.
- State: partly built
- Backed by: packages/pay-telr/package.json,
  packages/pay-stripe/package.json,
  skills/web-developer/frameworks/gulf-commerce.md,
  skills/web-developer/playbooks/shopify-store-setup.md
- Gap: payment adapters exist; no catalogue or cart on our sites.

### W22. Bookings

- Mastery: a booking widget with real availability, reminders and
  a calendar entry, in both languages.
- Proof task: book, move and cancel a slot on a clinic site, with a
  reminder sent.
- Measured by: a browser test of the three actions; a mail check.
- Pass line: 1 booking blocks its slot; a cancel frees it; a reminder
  arrives; the calendar entry has the right time zone.
- State: not built
- Backed by: skills/web-developer/playbooks/integrations-more.md
- Gap: no booking component and no availability store.

### W23. Forms

- Mastery: clear labels, inline errors, spam control, consent and a
  reliable route to the client's inbox or CRM and WhatsApp.
- Proof task: a contact form that reaches email, CRM and WhatsApp,
  with a bot caught and an error shown in Arabic.
- Measured by: a browser test; a delivery check in each channel.
- Pass line: a real entry reaches all three channels in 60 seconds;
  a scripted bot is blocked; every error is announced to a screen
  reader.
- State: partly built
- Backed by: skills/web-developer/frameworks/form-spam-controls.md,
  skills/web-developer/playbooks/forms-crm-whatsapp.md,
  packages/connect-whatsapp/package.json,
  packages/connect-email/package.json
- Gap: the connectors exist; no form component or end-to-end run.

### W24. A working site from a brief (Lovable's part)

- Mastery: from a plain brief to a finished multi-page site, with
  copy, images, forms and a live link, in one run.
- Proof task: three different briefs (clinic, cafe, law firm), each
  run once, side by side against the same brief given to Lovable.
- Measured by: the website sheet on both outputs, scored blind.
- Pass line: ours scores above the other on at least two of three
  briefs and meets the 4el pass mark on all three.
- State: not built
- Backed by: skills/web-developer/playbooks/brief-to-build.md,
  skills/web-developer/examples/clinic-landing-page-build.md
- Gap: no end-to-end run; the side-by-side trial has not been done.
