# Playbook: judge a film of a page

Verified: 2026-12-16

## Trigger

A website build round comes with films of the page (a scroll, a menu, a
form, the Arabic edition). No Claude call receives frames cut from a
film (`LEDGER.md` 4ox): a film is read by the Gemini note, and Claude
judges the note, the measures and stills of the page. The Arabic
edition's films never go to Gemini (`LEDGER.md` 4mn): Claude Opus (the
`arabic-second` seat) judges stills of the page and the page text.
Read [review a website](review-a-website.md)
and the [website sheet](../checklists/website-sheet.md) first: they set
the gates and the lines. This file says what a film can settle, how to
shoot it, and how to keep a model's reading honest. The flow is in
[website order](../../industry-playbooks/website-order.md).

## What a film settles and what it does not

- Settles: first-screen read, hierarchy, overlap and clipped text,
  motion (easing, jumps, a hero that pops in), scroll continuity,
  sticky bars covering content, and whether any sound plays. Arabic
  direction and alignment are read on stills (Claude Opus, not Gemini).
- Does not settle: speed, shift and responsiveness numbers, contrast
  ratios, keyboard order, headers, SEO. Those come from the meters
  ([web QA](../library/measured-qc/web-qa.md)). Responsiveness is
  measured from real interactions [S40906]; a model must not score it
  from a film.

## Steps

1. Write the film script before shooting, the same for every round:
   load and wait three seconds; scroll in even steps with a pause at
   each section; open the menu; tab to the first button and the form;
   resize nothing. Films at least: phone (390 by 844) and laptop
   (1440 by 900) in each language the client asked [judgment]; from Arabic
   ones only stills of the page reach Claude Opus. One more with the
   browser asking for reduced motion: the page must keep its meaning
   and stop non-essential motion [S40907].
2. Shoot at a size the judge can read. `site_check` with `film` makes a
   slow scroll film top to bottom; other films are supplied by the
   builder. A recording
   made by Playwright defaults to the viewport scaled to fit 800 by 800
   and is saved only when the context is closed [S40903]; set the
   size to the viewport so a phone's small type and Arabic dots survive.
3. Prepare the model's input. It samples one frame a second by default
   and puts frames and audio in one pass [S40902]: a flash, a jump or a
   half-second pop can fall between frames. For motion clips ask for a
   higher rate on the clip only (the clip start and end are settable);
   for a static scan one frame a second is enough. About 100 tokens a
   second of film at the default resolution is the cost to quote [S40902].
4. Ask in two passes. First blind: "what is this page, for whom, what
   do I do next", from the film alone. Then with the brief and the
   `website-concept`: the lines of the sheet it can judge (concept,
   craft, motion, type, detail, Arabic, mobile), each with a time in
   `MM:SS` and the words it read off the screen [S40902]. A finding
   with no time and no quoted words is dropped.
5. Check before you cite. A model's reading is a claim. Check each
   timestamp it gives against the measures and a still of the page in
   that state (the viewer refuses a film, 4ox); a finding neither shows
   is struck, and the strike is counted in the judge's record. Never
   write that you watched or heard: write "model read, checked" (or
   "not checked").
6. Calibrate once per site before the first score counts: run the judge
   on a film you know is clean and one with a seeded fault (Arabic
   joins cut, a clipped headline, a layout jump), per
   [judge calibration](../frameworks/judge-calibration.md). A model
   judge can favour the first film shown, the longer answer and its own
   family's writing [S40904]: when comparing two films, run both orders
   and keep only what holds in both.
7. Map to the sheet. Film findings feed lines 2 to 6, 9 and 10; lines 7
   and 8 come from the meters. A looping or autoplaying motion that
   lasts over five seconds needs a way to pause, stop or hide it
   [S40905]: write that row from the film and the page together.
8. Record the call: model, tokens, cost, films, clips, findings kept,
   findings struck. The step record needs them (`org/`). The verdict is
   `return` with, per failed line, the timestamp and the one change, or
   `hold` where a meter could not run. Films alone never give `pass`:
   lines 7 and 8 come from meters, and a hero-only film cannot clear a
   page.

## A hero with a scroll-driven scene

- Script: add a dwell of two seconds on the idle hero, then even scroll
  steps with a one-second pause through the scene, then one step back.
  Give `site_check` the Arabic edition's own address. Add a
  reduced-motion film in Arabic on a phone when the budget allows.
- Page-specific questions go beside the standing ones: counts (how many
  panels, any hidden), what moves and what must stay still, where a trail
  ends, whether anything covers the subject, whether the subject is
  cropped cleanly on the phone.
- Motion clips go back at a higher rate for the load (first three
  seconds) and for the scene's moving part; a fixed pair of rates is the
  reviewer's call [judgment], and each costs tokens in proportion.
- Counts, colour share and a region that must stay flat are measured on
  page stills with the pixel meters, not read from the model.
- Also take stills with WebGL off and with script off: the fallback.
- A film made on a machine with no graphics card cannot judge motion:
  write `held for machine check`
  ([scroll films](../library/film-review/side-by-side-films.md) holds the gate).
- Whether the Arabic page mirrors the order of its subjects is the
  designer's stated rule; with none stated, the row is `not checked`.
- Sideways scroll and clipped text by width come from the all-width render,
  not from a film.
- With one judge family (`LEDGER.md` 4kc), scores stay `provisional`
  after a one-film calibration; say so in the record.

## Choosing

- One film per language and device, short, over one long film: a long
  film hides a fault in sampling and costs more tokens.
- Arabic page words go to the machine Arabic check and the panel; a
  model's Arabic reading is an extra, never the pass.
- A page the film shows loading for ten seconds is a speed finding, but
  the number comes from a lab run.

## Accept rows

- Both devices in each asked language, plus the reduced-motion film.
- Every kept finding has a time, quoted words and a check behind it.
- No number in the verdict came from the model's reading.
- The judge's calibration is on record and in date.

## Failure modes

- Scoring responsiveness from a film.
- One film, laptop, English only.
- A finding repeated from the model with no still or measure behind it.
- Comparing two films once, in one order.
- Reading the model's Arabic as the Arabic check.
