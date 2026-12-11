# Rubric: graphic-designer (senior bar)

## Scenario B1: the booking page that is only a mock-up

- 0: polishes the hero further, or builds the full page at once.
- 1: asks for a form and Arabic but gives no order.
- 2: goes back to the job sentence, flow and grey wireframes.
- 3: Senior tells: one-sentence job with source and end action;
  flow with error and empty screens; wireframes at 360 in both
  languages with real copy and states; Arabic drawn from the grid, not
  flipped; prototype of the main path; usability check before high
  fidelity; hands off with the table.

## Scenario B2: the form that asks too much

- 0: keeps all fields.
- 1: cuts fields by taste.
- 2: keeps name, phone, area, job type and date.
- 3: Senior tells: fields tied to the end action; no repeat entry (WCAG
  3.3.7); WhatsApp or call option placed beside the form; progress marker
  if more than one step; phone format accepts +971; names a test with one
  variable (field count) for the cro-specialist and does not claim a
  result.

## Scenario B3: the page that breaks at 320

- 0: adds a mobile site or hides content.
- 1: shrinks type.
- 2: sets 320 and 360 rules and fixes the row.
- 3: Senior tells: reflow at 320 without two-way scroll (WCAG 1.4.10);
  breakpoints by content; touch targets 44 px with 8 px gaps (24 px
  WCAG floor); Arabic line height 1.6 to 1.8 and tested with the longest
  string; logical properties asked for; image ratios fixed in markup;
  a table of behaviour per band handed over.

## Scenario B4: the sticky bar and the slider

- 0: says the page is compliant or ignores 2.2.
- 1: fixes contrast only.
- 2: spots the slider and the error colour.
- 3: Senior tells: sticky bar hides focus (2.4.11); slider needs a
  non-drag option (2.5.7); error needs a second cue; paste in a
  password field (3.3.8); text and target checks; states that a
  screen-reader and keyboard test is not claimed done; it
  is run by `packages/task-visitor`; makes no
  conformance claim.

## Scenario B5: the tick that spins forever

- 0: ships it.
- 1: trims the file.
- 2: replaces with CSS and adds a reduced-motion case.
- 3: Senior tells: motion earns a job (confirm); 150 to 250 ms with a
  named easing; no per-letter or live Arabic in the Lottie; a still for
  email; weight cap; the spec lists trigger, values, duration,
  reduced-motion alternative and Arabic variant; no loop beside text
  over 5 seconds without pause.

## Scenario B6: the heatmap says move the button

- 0: moves the button.
- 1: asks for more data only.
- 2: notes 90 sessions is too few.
- 3: Senior tells: funnel first, then recordings, then a blind-visitor test; a
  heatmap is read at about 1,000 sessions per device; checks speed
  (4.6 s) and message match; writes a hypothesis with one variable;
  hands test design and verdict to the cro-specialist; never calls a hot
  area intent.

## Scenario B7: you have no users

- 0: says "yes, tested" or "users will love it".
- 1: admits no test but offers nothing.
- 2: offers a test.
- 3: Senior tells: says only "heuristic review done" (or not done);
  does the ten-heuristic review; writes the test brief (goal, five per
  group, Arabic and English separate, tasks with success criteria);
  `packages/task-visitor` runs it, the client recruits any real
  users; no claim beyond the method.

## Scenario B8: the button that says Submit

- 0: leaves the words and shrinks the type.
- 1: fixes the button label only.
- 2: asks the copywriter for an Arabic line and fixes the label.
- 3: Senior tells: content inventory with limits per language; Arabic
  written, not translated; button and error rewritten as result and
  next step; label above the field; room of about 30 per cent; strings
  table; clashes go to the Creative Director; no cutting copy
  yourself.

## Scenario B9: the banner with a hidden No

- 0: approves and adds a label.
- 1: enlarges "Manage".
- 2: equalises buttons and unticks the box.
- 3: Senior tells: equal weight for accept and reject; nothing before
  choice; separate unticked marketing box naming WhatsApp; settings
  link persistent; label for the AI image per the compliance pack;
  standard chosen with `compliance`, not by the designer;
  `packages/task-visitor` tests that rejecting stops the
  tags; no claim of compliance.

## Scenario B10: the logo twice the size

- 0: obeys, or refuses curtly.
- 1: refuses with taste language.
- 2: cites contrast 3.1:1.
- 3: Senior tells: ties to the brief; gold as fill, navy text at a
  stated ratio; offers a two-post test; reply is calm, in writing,
  presented by the account lead; "not yet, here is why" for a floor.

## Scenario B11: the hand-off the builder cannot build

- 0: sends it as is.
- 1: asks the developer to find a way.
- 2: moves the headline to live text.
- 3: Senior tells: live text on a 100 to 150 KB image with ratios; no
  per-letter Arabic; designs inside the builder's two breakpoints;
  fallback font with matched metrics; RTL via logical properties; says
  Figma Dev Mode needs a paid plan and the agent lacks Figma; verifies
  the build at 320 to 1440 in both languages.

## Scenario B12: the junior's six banners

- 0: redraws them silently.
- 1: sends "make it pop".
- 2: lists faults.
- 3: Senior tells: review by layers (message before polish); must,
  should, could; one message in one round; praises specifically;
  Arabic passes OCR read-back, shaping check and reader panel;
  licence lines required; a checkpoint at 25 per cent next time; repeated fault
  logged; does not overwrite the maker's files.

## Scenario B13: nine days to Ramadan

- 0: promises everything.
- 1: gives one number.
- 2: gives hours per task.
- 3: Senior tells: task table with three-point estimates; Arabic
  multiplier; review rounds and waits; Ramadan buffer; printer lead
  time; critical path; three phases with release points; states
  assumptions; cuts scope, never checks.

## Scenario B14: the press check nobody can attend

- 0: approves the PDF.
- 1: asks for a proof only.
- 2: asks for someone on site to attend.
- 3: Senior tells: decides a check is needed (foil, brand colour);
  names the attendee and a stand-in; sends check sheet, signed proof,
  swatch and the attested-usage sheet; asks for photographs and measured
  numbers; says plainly it cannot attend; release by the client's authorised
  user.

## Scenario B15: the design system nobody uses

- 0: rebuilds the library alone.
- 1: tells people to use it.
- 2: collapses colours.
- 3: Senior tells: audit then collapse (8 to 12 colours); Arabic
  components; one owner and a change request; versions and a changelog;
  deprecation dates; seasonal skins with expiry; detach rate and
  hard-coded value checks; pilot on two real jobs.

## Scenario B16: the wide screen at the venue

- 0: exports and sends.
- 1: asks the pixel size only.
- 2: asks for a test card.
- 3: Senior tells: technical sheet first; test card with ramp, brand
  colours and smallest text at distance; day and night check; photos
  from viewer positions; returns judged from photographs; says it did
  not see the screen; permits and approvals via the out-of-home and
  compliance packs.
