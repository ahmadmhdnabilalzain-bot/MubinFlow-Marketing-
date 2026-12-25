# CRO-aware layout and data-driven iteration

Verified: 2026-12-10

## When to use

Use when a page, ad landing, form, email or banner exists to get one
action, and the layout is a lever on that action. We run no split test on a
website. The PPC Specialist may compare two ads, each leading to its own page:
that is an ad test, sold under paid ads. The `measurement` pack holds the
statistics. This file is the designer's half: layouts that give a test
something to test, and how to read the evidence before redrawing. Ads and
variations: `variations.md`.

## Principles of the layout

1. One page, one job, one primary action. A second action is
   secondary in weight and place (`hierarchy.md`).
2. Answer the visitor's four questions in the first two screens at 360:
   what is it, is it for me, why trust it, what do I do [judgment].
   People spend most of their attention above and just below the fold,
   and the share falls further down the page [S104]; put the action and
   its proof there, not the story.
3. Message match: the headline repeats the promise of the ad or search
   that sent the person. A mismatch is the first fix when a campaign
   lands and does not convert.
4. The button says the result, in the visitor's words ("Book my
   consultation", not "Submit"); the contrast is 4.5:1 for its label
   and 3:1 against its surround [S1]; it has 44 px height at 360.
5. Friction budget: each field, click, wait and doubt costs. Ask for
   the minimum; show price or range where the client allows; add a
   phone and WhatsApp route (UAE visitors often prefer it).
6. Proof near the action: a rating with its count, a licence line, a
   named guarantee, a real photograph. Only proof the client holds and
   `compliance` cleared; never invent a number, a face or a review.
7. Speed is part of layout: a hero of 1.9 MB on mobile is a conversion
   defect. Largest content under 2.5 s and layout shift 0.1 or less are
   the targets [S100]; the build is the developer's, the image weight
   and fixed ratios are yours (`responsive-layout.md`).

## Reading evidence before redrawing

Order: numbers first, then recordings, then people.
1. Funnel numbers (analytics): where do visitors leave? Done when the
   step with the biggest drop is named, per device and per language.
2. Heatmaps and scroll maps (a tool such as Microsoft Clarity or
   Hotjar, set up by the web-developer pack): read clicks
   on non-links (a part that looks tappable but is not), the scroll
   depth where the action sits, and dead zones. Need roughly 1,000
   sessions on the page and device before a map is read as a pattern
   [judgment]; fewer is an anecdote.
3. Session recordings: watch 10 to 20 of the drop-off step; look for
   rage taps, zoom, back and forth [judgment].
4. Form analytics: per-field time, error and abandon.
5. A blind-visitor test (`usability-check.md`) to learn why.
6. State the hypothesis: "Because [evidence], changing [one thing]
   will raise [metric] for [segment]." Done when the sentence has a
   number from step 1.
Never redraw from a heatmap alone: a hot area is attention, not
intent; a cold area can be a good page that already worked.

## One variable per test

- Change one thing: headline, image, button words, form length, order
  of blocks, proof position. If two change, you learn nothing.
- Segments: do not mix Arabic and English visitors in one result; the
  winner in one language is not the winner in the other.
- Sample, duration and the call belong to the ppc-specialist and the
  `measurement` pack; the designer supplies variants that differ in one field
  and the record of what differs.
- A variant needs a name, a screenshot, the hypothesis and the rule for
  stopping; send these in the design-deliverable.

## Common layout fixes by symptom [judgment]

- High bounce, low scroll: first screen fails message match or is slow.
- Scroll deep, no action: the action is not visible when ready; add a
  sticky action bar at 360 (check it does not cover focus,
  `wcag-22-design.md`).
- Form starts, no finish: too many fields, an error with no help, or a
  required field the person does not have.
- Taps on a non-link: make it a link or stop it looking tappable.
- Good desktop, poor phone: the first screen at 360 is not designed.

## Tools and how the agent gets the same result

- Analytics, heatmaps, recordings and the A/B tool: the agent has no
  direct connector; the web-developer pack sets them up, and
  exports are given to the agent (a screenshot, a CSV).
- `site_look` gives one measured view of the client's page, mobile and
  desktop (weights, load, console errors); it is not user behaviour.
- Not available: a live test run by the agent; the client releases it
  (release level, LEDGER 4a).

## Worked example (Sahaab Skin Clinic booking page)

Evidence from the client's analytics: 71 per cent leave on the booking
step on mobile; recordings show taps on the doctor photo (not a link);
the form has seven fields. Hypothesis: "Because the form is long on a
phone and the photo suggests more detail, cutting to name, phone and
treatment will raise booked consultations." Variant A (control): seven
fields. Variant B: three fields plus WhatsApp. Only the form length
differs. Medical claims and photographs stay as signed by Dr Reem and
`compliance`.

## Failure modes

- Redesigning the page and calling it a test.
- Reading a heatmap with 80 sessions.
- Testing a colour while the page takes 5 seconds.
- Dark patterns: a pre-ticked consent, a fake timer, a hidden decline
  (`consent-and-disclosure-design.md`). Refuse them even if they
  convert.
- Copying a rival's page because it looks busy.

## If results are bad, check first

Is the traffic the right traffic? A message mismatch or a wrong
audience is not a layout problem. Then check speed, then the first
screen at 360 in the language of the visitor.

## Choosing

- A single-action landing page: one primary action, secondary actions
  lighter. Not a menu of equal buttons.
- A campaign that lands and does not convert: check message match
  first. Not a colour change.
- Evidence from heatmaps or recordings: use it to choose what to test
  (see the CRO pack). Not as a verdict on a single session.
- A long page for a considered purchase: proof near the action, not
  only at the foot. Near alternative: a short page and a call; it costs
  detail the buyer may want.
- A small audience: ship the best layout; a test will not finish.

## Traps

- A layout test where two variables moved together (button and
  headline); see variations.
- A sticky bar that covers a focused field (see WCAG 2.2 design).
- A form that asks more than the first step needs; each field costs.
