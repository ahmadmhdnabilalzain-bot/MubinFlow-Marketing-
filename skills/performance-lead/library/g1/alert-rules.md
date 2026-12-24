# Playbook: alert rules for spend and tracking, brief to hand-in

Verified: 2026-12-14 (budget pages re-read today [S18208], [S18200]). Trigger:
a campaign is about to launch or has
launched without watch rules, a tracking break cost money, or the
client's budget is large enough that a day's fault matters. Inputs:
`paid-media-plan`, `campaign-build`, `budget-allocation`, the daily
budgets and break-even cost per result
([unit economics](../../frameworks/unit-economics.md)), the data route
([ad data in BigQuery](bigquery-ad-data.md) or platform
exports). Output: an alert sheet added to the `optimisation-plan`: the
rules with thresholds per campaign, who reads, who acts, and the
dated test. The check runs on your text
(`../../scripts/alert-check.mjs`).

## The five rules

Each rule has a starting threshold, when to depart, and the trap.

1. PACE. Alert when a day's spend passes the platform's cap on the daily
   budget: Google may spend up to twice the average daily budget on a
   day [S18208]; Meta up to 75 per cent over (a 175 per cent day cap),
   210 per cent with ad set budget sharing, and never above seven
   times the daily budget in a Sunday-to-Saturday week [S18200]. Warn at 1.5
   times.
   Depart: with a lifetime budget or a shared budget, pace against the
   whole, not the day. Trap: reading the cap as a fault; Google
   overdelivery is normal inside the monthly limit (30.4 times the
   daily budget) [S18208].
2. NO RESULTS. Alert when results are zero and the chance of zero, at
   the account's own recent rate per AED, is under 1 per cent
   [judgment]: the chance is `exp(-expected results)`. Expected 5: the
   chance of zero is under 1 per cent (0.7). Expected 2: 13 per cent,
   no alert. Depart: a low-volume account (under about 1 result a day)
   alerts on spend with no result only after the spend equals three
   times the break-even cost. Trap: counting in the morning before
   late conversions arrive; run the rule on complete days or after
   the account's usual conversion hours.
3. COST SPIKE. Alert when cost per result is above 1.5 times the median
   and its modified z-score (0.6745 times the gap from the median over
   the median absolute deviation) is over 3.5 [judgment]. Needs at
   least five past days with results. Depart: seasonal days (peak day,
   Ramadan evenings) compare with the same weekday or the same event
   last year, not the last seven days. Trap: a flat history makes the
   deviation zero; the script substitutes the mean absolute deviation.
4. TRACKING BREAK. Alert when clicks are within 30 per cent of the
   median and results fall to 30 per cent or less of the median, with a
   usual median of at least 3 results. Signature: traffic fine,
   outcomes gone. First check: the last site, form, consent or tag
   change; then the event diagnostic of each platform; then a live
   test conversion (client-onboarding `tracking-audit`). Never "fix"
   a break by changing bids.
5. DELIVERY. Warn when spend is under 30 per cent of the median with a
   budget set. Causes in order: disapproval, billing, an audience or
   bid change, a learning reset, a payment card that expired.

## Steps

1. Choose the rules the account needs from the choice list below. Done
   when each campaign has its rules and no rule is on that cannot act.
2. Set thresholds from the account's own 14 days; with fewer than 14
   days use the starting thresholds and mark the sheet "provisional
   until day 14". Done when each threshold has a number and a date.
3. Choose the reading route: platform automated rules (for the pace and
   disapproval cases, they act inside the platform), an exported sheet
   with formulas, or the BigQuery query (Q2 in the BigQuery file) with
   the check script. Done when each rule says where it reads from.
4. Dry run: write three past days, one of them a known fault, in the
   sheet; the check runs on your text and only the fault may alert.
   Done when the dry run is attached.
5. Write the action for each alert: who reads it, what they check first,
   what they may do alone, what goes to the client. A safe stop is
   ordered to the channel owner ([Acting alone](../../SKILL.md#acting-alone)).
   Done when each alert names an owner and a time (one working hour for
   a stop).
6. Hand in the sheet, the dry run and the test date. Done when the next
   weekly review ([weekly review](../../playbooks/weekly-review.md)) lists
   the alerts fired and the actions taken.

## Choosing the rules

- Daily spend under AED 500, one campaign: PACE and TRACKING BREAK
  only, on the platform's own notification. More rules make noise.
- A launch or a peak day: all five, read hourly where the platform
  reports hourly, with the stop-loss table of
  [peak-day command](../../playbooks/peak-day-command.md).
- A lead-gen client with a CRM: add a lead-quality alert (share of leads
  marked spam or unqualified in a week above the baseline plus a third
  [judgment]) from [lead quality loop](../../playbooks/lead-quality-loop.md).
- A client with an unreliable site: TRACKING BREAK first, with a daily
  synthetic test conversion by the specialist.
Write why the set fits this client and why the nearest set does not.

## Quality gate

Every rule has a number and an owner; the dry run alerts on the planted
fault and on nothing else; no alert has an action that the playbook
does not allow the agent; the client sees at most one message a day
about alerts.

## Failure modes

- Alert fatigue: more than two false alerts a week means a threshold is
  too tight; widen it with a written reason.
- Alerts that read incomplete days.
- A rule that pauses a campaign and no one can restart it: the stop is
  a pause, logged, with a restart condition.
- An alert on an event the plan changed; update the sheet when the plan
  changes.

## Effort

An hour per account for the sheet and dry run; ten minutes a week to
review.
