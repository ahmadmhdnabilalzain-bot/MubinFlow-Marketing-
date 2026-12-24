# Playbook: detect anomalies and raise alerts

## Trigger
Setting up monitoring for a client; or an alert fires; or someone
reports "the numbers look wrong".

## Inputs
Daily clean table, `measurement-plan` KPI map, spend caps from
`paid-report` and `budget-allocation`, the change log.

## Steps
1. **Choose what to watch.** Spend, clicks, sessions, outcome count,
   cost per outcome, tracking health (event counts, (not set) share).
   Done when each has an owner and a severity.
2. **Set the rule per metric** using control limits on the same weekday
   over 8 weeks ([signal vs noise](../frameworks/signal-vs-noise.md)).
   Done when each rule states window, limit, and minimum volume.
3. **Add hard rules.** Spend above what the platform's own design
   allows (a Meta day over 175% of the daily budget or a week over 7
   times it; a Google day over 2 times or a month over 30.4 times) is
   an incident; a lower mid-day pace line is a look, not a pause.
   Also, `[judgment]`: zero outcomes for 24 hours when 20 or more are
   normal; tracking event at zero for 6 hours; sudden spend with zero
   impressions.
4. **Triage an alert.** Order: data fault (is the pull complete,
   lagged?), tracking fault (tag broke?), platform fault (disapproval,
   billing, outage), real change. Done when the class is named.
   When the series stepped after a setting change (attribution
   window, conversion definition, consent mode), do not infer the
   cause from the shape: pull the same dates twice, from the source,
   on two days, and apply by reading `compare`
   (`skills/marketing-analyst/scripts/pull-checks.mjs compare
   --before a.csv --after b.csv --tolerance <from the shared table>`).
   Older dates moved: the history restates, and the step is partly
   the setting. Older dates unchanged and only recent dates rising as
   days pass: late attribution. Say which, with the figure, and flag
   any month spanning the change as a break. Worked:
   [Bayan Clinic](../examples/setting-change-bayan.md).
5. **Confirm in the source UI** before raising: open the platform and
   compare. Done when the alert is verified or dismissed.
6. **Raise with a standard message:** what, since when, size in AED,
   likely class, what is known, what is not, who acts, next check
   time. Done when it reaches the Performance Lead and Account
   Manager.
7. **Follow up** until closed; record cause and fix; adjust the rule
   if it was noisy.

## Outlier types and alert design
Label what you saw before choosing a rule, as in
[data cleaning](../frameworks/data-cleaning-decisions.md):
- **Point outlier** (one value far off): a limit on the daily value
  catches it; confirm the source row.
- **Context outlier** (normal size, wrong time): needs a same-weekday,
  same-hour baseline; a plain limit misses it.
- **Collective outlier** (a burst of ordinary rows): needs a rate rule
  (rows per ten minutes), not a daily total.
Done when each rule names the outlier type it targets.

## Base rate: why most alerts are false
When the fault is rare, even a good rule raises mostly false alarms.
Example: a rule catches 90% of real tracking faults and wrongly fires
on 5% of healthy days. Over 1,000 days with 10 real faults it raises
about 9 true and 50 false alerts, so 85% are false; with 1 fault in
1,000 days, 98% are false. `[judgment]`
1. Count false alerts for 30 days; report precision (true alerts over
   all alerts).
2. Under 50% precision: add a minimum volume, require two signals
   (for example, zero events and a drop in sessions), or widen limits.
3. A model cannot warn of a fault it never saw: run a weekly
   automated read of the raw tracking-health tile (`packages/watch`
   health data), comparing raw counts with the last four weeks.

## Decision points
- **Severity.** Critical: spend leaking, tracking down on live budget.
  Notify immediately. Warning: metric outside limits one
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
- **Already escalated?** Read the task history first; an alarm already
  escalated is noted with its date, not repeated
  ([escalation record](../frameworks/escalation-record.md)).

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
- A duplicate correction with no daily ratio check: the factor drifts
  and nobody sees it.

## Effort
Two hours to set up; ten minutes per alert.

## Daily ratio check after a duplicate correction
A correction for duplicated events (for example dividing a platform's
purchases by an inflation factor) is not a fix; write its limits, in
[platform vs analytics](../frameworks/platform-vs-analytics.md), step
5 of the duplicate-event test, then set the daily ratio check.
1. **Run `dup-ratio` each day** on that day's platform purchases and
   backend orders: `skills/marketing-analyst/scripts/pull-checks.mjs
   dup-ratio --platform <n> --orders <n> --amber <x> --red <y>`. Quote
   the two levels from the claim-ratio row of "Tolerances" in the
   shared data-quality checklist; never retype them. Done when the
   plan holds the command, the two levels and the pull time.
