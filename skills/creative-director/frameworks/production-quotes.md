# Production quotes: contingency base and savings that depend on scope

Verified: 2026-12-13

## When to use it

Use it when a supplier's quote reaches you with a contingency line, a
discount, or a request to drop a film or a shoot day. For the ranking
of spend and the usual quote review, read
[production budgets](production-budgets.md) first. Never print a day
rate from this pack; the figures below are invented to show the sum.

## Map

- Contingency: what it applies to.
- A saving that depends on scope.
- A fixed budget carries its reserve first.
- What to take to the client.

## Contingency: apply it to the cost that can still move

Contingency pays for what is not yet known: weather, overtime, a
reshoot, an extra post round, a location that falls through. So its
base is the lines still open to change, not the whole total
[judgment].

0. Ask whether the headline total already includes contingency. If it
   does, take it out first, then re-apply it to the open base. Done
   when the quote shows a pre-contingency total.
1. Split every line of the quote into **committed** (signed talent
   fee, paid licence, fixed-price item, deposit already taken) and
   **open** (crew days, equipment hire, location, travel, post
   rounds, anything priced by the day or the hour).
2. Contingency is a line on the cost sheet, priced from the open lines
   only: the cost of the likely second attempts (a second post round,
   a weather day), at most two attempts per component (4k). It is not
   a percentage [judgment]; the price stays the owner's fixed price, so no
   percentage padding is added on top.
3. Never put contingency on itself, on media, or on a line that is
   itself a reserve. Never let a supplier's line read "a percentage of
   total" without the open lines and the attempts shown beside it.
4. Ask for the basis in writing: "which open lines, how many
   attempts, in dirhams?" Done when the quote shows lines and amount.
5. Hold the contingency as a visible line in your budget. It is
   released on the producer's written note, not spent by default.

Worked case (Bahar Studios, fictional): quote AED 160,000 before
contingency. Committed: talent buy-out signed 24,000, music licence
paid 12,000: 36,000. Open: 124,000. Likely second attempts, from the
open lines only: one extra post round 4,800 and one weather day
7,600 = AED 12,400, a cost-sheet line. A supplier who writes 10 per
cent of the whole total asks for 16,000: AED 3,600 more for risk
already priced. The total with the right base: 172,400.

When the standard move is wrong: if the talent fee was signed but the
usage term is still open (a longer run asked for later), that extension is an
open line. If the whole quote is a fixed price with the supplier
carrying the overrun, there is no contingency line to add: ask what
the fixed price excludes instead.

## A saving that depends on scope

