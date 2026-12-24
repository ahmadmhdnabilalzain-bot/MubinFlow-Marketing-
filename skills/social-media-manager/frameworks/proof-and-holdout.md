# Proof: baseline, holdout, geo split, codes and brand lift

Verified: 2026-12-11

## When to use

Use when a client or a jury will ask "what did the work cause?" and
not "what happened while it ran?". Write the plan before the work
starts: a holdout drawn after the fact is a story, not a test.

## The ladder of proof

1. Coincidence: the number rose while the campaign ran. Say so in
   those words.
2. Baseline: the number against the same weeks last year and the four
   weeks before. Needed for every claim.
3. Source: a code, a QR, a link or a first message that names the
   channel. Shows where results came from, not what would have
   happened anyway.
4. Control: a group that did not see the work (audience holdout or an
   unexposed place). Shows cause within the test's error.

State the rung reached for each result. A report never claims a
higher rung than it has.

## Baseline

- Take the same calendar weeks of last year (for Ramadan, the same
  weeks of the Islamic month, not the date) and the four weeks before.
- Take the median of weekly counts, not the mean; one big week skews.
- Write the baseline and its source into the plan before launch.

## Audience holdout

A platform's own lift or conversion-lift tool splits eligible people
at random, shows the ads to one group and withholds them from the
other, then compares results. Method is general practice; the pages
for it could not be read here [unverified] [S188]. Ask the PPC
Specialist whether the account's spend can run one. Small budgets
often cannot: the test needs enough conversions in each group.

## Geo split

Use when the work is local and the result is sales or visits.

1. Pick a test area and a control area whose weekly numbers moved
   together over the last 12 weeks. Same sector mix, similar size.
2. Run the work only in the test area for the period; keep every other
   input equal (price, stock, other media).
3. Compare the change in each area, then compare the changes:

   lift = (test after / test before) / (control after / control before) - 1

   Worked: the test area went from 200 to 260 jobs a week (x1.30); the
   control from 180 to 198 (x1.10). Lift = 1.30 / 1.10 - 1 = 18 per
   cent. Extra jobs in the test area: 260 - 200 x 1.10 = 40 a week.
4. Cost per extra job = spend in the test area / extra jobs over the
   period. Spend AED 9,000 over six weeks gives 240 extra jobs, AED 37.50
   each. Compare with the job's margin.
5. Limits: people cross emirate lines to work and shop; mobile ads
   follow people. Say "unexposed to local paid media", not "unexposed".
   Run at least four weeks [judgment]; a test of two weeks is noise.

## Codes: source, QR, store visits

- One code or link per channel and per creator: a promo word, a
  short link with its own tracking, a first WhatsApp message that is
  pre-written ("Hi, code S12") and is counted by the code.
- A QR per placement (poster, screen, bag, table). Each QR opens a
  link carrying its own tag; the store counts scans and visits that
  quote the tag. A printed QR on a screen is read at the distance the
  platform and the room allow; test it on a phone from 3 metres.
- Store visits: use the client's door counter or a "show this on your
  phone" step at the till. A platform's store-visit estimate is
  modelled, not counted; mark it so and never present it as a count.
- Reach is not a result. Reach, views and likes sit in a separate
  block marked "attention", away from visits and sales.

## Brand lift by survey

Ask two to four questions of an exposed group and an unexposed group
(recall, consideration, intent). Platform brand-lift tools do this
inside their rules. Use only the platform's own tool or a poll the
client runs itself; we survey no one. A small poll is a sketch, so
say so.

Sample size for a lift of d points on a base rate p (95 per cent
confidence, 80 per cent power) per group:

n = 2 x 7.84 x p(1 - p) / d squared, with p as a fraction.

Worked: base 20 per cent, hoped lift 5 points (0.05), p taken at the
middle 0.225: n = 15.68 x 0.1744 / 0.0025 = 1,094, so about 1,100 per
group. A hoped lift of 10 points (p 0.25) needs about 300 per
group. If the sample is below this, report the direction, not a lift.

## Honest wording

- Rung 3: "Of 612 sign-ups, 214 (35 per cent) came through creator
  codes."
- Rung 4: "In the test area jobs rose 18 per cent against the control
  (about 40 a week); the control moved with the test area for 12 weeks
  beforehand."
- Rung 1: "Sales rose 22 per cent in the launch weeks; we cannot say how
  much the campaign caused."

## The case note

An entry-ready note states what was real: the data, the dates, the
spend, what was staged or generated, what the control was
([award craft](award-craft.md)).

## Failure modes

- A holdout chosen after seeing the result.
- Comparing a launch week with a quiet week.
- Counting a platform's modelled visits as door counts.
- A control that moved differently before the test began.
