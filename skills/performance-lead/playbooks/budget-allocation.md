# Playbook: allocate budget and set pacing

Verified: 2026-12-14 (Meta budget pages read [S20904], [S20905]; the
shares, steps and reserve are the agency's own judgment.)

**Trigger.** Start of a month, a budget change, a new channel, or the
monthly review.
**Inputs.** `work-request` (a client ask to change a budget),
client-approved media budget, the signed-off and
client-approved `marketing-strategy` (this playbook starts after it),
`measurement-plan`, last two months of `performance-report`, this
month's `competitor-watch`, seasonal calendar.
**Output.** `budget-allocation`
([template](../templates/budget-allocation.md)), signed off by the
Managing Director.

## Steps

1. **Fix the envelope.** Write the approved monthly media figure,
   fees excluded, and the client's approval date. Done when the
   envelope matches the client's written approval.
2. **Compute targets per channel** from allowable CPA and break-even
   ([unit economics](../frameworks/unit-economics.md)).
2a. **Compare channels on contribution, not on cost per lead.**
   For each channel write: qualified results x contribution per result
   (its own close rate and order value, from the CRM) minus spend, then
   divide by spend. Done when every channel is on the same stage and
   the same dates, with the business-side count
   ([blended against platform](../frameworks/blended-vs-platform.md);
   metrics in the [measurement pack](../../measurement/SKILL.md)).
   Worked: Search AED 4,000 spend, 40 leads, 25 per cent close, 10
   sales at AED 900 contribution: 9,000 - 4,000 = 5,000, or 1.25 per
   dirham. Meta AED 3,000, 100 leads, 8 per cent close, 8 sales: 7,200 -
   3,000 = 4,200, or 1.40 per dirham. Cost per lead (AED 100 against
   30) ranks Meta first by a wide margin, cost per sale (400 against
   375) barely, contribution per dirham shows the true gap: the next
   dirham goes to Meta only if its marginal step holds above 1.0
   ([marginal returns](../frameworks/marginal-returns.md)). Platform
   limits: [platform specs, ads](../../platform-specs/SKILL.md).
3. **Pick the method.** With two or more months of channel data use
   marginal-return allocation; otherwise role-based shares
   ([allocation and pacing](../frameworks/allocation-and-pacing.md)).
   Done when the method is named and its inputs are listed.
4. **Reserve** 10 to 15 per cent for tests and 5 per cent as a
   reserve moved by you. Each test: hypothesis, decision rule, sample
   size or power check, window, owner; read
   [testing roadmap](../frameworks/testing-roadmap.md),
   [holdouts](../frameworks/incrementality-and-holdouts.md) and
   [geo test power](../frameworks/geo-test-power.md) first.
   Done when both are separate lines.
4a. **Compare the options in numbers.** Where the note weighs two or
   more ways to spend (move budget, hold, add a channel, split an ad
   set), write for each: expected results x contribution per result,
   minus its spend, and that figure per dirham, with the cost basis
   (see step 5a). Rank by the number, then add the words. Done when
   every option carries a figure and the note names the one it picks
   by that figure, not by wording alone.
5. **Set channel and campaign budgets** (Meta: one campaign budget
   spreads spend by opportunity; where one ad set must keep a floor or
   a cap, set its minimum or maximum spend limit [S20905]; where audiences
   or goals differ widely use ad set budgets) with a low, base and high
   outcome for each ([forecasting](../frameworks/forecasting-ranges.md)).
5a. **State the cost basis of every projection.** A figure such as
   results a week per ad set is weekly budget divided by one cost per
   result. Write which cost it is: the cost goal, an estimate, or last
   month's actual. Give the figure on that basis, and on the other
   bases that exist, e.g. AED 700 a week: 700 / 100 goal = 7; 700 /
   140 actual = 5. Done when no projection is left without its basis.
6. **Shape the month.** Build daily or weekly planned spend with
   calendar weights; compute the pacing ratios to act on
   (below 0.85, above 1.10).
7. **Write guardrails per channel** (floor, ceiling, stop-loss, owner)
   with [KPIs and guardrails](kpis-and-guardrails.md).
8. **State the unknowns** and what closes each (tracking fix, data
   pull, test).
9. **Submit to the Managing Director** with the one-paragraph
   rationale and the decision needed from the client, if any.

## Targets for each tier

For each tier of the recommendation, call `targets_project` with the
platform, the tier, the posts a week by kind the tier plans and its
monthly boosting sum (name the leaders' handles if the client has no
reading). The host gathers the client's baseline and own reach, the
leaders' median and the published cost for a thousand reached, and
returns the engine's rows with their arithmetic. Pass the rows on
unchanged; a row that says "no basis yet" stays so, with what is
missing. Never write a number the tool did not give, or a guarantee.

## Decision points

- Marginal return of the best channel above allowable and spare
  demand exists: move up to 20 per cent of the weakest channel's
  budget per month toward it.
- Two channels within 15 per cent on marginal return: hold shares
  ([marginal returns](../frameworks/marginal-returns.md)).
- Client asks to move budget between channels mid-month: allowed in
  steps of up to 20 per cent of a campaign; a change of the total is
  the client's decision: the Managing Director first, then the Account
  Manager asks.
- Capacity-bound client: write a throttle rule (cap or cut when the
  diary is above 90 per cent) [judgment].

## Quality gate

Run the [launch-readiness checklist](../checklists/launch-readiness.md)
for any new line and confirm: totals add to the envelope; each line
has an arithmetic trail; sums of low, base and high are shown;
VAT and currency basis are stated.

## Output example

[Rimal Roastery allocation](../examples/rimal-budget-allocation.md).

## Choosing

- New budget, no history: a test share (about 10 to 20 per cent
  [judgment]) across two channels, floors on capture.
- Steady accounts: shift by marginal return in steps of up to 20 per cent.
- Peak month: follow the seasonality file, with a reserve held back.
- Client with a hard cap: allocate by the channel whose marginal return
  is highest and cut the one under break-even first.
- A channel with no click evidence: fund in a step, not weekly tuning.

## More traps

- Allocating by last month's claimed ROAS.
- No reserve, so a good week cannot be funded.
- Pacing by calendar days when delivery is back-loaded.

## Failure modes

- Spreading the budget evenly "to be safe".
- Allocating on platform ROAS rather than deflated and marginal
  numbers.
- Letting fees leak into the media figure.

## Effort

About two hours monthly; one hour for a mid-month revision.
