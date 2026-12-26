# Risk controls: caps, alerts and the change log

Verified: 2026-12-14 (Google bidding pages read 2026-12-14 [S15710][S15717];
budget pages re-read the same day [S18200][S18208]; the Meta ad account
`spend_cap` fields read in the API reference [S39009].)

Use this when setting up a client account, after any spend anomaly,
and in the weekly review. The aim is that no single mistake can cost
more than one day of a stated limit.

## The five controls

1. **Budget caps at three levels.** Account monthly cap (the
   approved media figure), campaign monthly caps, and daily budgets.
   Platform behaviour matters: a Google campaign may spend up to
   twice its daily budget on a day and 30.4 times the daily budget in
   a month [S18208]; Meta may spend up to 75 per cent over on a day
   (175 per cent cap), up to 210 per cent with ad set budget sharing on,
   and never more than 7 times the daily budget in a Sunday-to-Saturday
   week [S18200]. Set daily budgets with that overshoot in mind, and keep the
   account-level payment threshold or prepaid balance at or below the
   monthly cap.
   An account spending limit (`spend_cap`) is a lifetime cap, not a
   monthly one: at the cap all delivery stops and stays stopped until a
   person raises it, deletes it or resets `amount_spent`; a new cap
   counts only spend made after it is set [S39009]
   ([spend cap rules](../library/l1/api-versions-and-spend-cap.md)).
   Set it at the plan
   itself, no margin added, diarise a date to raise it, and read a sudden
   zero-spend alert as a possible cap first.
2. **Anomaly alerts.** Alert the Performance Lead when any of these
   happen (limits are starting points [judgment]):
   - spend for the day above 150 per cent of the daily plan (a look;
     above the platform's own day cap, Meta 175 per cent or Google
     2 times, it is an incident), or below 50 per cent when budget is
     available;
   - zero conversions after spend above 2 times the target CPA (check
     tracking); at 3 times, and 7 days for an ad, pause it if tracking
     works;
   - conversion rate down by more than half against the trailing
     14-day median;
   - cost per click up 50 per cent in a day;
   - any policy disapproval or account warning;
   - a spike in invalid or low-quality traffic, which Google reports
     as invalid clicks and credits where appropriate [S18216].
3. **Stop-loss rules.** Written per campaign before launch
   ([KPIs and guardrails](../playbooks/kpis-and-guardrails.md)).
4. **Change log.** Every edit to budgets, targets, audiences,
   creative, tracking and attribution settings is logged with date,
   time in the UAE time zone, author, reason and expected effect.
   Done when any result swing can be matched to a change.
5. **Access control.** Two named owners per account (the channel agent
   and a named cover); a former user's access is removed the day they
   leave; billing sits with the client.

## Responding to a spend anomaly

1. Confirm the anomaly in the platform and the bank or card feed.
   Done when you know the amount and the time window.
2. Contain. Under the safe-stop rule only the agent that owns the
   channel stops it: the PPC specialist for paid campaigns, the web developer
   for a form or page, and so on. The Performance Lead orders the stop
   (`order-safe-stop` first, then one urgent `stop-rule` escalation to the
   owner), and the channel agent stops or lowers the daily budget and logs it.
   If the channel agent has not acted within 1 hour (15 minutes when daily
   spend is above 200 per cent of plan), the Performance Lead tells the
   Managing Director, who decides. A stop costs a day; a runaway costs the
   month. Starting again is a release (see the restart classes below).
3. Diagnose in order: automated rule or script, someone's budget
   edit, tracking tag misfire, bid-strategy switch, inventory
   expansion (new network or placement), click fraud.
4. If invalid traffic, record the dates and request a review from the
   platform; credits apply to invalid activity detected after the
   billing cycle [S18216]. Traffic found before the month ends
   is removed from the bill with no refund needed [S18216].
5. Tell the Account Manager the same day, in plain terms: what
   happened, what it cost, what is contained.

## Hand-off table: a fault found while the channel owner is away

Use when you find a broken tag, a doubled event or a runaway budget
in a channel whose owning agent is not running, or whose client contact
cannot be reached.
You do not take over the channel; you route the fix to someone who is
allowed to make it. Each row is a step with its owner.

