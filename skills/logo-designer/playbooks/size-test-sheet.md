# Playbook: size test sheet

## Trigger

Before any route is shown, and again on the signed mark before the
files are built.

## Inputs

Route shapes (primary and small form), the usage list, the brand kit
legibility check (`packages/brand-kit`, `legible.ts`).

## Steps

1. Render each route at the seven test sizes in the table below, from
   the brand kit, not by hand. Done when seven images exist per route.
2. Judge each against its pass line. Done when each row says pass or
   fail with the measured value.
3. Run the brand kit checks: strokes and counters against one pixel
   at the smallest stated size, clear space, Arabic joined and right
   to left, palette, contrast. Done when the report is attached.
4. Fix a failing row once: thicken, open the counter, drop detail,
   or draw the small form. Re-run all seven. Done when all pass.
5. Record the sheet with the review template. Done when it is saved
   beside the route.

| Test | Pass line |
|---|---|
| 16 px favicon, mark alone | shape still reads |
| 24 px app list, mark alone | no filled counters |
| 80 px wide, full lockup | name readable |
| 20 mm wide print | no stroke under 0.25 pt [judgment] |
| One colour and reversed | holds without gradient |
| 1 m sign seen from 10 m | reads in three seconds [judgment] |
| Greyscale | parts still separate |

## Decision points

- A route fails only at 16 px: draw the small form and keep the full
  mark for larger uses.
- The Arabic fails at 80 px but not larger: raise the Arabic stroke
  or set the lockup stacked.
- A route fails two rows after one fix: rebuild it as a new idea,
  not as another tweak.

## Quality gate

All seven rows pass on both routes, with values; the brand kit report
is clean.

## Output

Test sheet per route (template `review-logo-test-sheet`).

## Failure modes

- Judging by eye on a large screen: always view at true size.
- A gradient hides a failed one-colour test: test the flat twin.
- Passing the pixel check but failing the blink test: the sign row
  catches it.

## Effort

Two hours a route.
