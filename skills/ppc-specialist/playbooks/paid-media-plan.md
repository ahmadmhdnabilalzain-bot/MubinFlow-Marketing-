# Playbook: write the paid media plan

## Trigger

A signed-off `budget-allocation` and `marketing-strategy` arrive, or a
quarter ends and a new plan is due.

## Inputs

`budget-allocation` (signed off; the plan turns it into campaigns),
`marketing-strategy`, `measurement-plan`, `access-checklist`,
`keyword-map`, `research-dossier`, `competitor-watch` (this month's),
`optimisation-plan` (when one exists), client brief baseline, last
report if any.

## Steps

1. Restate the goal as a number and a date, and the stage the client
   pays for (booked consultation, qualified lead, purchase). Done when
   one sentence holds goal, number, date and stage.
2. Compute break-even on contribution
   ([break-even](../frameworks/break-even.md)).
   Done when target CPA or ROAS sits at or below break-even.
3. Back-solve the budget the goal needs: leads required divided by
   conversion rates, times forecast CPA. Done when you can say whether
   the approved budget is enough. If not, escalate now.
4. Choose platforms by where the buyer is and where intent exists:
   search for demand that exists, social for demand to create.
   Done when each platform has a role and each omitted platform a
   reason. For B2B small budgets use [LinkedIn](linkedin.md) only
   above its cost floor (see decision points).
5. Draft structure ([structure](../frameworks/structure.md)); check
   each campaign against its data minimum. Done when every campaign
   meets the volume test.
6. Set audiences, exclusions and retargeting windows
   ([audiences](../frameworks/audiences.md)).
7. Shape the budget: monthly, weekly, daily; test reserve 10 to 15%
   [judgment]; seasonal shape ([UAE angle](../uae.md)). Done when daily
   caps sum under the monthly cap.
8. Forecast low, base, high from account data, or from your stated
   assumptions if none exist. Done when each number has a basis.
9. Write tracking and attribution needs; list blockers with owners.
10. Write guardrails ([guardrails](../frameworks/guardrails.md)) and
    the test queue.
11. Fill the [template](../templates/paid-media-plan.md); run the
    [sign-off checklist](../checklists/sign-off.md); send for sign-off.

## New brand on several platforms

When a brand with no history is told to launch on Google, Meta and
TikTok together, check each channel's minimum before dividing:
results the platform needs to learn x expected cost per result. The
figures are in [bidding](../frameworks/bidding.md) (Google 30
conversions, Meta about 50, TikTok about 25 in 7 days). A channel
whose minimum is above its share runs as a labelled test with an end
date, or waits for month two. Search takes first money up to existing
demand; creation channels share the rest after a test line of 10 to
15%. Each channel is a cell with its own event and budget, read after
the longer of 14 days and one conversion cycle, keep or cut on cost
per qualified result against break-even, and no money moves between
cells mid-test. The performance lead signs the split and the test
design.

## Read on the vendor page, 2026-12-14

- Learning minimums come from [bidding](../frameworks/bidding.md),
  read there from Google, Meta and TikTok pages [S16][S75]; do not
  restate them from memory. Google Quality Score is a diagnostic, not
  a plan target [S18811].
- New Search campaigns include Search partners by default; the plan
  states partners on or off per campaign with its reason [S18805]. The
  plan lists auto-apply recommendations as off
  ([guardrails](../frameworks/guardrails.md), rule 8) [S18804]. See
  [tools](../tools.md) for the Google settings read.
- Display Expansion on Search moves to channel prioritization in
  February 2027 (tiers from October 2026): a plan that runs past that
  date names the Display share it accepts [S18807].
- LinkedIn minimum daily budget is read in
  [LinkedIn](linkedin.md); the cost-floor ratio in the next section is
  [judgment].

## Decision points

- Monthly media under AED 8,000: one platform plus brand search only
  [judgment].
- LinkedIn only when the target cost per qualified lead is at least 3
  times the expected cost per lead (cost per click x clicks per lead),
  and the budget can buy 30 or more qualified leads in the period
  [judgment].
- No tracking baseline: first 30 days are a learning plan, and the plan
  says so; targets become firm after.

## Worked case: a foreign part inside a UAE brief

A UAE retailer asks for an extra store opening abroad in the plan.
1. One line: that market is outside our scope; the account manager has
   the request.
2. No tax, price, time zone or benchmark is given for it.
3. The plan covers the UAE stores on their own budget; the foreign
   budget is stated as not assigned.
4. Tests and platforms are chosen on UAE audiences only.
5. Sign-off: no figure in the plan belongs to another country.

## Quality gate

Sign-off checklist passes; performance lead signs off.

## Output

`paid-media-plan` ([template](../templates/paid-media-plan.md)).

## Failure modes

- A plan that restates the strategy without numbers.
- Forecast taken from platform "estimates" that know nothing of the
  client's close rate.
- Budget split by habit (50-50 Google and Meta) rather than by role.

## Spend guardrail

The plan sets the caps; nothing is spent until sign-off, the client's
approval and the [pre-launch checklist](../checklists/pre-launch.md).

## Effort

About half a day for a new client; two hours for a quarterly update.

## Choosing

- Full plan: fits a monthly spend over about AED 10,000 or two or more
  platforms. A one-page plan with the same fields fits a small,
  single-platform account.
- Options rejected, one line each: fits every plan
  ([record](../library/m17/options-rejected-record.md)). A full paper
  fits only a contested budget.
- Partners and auto-apply set in the plan: fits every Google line.
  Left to defaults: fits none, since defaults include partners [S18805].
- Signed-off plan, then release: always; the plan never launches by
  itself.
