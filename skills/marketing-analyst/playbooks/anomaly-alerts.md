# Playbook: detect anomalies and raise alerts

## Trigger
Setting up monitoring for a client; or an alert fires; or someone
reports "the numbers look wrong".

## Inputs
Daily clean table, `measurement-plan` KPI tree, spend caps from
`paid-report` and `budget-allocation`, the change log.

## Steps
1. **Choose what to watch.** Spend, clicks, sessions, outcome count,
   cost per outcome, tracking health (event counts, (not set) share).
   Done when each has an owner and a severity.
2. **Set the rule per metric** using control limits on the same weekday
   over 8 weeks ([signal vs noise](../frameworks/signal-vs-noise.md)).
   Done when each rule states window, limit, and minimum volume.
3. **Add hard rules.** Spend above 120% of daily plan; zero outcomes
   for 24 hours when 20 or more are normal; tracking event at zero for
   6 hours; sudden spend with zero impressions rank. `[judgment]`.
4. **Triage an alert.** Order: data fault (is the pull complete,
   lagged?), tracking fault (tag broke?), platform fault (disapproval,
   billing, outage), real change. Done when the class is named.
5. **Confirm in the source UI** before raising: open the platform and
   compare. Done when the alert is verified or dismissed.
6. **Raise with a standard message:** what, since when, size in AED,
   likely class, what is known, what is not, who acts, next check
   time. Done when it reaches the Performance Lead and Account
   Manager.
7. **Follow up** until closed; record cause and fix; adjust the rule
   if it was noisy.

## Decision points
- **Severity.** Critical: spend leaking, tracking down on live budget,
  site down. Notify immediately. Warning: metric outside limits one
  day. Notice: watch.
- **Alert fatigue.** More than two false alerts a week from one rule
  means widen the limit or add a minimum volume.
- **Holidays.** Mute volume rules on declared holiday windows or use
  holiday-specific baselines; see
  [baselines](../frameworks/baselines-seasonality.md).
- **Do not act on lagged metrics.** A fall in conversions for yesterday
  may be lag.
- **Who pauses spend.** The analyst never changes campaigns; the
  Performance Lead or channel specialist does.

## Quality gate
Each alert has class, size and owner; rules documented in the plan.

## Output
Alert note appended to `performance-report`; rules listed in
`measurement-plan` section 9.

## Failure modes
- Alerts on percentages of tiny counts.
- Cron job fails silently, so no alert = no data. Add a heartbeat
  check: "no pull in 26 hours".
- Alerting after the daily budget is spent.

## Effort
Two hours to set up; ten minutes per alert.
