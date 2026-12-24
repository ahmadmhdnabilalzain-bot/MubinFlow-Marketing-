# Playbook: decide to scale spend up or down

Verified: 2026-12-14 (budget and Advantage+ pages re-read [S18208],
[S18200], [S18201], [S18242]; the Choosing
and traps sections added today are the agency's own judgment.)

**Trigger.** A channel is green for two reads, lost impression share
to budget is high, or a channel is red or the diary is full.
**Inputs.** `work-request` (a client ask for more or less spend),
channel guardrails, marginal-return estimates, pacing,
learning status, capacity, `budget-allocation`.
**Output.** A dated spend change in the `optimisation-plan`.

## Scale up: all conditions must hold

1. Primary KPI at or better than target for two consecutive weekly
   reads on at least 30 conversions each (the agency's own
   evidence bar [judgment]; Google's 30 is an evaluation guide,
   not a rule: [automation governance](../frameworks/automation-governance.md)).
2. Business-side reconciliation agrees: the deflated return is
   above break-even
   ([blended against platform](../frameworks/blended-vs-platform.md)).
3. Marginal return of the last step is above break-even
   ([marginal returns](../frameworks/marginal-returns.md)).
4. The channel is not in learning and has not been edited in
   7 days ([automation governance](../frameworks/automation-governance.md)).
5. There is spare demand: lost impression share to budget above
   15 per cent on Search, or audience reach not saturated on social.
6. The business can serve the extra demand and client approval is on
   record for any rise above the envelope.

## Procedure

1. Raise the budget by **up to 20 per cent**, once in 7 days
   [judgment].
   Google Ads allows days at up to twice the daily budget and
   monthly spend up to 30.4 times it [S18208]; Meta prorates the rest of the
   week when a daily
   budget changes mid-week, with up to 25 per cent more flexibility, and
   frequent budget changes can send an ad set back into learning
   [S18200][S18201]; pace the edit.
2. Hold for one conversion cycle (at least 7 days; 14 for
   long cycles). Done when the read date is in the plan.
3. Read the marginal return of the step. Continue only if it stays
   above break-even.
4. Repeat until marginal return nears break-even or demand runs out.

## Live-price guardrails

If the client moves prices live with demand, scaling spend follows
the pricing rules, not the other way round ([offer timing and
live pricing][live]):

- A written floor from contribution margin, a ceiling and a step
  limit; the price freezes when stock or data is missing.
- Scale-up conditions use the price actually charged, so allowable
  CPA is recomputed at each price level before a budget step.
- No fake surge: a price or a "high demand" banner that does not
  match real stock or real demand is refused
  ([rejected practices](../frameworks/rejected-practices.md)).
- Read the price log at the weekly review; the client can switch the
  price test off.

## Scale sideways before you scale up

When the step above is hitting diminishing returns, do not keep
raising the same budget. Scale horizontally:

1. **New audience, same winner.** Duplicate the winning ad set's
   creative into a new, clearly different audience, so the two do not
   bid against each other. Where the platform's campaign budget
   spreads spend by itself, confirm the audiences are distinct, or
   the system will favour one and starve the other [S18242] (Advantage+ state
   needs Advantage+ audience,
   budget and placements together).
2. **New angle, same audience.** Brief a new pain point or proof in
   a new format ([creative lever](../frameworks/creative-lever.md)).
3. **New market or language** only when the channel's landing page,
   follow-up and WhatsApp desk can serve it, and only a language the
   order chose.

Give each branch its own read date and stop-loss. Never judge a
branch on the parent's numbers, and never edit the winner to make
room for the branch.

## Signs you are at diminishing returns

Cost per result rising faster than spend, frequency climbing on a
flat reach, a falling new-customer share, broadening queries on
Search ([marginal returns](../frameworks/marginal-returns.md)). Two or
more means stop raising and fix creative or audience; more money into
a saturated audience raises cost.

## Scale down: any one condition

- Primary KPI beyond the floor for two reads with enough data.
- A stop-loss triggered.
- Capacity full (technicians, stock, diary above 90 per cent): use
  the capacity steps below.
- Marginal return below break-even on two steps.
- Tracking broken: hold spend flat until fixed rather than cutting.

Cut by **20 to 30 per cent** first (for capacity, see the steps
below); a deep cut resets learning and
loses auction position. If the cut leaves the channel below its
learning minimum, the channel owner stops it instead (safe stop); starting it
again is the PPC specialist's `launch-or-unpause-campaign` release.

## Capacity steps (one rule, three levels)

- Diary 80 to 90 per cent booked for the next 5 to 7 days: hold the
  budget; no rises.
- 90 to 95 per cent: cut the capacity-bound campaigns 20 to 30 per
  cent.
- Above 95 per cent: cut to a floor of 30 per cent of plan, keeping
  brand, maps and call assets so the campaign and learning stay alive.
- Reverse one step when the diary falls back under 80 per cent.

## Worked example: Daleel Home Care, August

Diary 94 per cent booked for the next week; cost per booked job
AED 36 against allowable AED 45. Technician hours are the limit.
Action: cut Abu Dhabi search budget 30 per cent for 10 days and hold
Al Ain flat (diary 70 per cent). Keep maps and call-only assets that
need no budget change. Reverse when the diary falls below 80 per
cent.

## Choosing

- All conditions above hold and marginal return clears break-even: scale
  by up to 20 per cent once in 7 days.
- Healthy average, weak marginal: scale sideways (new audiences, queries,
  formats) before up.
- Status Limited by inventory: scaling up is impossible; go sideways.
- Capacity close to full: hold or scale down; see the capacity steps.
- Peak season: scale only as far as last year's curve allows; check
  auction cost first (seasonality file).

## More traps

- Scaling on a week lifted by a promotion.
- Raising budget and target in the same week.
- Counting a platform-reported gain as the reason to scale.

## Failure modes

- Doubling a budget after one good day.
- Raising a budget twice inside a 3-day window [judgment].
- Hitting the account spending limit mid-month and reading the
  stalled delivery as a creative problem
  ([risk controls](../frameworks/risk-controls.md)).
- Scaling a channel on its platform ROAS alone.
- Cutting a channel in learning because of a bad first week.
- Forgetting to tell the client that a cut for capacity is good news.

## Effort

Thirty minutes in the weekly review.

[live]: ../../marketing-strategist/frameworks/offer-timing-and-live-pricing.md
