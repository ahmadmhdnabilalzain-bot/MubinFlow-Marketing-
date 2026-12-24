# The checks a senior reviewer runs on a page

Use before handing over any page, screen or deck: a fixed order of
checks with pass lines, fast to run and each checkable.

Map: the order from "Order"; the type pass from "Type"; the layout pass
from "Layout"; the phone pass from "Phone"; the sign-off from "Sign-off".

Verified: 2026-12-13

## Order

1. First glance (5 seconds): what is it, for whom, what next.
2. Type pass. 3. Space pass. 4. Phone pass. 5. Interface pass.
6. Arabic and RTL pass (only where the client chose Arabic).
7. Accessibility pass. 8. Speed pass. 9. Experience pass.

Record each as pass or fail with the evidence (screenshot or value).

## Type

- Sizes all on the pack scale (12 to 72 px list) [S63][S56]; 4 to 6
  sizes on the page.
- Body at least 16 px on a phone [S65]; measure 60 to 75 characters,
  Arabic 40 to 70, never above 75 [S34]; leading 1.4 to 1.6, Arabic 1.6
  to 1.8 [S35].
- At most 2 families and 3 weights, 150 KB WOFF2; licences are recorded
  ([licences](../fonts/licences-in-practice.md)).
- Heading levels in order (one h1); no skipped levels.
- Figures tabular where aligned [S25].

## Layout

- Spacing values on the 4 px list; page margin 16 on phones [S55][S64].
- Content column no wider than 65ch for reading; container 1200 px.
- Alignment: one start edge per section; no centred body paragraphs.
- Nothing fixed below 320 px; reflow works at 320 [S7].
- Grouping: space inside groups at most two thirds of space between.

## Phone

- 320, 390, 768, 1024, 1440, 1920 px and a phone sideways (the release
  set); on 360, 390, 430 px: no horizontal scroll; target size at least 44 px
  [S5], never below 24 px [S4].
- Main action reachable in the lower two thirds; fixed bar clears the
  home indicator [S12].
- Inputs 16 px and above; the right keyboard type [S22][S65].
- Hero uses `svh`, not `vh` [S13].
- Text at 200 per cent zoom works; text spacing overrides work [S6].

## Interface

- One primary button per view; every control has its states.
- Focus visible on every control, 3:1 [S10][S17]; no fully hidden
  focus [S9].
- Contrast: text 4.5:1, large 3:1, controls 3:1 [S11][S8].
- Empty, loading and error states exist and are written [S40][S41][S42].
- Dark mode and reduced motion respected where promised [S18][S69].

## Arabic

Only where the client chose Arabic for the order (5bf).

- `lang` and `dir` set; flow-relative CSS; arrows flipped; logos not
  [S21][S59].
- Arabic leading, size match and zero tracking (pairing (
  `../type/arabic-latin-pairing.md`)); no clipped marks.
- One digit set; numbers and Latin runs in `bdi` or `dir=ltr` [S58].
- Machine Arabic check from automated review (
  `../../../docs/standards/automated-review.md`) passes.

## Sign-off

A page passes when every check above passes. A [judgment] line may be
kept with a written reason; speed, accessibility, font and owner rules
take none.
Report in this shape: page, widths tested, fails with evidence, fixes
made, open items. The checker `scripts/check-scale.mjs` covers the type
sizes, spacing values and target sizes in CSS; the rest is judged by
eye on screenshots. The automated checks stand in for people and are
models and scripts, not users. Say so in the report.

## Choosing

- Full nine-pass review or a short pass: the full order before a
  hand-over; passes 1 and 4 (first glance, phone), and 6 where Arabic
  was chosen, alone for a small change to a live page.
- Evidence: a value or a screenshot for each pass; "looks fine" is not
  a pass.
- Fix order: first glance and phone first (they decide most visitors),
  then Arabic and accessibility, then polish.
- Script or eye: the checker finds type sizes, spacing values and target
  sizes in CSS; hierarchy, tone and Arabic reading need eyes.
- Report depth: one page for a landing page; one line per fail with
  the file and the value for a build under review.

Traps: reviewing at 1440 px only; accepting a page because the script
passes; a fail without a fix named; claiming a user test from a model
panel.
