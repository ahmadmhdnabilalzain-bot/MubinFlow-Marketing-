# Production scope: what drives effort, and what a dropped film changes

Verified: 2026-12-20

## When to use it

Use it when a request grows, shrinks or bundles: a contingency for
the unknown, a request to drop a film or a shoot day, or a cut-down
cropped from a master. Pricing is parked (4qq, 4qy): this file quotes
no price, fee, rate or figure in dirhams. For the order of what to
cut, read [production budgets](production-budgets.md) first.

## Map

- Reserve: which parts of the plan can still move.
- A bundle that depends on scope.
- A fixed scope carries its reserve first.
- Cut-downs cropped from a wider master.
- What to take to the client.

## Reserve: keep it for the part that can still move

A reserve pays for what is not yet known: weather, an extra post
round, a reshoot, a location that falls through. So it belongs to the
parts of the plan still open to change, not to all of it
[judgment].

1. Split the plan into **committed** (signed talent, a licence
   already granted, a fixed item) and **open** (crew days, locations,
   travel, post rounds, anything that depends on a day or an hour).
2. The reserve is the likely second attempts on open parts only, at
   most two attempts per component (4k). It is a list of attempts, not
   a percentage [judgment].
3. Never reserve against a reserve, against media, or against a
   committed part.
4. Hold the reserve as a visible line in the plan. It is released on
   the producer's written note, not spent by default.

When the standard move is wrong: if the talent is signed but the
usage term is still open, that extension is an open part.

## A bundle that depends on scope

A condition tied to a bundle ("both films on one day", "three
cutdowns from one edit") is a condition on the bundle, not a credit
for each film.

1. Write the condition next to the bundle. Done when the condition
   and the bundle sit on one line.
2. When scope drops, re-plan from the supplier in writing. Do not
   remove the dropped film and keep the bundle's advantage; it may
   fall away in full or in part [judgment].
3. Ask three questions: does any advantage survive; which shared
   parts did the dropped film carry (the shoot day, the crew call, the
   set-up); what is the new reserve.

## A fixed scope carries its reserve first

When the client states a limit it cannot pass, plan from the reserve
down, not the parts up [judgment].

1. Commitments plus parts plus reserve must fit the stated scope. Show
   the sum in parts, not money.
2. If nothing is left after the reserve, the option is cut, not shown
   as fine. The recommended option shows its reserve and the reason for
   its size.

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
   and what it adds to the effort. No price is quoted (4qq).
5. **When a cut is needed,** apply the ranked order of
   [production budgets](production-budgets.md); the hero asset goes
   last. Show what is left out.

Worked case (invented, Najm Pools): a 16:9 master at 3840 x 2160 and a
9:16 cut-down to deliver at 1080 wide. Crop width = 2160 x 9 / 16 =
1215, so the factor is 1080 / 1215 = 0.89: sharp, though 68 per cent
of the width is lost, so the diver at the left edge is out of the
crop: reframe that shot. A second master shot at 1920 x 1080 gives a
crop width of 607.5 and a factor of 1.78: soft. Fix: shoot that day
in 4K (one more shoot setting to plan).

## What to take to the client

1. The re-planned scope and its date.
2. The reserve with its attempts shown.
3. Two scopes and what each loses
   ([production budgets](production-budgets.md)), with any advantage
   marked "conditional on scope".
4. The open items: usage rights, buy-outs, the supplier's cancel
   terms ([rights](../playbooks/rights-clearance.md)). Rights are
   for UAE use only; other territories are not offered
   ([scope](scope-and-automated-review.md)).

## Failure modes

- A reserve on committed parts. Detect: the reserve covers everything.
- A reserve as a flat share. Detect: no open parts or attempts beside it.
- A fixed scope with no reserve. Detect: parts fill the whole scope.
- An advantage carried over when the condition has gone.
- A reserve spent as a rounding. Detect: no producer's note.

## Choosing

- Reserve from the open parts: fits any plan with fixed and open
  parts. Near alternative, a flat share: why not, it pads fixed parts.
- A bundle that depends on scope: write the scope with it, or the
  advantage reverses.
- Fixed scope with the reserve first: fits a client with a ceiling.
- Cut-downs cropped from a wider master: fits a shoot planned for
  several ratios; shoot wide, protect the safe areas.
- Two supplier plans: fits any job; compare like for like.

## What the sources add, read 14 Dec 2026

- Rights terms (media, territory, duration, buy-outs) follow the UAE
  copyright law's treatment of transfers and commissioned work [S35];
  ask counsel for the clause on the day.
- Music and font licences depend on use [S19][S45]; ask for them as
  lines, not as extras.

## More traps

- "Usage included" with no media or term.
- A reserve on a reserve.
- A reserve spent on a client change; a client change beyond the
  rounds of the order is refused plainly (4qr, 4ry).