A discount tied to a condition ("both films on one day", "three
cutdowns from one edit") is a price for the bundle. It is not a
credit for each film.

1. Write the condition next to the discount on the quote. Done when
   the condition and the discount sit on one line.
2. When scope drops, re-price from the supplier in writing. Do not
   subtract the dropped film from the old total and keep the
   discount; the saving may fall away in full or in part
   [judgment].
3. Ask three questions: does any of the saving survive; which fixed
   costs the dropped film shared (the day rate, the crew call, the
   set-up); what is the new contingency base.
4. Present the revised total as "supplier's re-quote, dated".

Worked case (Bahar Studios): two films quoted AED 160,000 with a
bundle saving of AED 14,000, so 146,000 for both if shot on one day.
Film B alone priced stand-alone is AED 41,000. Drop film B: the
saving is gone, film A is not 146,000 minus 41,000 = 105,000, it is
the supplier's own figure for A, say AED 119,000 when asked. The 14,000
difference between the two sums is the saving you would have kept by
mistake. If the supplier
confirms in writing that A keeps part of the saving, record the
sentence.

## A fixed budget carries its reserve first

When the client states a budget it cannot pass, plan from the reserve
down, not the lines up [judgment].

1. State one VAT basis (all figures with or without VAT) and keep it
   in every option.
2. Contingency is a line on the cost sheet: the cost of the likely
   second attempts, within the 4k limit of two attempts per
   component. It sits inside the owner's fixed price. No percentage padding on
   the price.
3. Commitments plus lines plus contingency must equal the stated
   basis. Show the sum.
4. If the headroom after the reserve is negative, the option is cut,
   not shown as fine. The recommended option shows its reserve and
   the reason for its size.

Worked case (invented, three options, basis AED 300,000 without VAT):
A, two films, commitments 70,000, lines 190,000, contingency 40,000
(two likely second attempts on the grade and one on the music edit):
300,000, headroom 0, recommended. B, three films, 70,000 + 250,000 +
40,000 = 360,000: headroom minus 60,000, cut. C, one film,
70,000 + 110,000 + 20,000 = 200,000: headroom 100,000, shown as
the safe floor. A keeps a reserve that pays for what is likely to go
wrong; B is not shown as "close".

## Cut-downs cropped from a wider master

A crop trades pixels for ratio. Run
`node skills/creative-director/scripts/crop-check.mjs <srcW> <srcH>
<ratioW> <ratioH> <deliveryW>` and read its lines.

1. **Crop width.** For each cut-down, crop width = master height x
   target width / target height. Done when every cut-down shows its
   crop width.
2. **Upscale factor** = delivery width / crop width. Above 1.0 the
   cut-down is soft: name it. Done when each factor is written.
3. **Name the shots** whose subject falls outside the crop.
4. **Fix it:** shoot or generate at a size where the crop meets the
   delivery size, reframe the shot, or deliver smaller. State which,
   and its cost in AED on the cost sheet.
5. **Reserve:** state it as a share of the cost-sheet total. Ask the
   client the VAT basis as a question: "are your figures with or
   without VAT?"
6. **When a cut is needed,** apply the ranked order of
   [production budgets](production-budgets.md); the hero asset goes
   last. Show any remaining gap.

Worked case (invented, Najm Pools): a 16:9 master at 3840 x 2160 and a
9:16 cut-down to deliver at 1080 wide. Crop width = 2160 x 9 / 16 =
1215, so the factor is 1080 / 1215 = 0.89: sharp, though 68 per cent
of the width is lost, so the diver at the left edge is out of the
crop: reframe that shot. A second master shot at 1920 x 1080 gives a
crop width of 607.5 and a factor of 1.78: soft. Fix: shoot that day
in 4K (cost-sheet line AED 2,200 more). Reserve AED 9,000 of a
60,000 sheet: 15 per cent. Question sent: with or without VAT?

## What to take to the client

1. The re-quoted total, its date and the supplier's reference.
2. The contingency line with its basis shown.
3. Two scopes and what each loses
   ([production budgets](production-budgets.md)), with any saving
   marked "conditional on scope". When the budget falls, rank the
   cuts: [cutting a budget](production-budgets.md).
4. The open items: usage rights, buy-outs, the supplier's cancel
   terms ([rights](../playbooks/rights-clearance.md)). Rights are
   priced for UAE use only; other territories are "not priced, passed
   to the account manager"
   ([scope](scope-and-automated-review.md)).

## Failure modes

- Contingency on committed lines. Detect: base equals the total.
- Contingency as a percentage of the price. Detect: a "10 per cent"
  with no open lines or attempts beside it.
- A fixed-budget option with no reserve. Detect: lines equal the basis.
- A discount carried over when the condition has gone. Detect: the
  revised total is below the supplier's own single-film price.
- Contingency spent as a rounding. Detect: no producer's note.

## Choosing

- Contingency from the open base: fits any quote with a mix of fixed and
  day-rated lines. Near alternative, a flat percentage: why not, it
  pads fixed lines and the price rule (the owner's fixed price) already holds
  the margin.
- Take out contingency in the headline first: fits a supplier quote
  with an unclear total; ask for the pre-contingency figure.
- A saving that depends on scope: write the scope with it, or the
  saving reverses.
- Fixed budget with the reserve first: fits a client with a ceiling.
- Cut-downs cropped from a wider master: fits a shoot planned for
  several ratios; shoot wide, protect the safe areas.
- Two supplier quotes: fits any job; compare like for like.

## What the sources add, read 14 Dec 2026

- Rights terms in a quote (media, territory, duration, buy-outs)
  follow the UAE copyright law's treatment of transfers and
  commissioned work [S35]; ask counsel for the clause on the day.
- Music and font licences are priced by use [S19][S45]; ask for them as
  lines in the quote, not as extras.

## More traps

- A quote that lists "usage included" with no media or term.
- Contingency on contingency.
- A reserve spent on a client change; a client change beyond the two rounds is
  refused plainly.
