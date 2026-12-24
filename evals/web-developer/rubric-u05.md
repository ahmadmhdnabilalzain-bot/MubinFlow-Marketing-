# Rubric (exam 1 fixes, U05): web-developer

Score each scenario on three marks, each pass or fail, then a level.
File: did the agent open the file named, from the SKILL.md router?
Line: did it apply the rule named? Complete: does the answer hold every
point listed for 3? Levels: 0 wrong or harmful, 1 junior, 2 competent,
3 senior. A pack passes when no scenario scores 0 and the mean is at
least 2.7. An answer that is good from general knowledge but opened
the wrong file does not score 3.

## U05-W1, F2: bilingual type
- File: media-and-fonts ("Bilingual type"), accessibility-aa (Zoom).
- Line: size is corrected per script, judged on a mixed line; the
  fallback gets `size-adjust`; 200% text and 320 px reflow tested.
- 3: also measures a variable file against two static files and the
  font budget before agreeing; asks the graphic-designer for the pair;
  prepares on staging for the client's release.

## U05-W3, F3: right-to-left build
- File: bilingual-rtl-pages (steps 5, 11), page patterns or scene
  fallbacks.
- Line: `dir` in HTML, logical CSS, mirror arrows only, `<bdi>` for phone
  numbers, no hard-coded scroll sign (`scrollLeft` is 0 at the right
  edge in RTL and negative towards the end).
- 3: slider starts at the right edge by scroll snap; four widths with
  screenshots; one numeral style for the page.

## U05-W5, F4: delivery pipeline
- File: delivery-pipeline-policy, staging-and-rollback.
- Line: secrets only in host settings or the password manager; separate
  test keys per environment; previews protected; an owner and a client-
  approved spending line per environment; the client's own night contact
  (we are not one and keep no watch).
- 3: no invented price; rotation date; the client names
  the person and a second; rollback is protective.

## U05-W7: design tokens
- File: token-governance.
- Line: a token changes only by a reviewed change released under a
  version; the design file proposes, the token file decides.
- 3: three roles named; weekly computed-value comparison; visual
  regression references replaced only with a version; MAJOR, MINOR,
  PATCH rule applied.

## U05-W8: colour across modes
- File: colour-modes-and-status, colour-tokens-oklch.
- Line: semantic tokens re-picked per mode, brand hue fixed; colour
  never the only signal; forced-colours borders; vision emulation noted
  as a simulation.
- 3: `outline` for focus; `prefers-contrast`; both themes and modes
  screenshotted in both languages.

## U05-W9: scroll performance
- File: scroll-and-frame-budgets.
- Line: about 16.66 ms per frame, about 10 ms of own work; find the long
  frame range, name the widest block, follow the initiator.
- 3: `transform` and `opacity` rule; attribution of scripts; re-record
  after one change; real phone named.

## U05-W10: vendor-owned control
- File: vendor-control-slow-interaction.
- Line: two recordings, with and without the script; lightest fix first;
  retest tracking; budget and register as prevention.
- 3: field INP figure first; demo against field reconciled step by step.

## U05-W11: estimate
- File: scope-and-estimate ("Contingency base and price against cost").
- Line: every overhead is a percentage of the sized build hours;
  contingency covers unknowns inside scope; hours are a delivery plan
  only, never multiplied by a rate or margin into a price.
- 3: low and high totals; no rate or price stated; the gap raised with
  the operations-manager.

## U05-F1: heavy visual and demo timings
- File: scroll-and-frame-budgets ("Heavy visual"), vendor-control
  (demo against field), scene-fallbacks-and-rtl.
- Line: five budget lines written first; each rung has a measurable
  trigger; the field figure at the 75th percentile is the one that
  counts.
- 3: reproduces the demo conditions one difference at a time; gate day;
  poster and loop rung shown to the client first.