2. **Name an owner and a stop rule:** the Marketing Analyst runs it
   before 10:00 Gulf time; amber goes to the Performance Lead in the
   daily note; red on two days running stops any quote of platform
   return, and the tag owner is asked for the shared id by a date.
3. **Decide on the backend** and the blended return until the id is
   fixed. Record the instruction, who gave it and the date.
   Worked: [Libas Boutique](../examples/dup-correction-libas.md).

## Incident note: a split in the middle of a sale day
When sources disagree during a sale hour, write the
[incident note](../frameworks/incident-note-format.md) and re-issue it each
hour. Worked: [Fanar flash sale](../examples/incident-layali.md).
1. **Anchor on the order system,** by hour, same hours as the
   comparison day. Orders flat means demand held, whatever the
   platforms say.
2. **Class each source fault** against the anchor: tag or consent
   change (analytics and platform drop together, clicks flat,
   sessions per click fall); duplicate events (a platform counts
   more than all orders, see
   [platform vs analytics](../frameworks/platform-vs-analytics.md));
   delay (the gap closes later). Name the time of the break and the
   release or consent change near it.
3. **Size the real loss in AED per hour** from the order system:
   orders x average order value, today against the baseline hour.
   Look for mix shifts (discount-code share, average order) before
   saying demand fell
   ([analysis traps](../frameworks/analysis-traps.md)).
4. **Repair list with owners and times.** Tag fixes go to the agent
   that holds the connected tag access; a fix on the client's own site
   goes to their web person or a website order, not the analyst. Merchandising
   issues (a leaked code) go to the merchandising owner.
5. **No action on a platform number during the break.** Budget moves
   wait for order-based figures; the channel owner decides.
6. **Next check:** a fixed time, then hourly. Write "Not known" for
   what is not known (margin on a code, say) and who is asked.
7. No personal data in the note.

## Platform alert settings, read 2026-12-14 [S14121]
- GA4 custom insights: up to 50 per property; evaluated hourly (web
  data only), daily, weekly or monthly; a segment can be chosen; the
  condition is a metric with a threshold (for example a fall of more
  than 20 per cent in 30-day active users) or "has anomaly", where
  Analytics decides and no value is entered; email notices go to
  named addresses; insights are kept for one year [S14121].
- Use "has anomaly" as a second opinion beside the hard rules, not in
  place of them: its method is not shown, so it cannot be tuned or
  explained to a client.

## Base rate, recomputed
Run in code today: a rule that catches 90 per cent of real faults and
fires wrongly on 5 per cent of healthy days gives, over 1,000 days,
for 10 faults 9.0 true and 49.5 false alerts (85 per cent false); for 1
fault 0.9 true and 50.0 false (98 per cent false); for 50 faults 45.0
true and 47.5 false (51 per cent false). So tighten the rule with a
second condition (minimum volume, two checks in a row) before
lowering the threshold.

## Decision rules
1. **Severity by AED at risk per hour**: page the Performance Lead for
   spend faults and zero-outcome faults; a daily note for the rest.
2. **Two conditions to fire**: a limit breach and a minimum volume, or
   two consecutive breaches.
3. **Hard rules stay** even with a model rule: spend cap, zero
   outcomes, tracking event at zero.
4. **Triage order is fixed**: data, tracking, platform, real change.
5. **Mute with an expiry.** A silenced alert returns after a set date.
6. **Alert owner** is a role with a response time; an alert with none
   is deleted.

## Traps
- Alerting on cost per outcome with a handful of outcomes.
- A rule that ignores weekday and holiday shape.
- Alert fatigue: a team that mutes the channel after ten false alarms.
- Treating a restated history as a new fault ([Bayan
  Clinic](../examples/setting-change-bayan.md)).
- Raising an alert from a lagged day.

## Choosing
- Fixed hard rules: fit spend, billing, zero outcomes; they are
  explainable and never miss the big faults.
- Control limits on weekday history: fit steady series with 8 weeks of
  data; do not fit new accounts.
- Platform "has anomaly": fits a second look at many metrics for
  little work; does not fit a fault you must explain to a client.
- Rate rules (rows per ten minutes): fit event bursts and bot traffic;
  daily limits fit spend.
Choose by the cost of a miss against the cost of a false alarm.

Sources: [S14121].
