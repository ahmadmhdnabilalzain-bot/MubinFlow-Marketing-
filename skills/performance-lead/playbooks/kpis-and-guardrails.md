# Playbook: set channel KPIs and guardrails

Verified: 2026-12-14 (Meta budget and spending-limit pages read [S20904],
[S20906]; the floor, ceiling and stop-loss figures are the agency's own
judgment, not vendor settings.)

**Trigger.** A channel is added, a budget changes, or the weekly
review shows a channel without written limits.
**Inputs.** `budget-allocation` draft, unit economics, `measurement-
plan`.
**Output.** The KPI and guardrail block in `budget-allocation`.

## Structure of a guardrail

For every channel write: **primary KPI** (what the channel is paid
on), **target**, **floor** (the worst result tolerated), **ceiling**
(the most spend tolerated), **leading indicators**, **stop-loss**
(the trigger, the action, the owner) and **review date**.

## Steps

1. **Pick the primary KPI by role.** Capture: cost per qualified lead
   or delivered order and deflated ROAS. Creation: new-customer cost,
   branded search growth, qualified reach. Retention: repeat rate and
   revenue per recipient. Done when each KPI is a business outcome
   the client values, not clicks.
2. **Set the target** from allowable CPA. **Set the floor** at the
   break-even figure: a channel below break-even for two reads is in
   stop-loss. A new channel's floor is the allowable CPA plus
   30 per cent during its first learning period [judgment].
3. **Set the ceiling.** On Meta a daily budget is an average that may
   run 75 per cent over on a day, and a lifetime budget is a hard cap
   [S20904]; a campaign spending limit stops every ad at the limit
   [S20906], so use it as the ceiling, not as a pacing tool. The monthly cap,
   plus a daily alert at
   150 per cent of plan ([risk controls](../frameworks/risk-controls.md)).
4. **Pick leading indicators** the specialists can act on: click-to-
   lead rate, qualified rate, impression share lost to budget,
   frequency, lead response time.
5. **Write the stop-loss** as: "If [metric] is worse than [value]
   over [minimum data], [action] and notify [owner] within
   [hours]." Minimum data is at least 30 conversions or four
   times the target CPA in spend, whichever comes first, and never
   under AED 1,000 of spend or 7 days. This is the agency's own
   rule [judgment]. It is not a Google rule: Google's 30 is an
   evaluation guide and its start figures differ
   ([automation governance](../frameworks/automation-governance.md)).
   Done when no
   stop-loss reads "when it looks bad".
6. **Write the scale trigger** too: "If marginal CPA stays below
   [value] for two weeks and lost share to budget exceeds 15 per
   cent, raise by 20 per cent."
7. **Record in the plan** and brief each specialist; confirm they
   can see the metric in their reports.

## Example: Daleel Home Care, paid search

- Primary KPI: cost per booked job (call or WhatsApp booked and
  confirmed by the dispatcher). Target AED 38; allowable AED 45.
- Floor: AED 45 for two weekly reads; ceiling AED 18,000 a month;
  daily alert AED 900.
- Leading: share of calls answered within 3 rings; booked rate of
  calls; lost impression share to budget.
- Stop-loss: if cost per booked job is above AED 55 over 30 booked
  jobs, cut budget 25 per cent and fix the search-terms report within
  24 hours; owner PPC specialist.
- Capacity trigger: diary above 90 per cent of technician hours for
  the next 5 days, cut 20 to 30 per cent; above 95 per cent, cut to a
  floor of 30 per cent of plan
  ([scale decision](scale-decision.md)).

## Decision rules

- Do not set a CPA target below the level the auction clears: ask
  the specialist for the estimate and the lost share.
- Targets are ranges for the first month, then a number.
- Guardrails change only by a written entry in the change log.

## Choosing

- Capture channels: cost per qualified lead as the KPI; floor on lead
  quality; ceiling at the allowable CPA.
- Creation channels: reach quality and branded search lift as the KPI;
  guardrails on frequency and cost per new customer.
- Capacity-bound clients: a ceiling on spend by diary load.
- Lead quality weak: add a sales-accepted rate guardrail before raising
  volume.
- New channel: a test budget and a written exit rule.

## More traps

- Guardrails with no owner or no action when breached.
- Cost per lead falling while quality falls.
- Setting a floor so low it never fires.

## Failure modes

- A stop-loss with no owner or no time limit.
- A vanity KPI as primary (reach, followers).
- A floor set at the client's wish, not at break-even.

## Effort

Thirty to sixty minutes per channel; revisit monthly.