- Confirm the fault (you): compare the platform's count with orders
  or leads for the same UAE-time dates; note the time of the step
  change. Done when you can state amount, window and size.
- Open the log entry (you): in the change log, with the time found.
- Name the covering owner (you): the second named owner on the
  account (control 5 above). If none is named, that is a finding;
  the Account Manager names one the same day.
- Order the containment (you, in the `optimisation-plan` channel and
  by direct message): the covering owner lowers the budget or stops
  the affected campaign. You never stop another role's channel.
- No reply in 1 hour, 15 minutes when spend is
  above 200 per cent of plan (you): tell the Managing Director, who
  decides.
- Edit the tag or pixel (the covering owner, as a release item):
  a change to tracking is a gated release, not a hotfix. Prepare the
  fault note for the web-developer through the Account Manager.
- Quarantine the data (you): mark the dates as unreliable in the
  report and in the next review. On Google, a data exclusion for the
  outage dates keeps bids from learning on bad signals; the covering
  owner applies it [judgment].
- Restart anything stopped (a release: the client's authorised user,
  asked by the owner: `launch-or-unpause-campaign` for the PPC
  specialist,
  `restart-stopped-test` for the PPC specialist,
  `restart-social-after-stop` for the social media manager,
  `restart-stopped-page-or-form` for the web developer).
- Tell the client (the Account Manager, same day, plain terms: what
  happened, what it cost, what is contained).
- Record the lesson (you): gap in cover, alert, or test that would have
  caught it.

Do not stop an automated campaign still in learning on this alone:
lower its budget in a step of 20 per cent unless spend is clearly
fraudulent.

## Worked example: Daleel Home Care

The inherited account has one campaign with broad keywords and no
negatives. At 14:30 spend is AED 1,350 against a daily plan of AED 600:
225 per cent, above the 150 per cent alert. Search terms show
queries for "ac repair jobs hiring" and "ac technician salary".
Containment: daily budget to AED 400, add negatives for jobs,
salary, course and DIY terms. Result: the next day's spend is
AED 590 and the wasted share of clicks falls from 31 to 9 per cent.
The change log records time, negatives added and the reason.

## Platform limits that shape the caps, read 2026-12-14

- Target-based strategies may spend up to 2 times the average daily budget
  on a day; the month stays inside the daily average over 30.4 days
  [S15710]. A daily cap is therefore a monthly cap divided, not a hard
  daily limit: set alerts at 1.5 times the daily budget.
- Google announced bidding-system changes for budget-limited Target CPA and
  Target ROAS campaigns from 17 August 2026 with a tool to adjust targets
  [S15710]; expect swings and re-check caps after that date.
- A Limited by budget status means bids are held back [S15717][S18203]; do not
  read it as a spend fault.
- A misconfigured Maximize strategy on a shared budget shows as
  misconfigured [S15717]: check it when spend departs from plan.

## Choosing

- Single account, steady spend: monthly cap, daily budget and one alert at
  1.5 times daily budget.
- Several campaigns sharing a budget: one portfolio strategy; alert at the
  shared-budget level.
- Promotion or peak: temporary caps with an end date, logged.
- Client card limits: set the platform cap under the card limit.
- Weekend: alerts go to the channel agent, which makes the safe stop at
  any hour, per the hand-off table.

## More traps

- Raising a cap to "see" and forgetting to lower it.
- Alerts that go to an inbox nobody reads at weekends.

## Reporting over-delivery

1. Write planned and delivered side by side for the same dates in the
   UAE time zone, and the ratio.
2. Show the spend against the envelope. Google allows a day up to twice
   the daily budget but caps the month at 30.4 times it [S1]; Meta may
   run a day up to 75 per cent over [S2]. Inside the cap is not a fault.
3. Test the extra for value: frequency, the share outside the audience
   and cost per qualified result on the extra days [judgment].
4. Name the cause and one action with an owner and a date; never
   headline it as "ahead of plan".

## When the standard move is wrong

Do not order a stop during the learning period of a new automated
campaign on a spend alert alone; stopping resets learning. Lower the budget in
a step of 20 per cent unless the spend is clearly fraudulent or the
offer is wrong.

## Failure modes

- Alerts that fire daily and are muted; recalibrate the threshold.
- A change log kept by one specialist and invisible to the lead.
- A budget increase approved in a chat and never written in the plan.
