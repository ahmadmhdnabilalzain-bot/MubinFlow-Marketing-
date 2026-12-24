# Premium brand site checklist

Run for a brand or agency site that sells a premium service, from
concept to review. Each item passes or fails on evidence written
beside it. Why: premium brand sites
(`skills/web-developer/frameworks/premium-brand-sites.md`).
The [never list](anti-patterns.md) and [part 2](anti-patterns-2.md) are
read first and bind every item below; this file holds no never items.

## Concept
- [ ] The level is chosen by you, from the brief's signals, and the
      reason is logged. The owner was not asked to choose it.
- [ ] One idea in one sentence; it holds with the scene removed.
- [ ] Several candidate heroes built; a cold review picked one.
- [ ] Three to five reference sites named, with what is taken.

## Depth
- [ ] One of three, picked for the idea and recorded: live 3D (three.js
      or R3F), film, or 3D made in advance (LEDGER 5bb, 5ad). None, or
      a flat page, fails. The lines below are for a live scene.
- [ ] It has a job: it selects, explains or builds. Not a decoration.
- [ ] Model, textures and effects inside the scene budget
      (3D asset rules (`skills/web-developer/frameworks/3d-asset-rules.md`)).
- [ ] Loaded by dynamic import after the poster and first paint.
- [ ] The designed poster, loop and no-WebGL states each shown
      (fallbacks
      (`skills/web-developer/frameworks/scene-fallbacks-and-rtl.md`)).

## Scroll choreography
- [ ] Scroll drives camera, type and section changes on a written
      path (Theatre.js, Motion, CSS scroll-driven; never GSAP, T1).
- [ ] Native scroll only, never taken over; keyboard, find-in-page and
      anchors work.
- [ ] Reduced motion: no smoothing, no scrub, each section a still.
- [ ] No scroll jank on the throttled phone trace
      (scroll and frames
      (`skills/web-developer/frameworks/scroll-and-frame-budgets.md`)).

## The type system
- [ ] Display and text roles from two families at most, Arabic counted
      (G21) and chosen in the same pass; scale and weights as tokens.
- [ ] Type carries the first screen; words are real HTML text.
- [ ] Fonts subset, preloaded, no flash; both scripts match in size.

## Composition, section by section
- [ ] Each section has one job and its own composition: scale shift,
      pinned stage, full bleed, a close crop. Not a row of cards.
- [ ] No template boxes: L1, L3, L5 and L6 of the never list pass.
- [ ] Proof sits beside the promise; the action keeps one seat.
- [ ] One accent colour with one job; materials from the client.

## Arabic hero, designed in RTL (only where Arabic is chosen)
- [ ] The Arabic hero is composed right to left from the start: the
      scene, the type and the action move to suit, not mirrored.
- [ ] Arabic type chosen for the hero, never a fallback; no letter
      spacing; shaping checked (RTL
      (`skills/web-developer/playbooks/bilingual-rtl-pages.md`)).
- [ ] Scene text and numerals right; phone numbers stay readable.

## Video capture for review
- [ ] A screen capture of the scroll on phone and desktop, each
      chosen language, with motion on and with reduced motion
      (`web_capture` with `video`).
- [ ] The quality reviewer judges the capture in a fresh context.

## Performance gates
- [ ] LCP 2.5 s or less on a throttled phone (1 s unthrottled is the
  target for text and poster), INP 200 ms and CLS 0.1 or less.
- [ ] No whole-page weight ceiling: what arrives before the first words
  and picture is budgeted; the scene or film loads after, under its own
  written budget; both are measured.
- [ ] Canvas lazy; shell script within the page budget.
- [ ] Reduced motion, Save-Data and weak GPU get the poster.
- [ ] A failed gate has a measured fix; the scene is not dropped.
