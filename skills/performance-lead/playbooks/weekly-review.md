# Playbook: the weekly performance review

Verified: 2026-12-14 (Google conversion delay read [S20900]; Meta budget
rules read [S20904]; the cadence, 10 per cent, 15 per cent, 3-day and
7-day figures are the agency's own judgment, not vendor settings.)

**Trigger.** Every week on a fixed day (Monday morning UAE time, so
the weekend is complete; Sunday evening is wrong because Friday and
Saturday conversions are still arriving).
**Inputs.** `performance-report` and `performance-dashboard` from the analyst,
`lifecycle-report` from the Conversion Specialist, `paid-report`,
`ranking-report`,
specialists' notes, the change log, `budget-allocation`, the lead-quality
feed.
**Output.** `optimisation-plan`
([template](../templates/optimisation-plan.md)).

## Steps

1. **Reconcile first.** Compare platform totals with the business-
   side count and compute the over-claim ratio
   ([blended against platform](../frameworks/blended-vs-platform.md)).
   Done when the week's claimed and deflated figures sit side by side.
   Every week, also tie the platform's conversions to the analytics
   count and to the CRM or dispatch sheet: one line per channel,
   three counts, one gap. A gap that moved more than 10 per cent
   since last week sends the review to tracking first [judgment].
2. **Check pacing and anomalies.** Pacing ratio per channel; any
   alert fired ([risk controls](../frameworks/risk-controls.md)). A
   channel above plan is reported with the rule in
   [over-delivery](
   ../frameworks/guaranteed-buy-pacing.md#reporting-over-delivery);
   platform limits behind it are in
   [platform specs, ads](../../platform-specs/SKILL.md).
3. **Check data lag.** Google reports a conversion against the day of
   the click and accepts conversions up to 90 days after it, by the
   window chosen, so recent days look weak while spend is whole
   [S20900]; read the account's own days-to-conversion segment first. Exclude
   the last 2 to 3 days from rate
   judgements for products with conversion lag, and the last
   7 days for lead-to-sale rates [judgment]. Done when each metric
   states the days it covers.
3a. **Set the evaluation window by buying cycle.** Window =
   the longer of 7 days and one full buying cycle (click to sale, 80th
   percentile from the client's CRM, or the cycle the client states)
   plus the reporting lag of step 3 [judgment]. Do not judge a change
   before its window closes.
   - Same-day to 3-day cycle (food, retail offers): 7 days.
   - 4 to 14 days (considered shop purchase): 14 days.
   - 15 to 30 days (clinic, school, home services): 30 days; read the
     lead stage in between.
   - Over 30 days (property, vehicles, B2B): read leads and meetings
     at 14 days, sales at one full cycle.
   Worked: a clinic's 80th percentile is 19 days; the budget changed on
   day 1; day 8 shows cost per lead up 30 per cent. The window is
   19 days plus 3 days of lag, so the week-2 read is "too early", the
   read date is day 22, and the log says so. Leads, not sales, are read
   at day 8.
3b. **Read consent mode before blaming the ads.** Google reports one
   Conversions column holding observed and modelled conversions, and
   modelled ones can take up to 5 days to settle and are raised
   after the event [S32801]; with consent mode on, denied-consent
   visits are modelled only above Google's confidence thresholds
   [S32800][S32801]. So: (1) note the date a banner or consent setting
   changed; (2) do not compare weeks across that date; (3) hold the
   last 5 days of Google conversions back from rate judgements;
   (4) compare four-week totals with the business count, not days
   [judgment]. Worked: the banner goes live Monday; platform leads fall
   22 per cent that week while CRM leads fall 4 per cent. The gap is
   measurement, not decay: no creative or bid change, re-read at
   week 4. Detail: [consent and windows](
   ../library/g1/attribution-windows-consent.md); tag set-up
   in the [measurement pack](../../measurement/SKILL.md).
4. **Read each channel against its guardrail.** Mark it green
   (inside target), amber (between target and floor) or red (beyond
   the floor, or a stop-loss hit).
4a. **Read the waste share, not the list.** The PPC specialist's
   search-term review gives the share of Search spend proposed as
   negatives. Under 5 per cent is tidy; over 15 per cent sends you to
   structure and match types, not to more negatives [judgment]. If a
   large line's proof is still the platform's count, decide whether
   to call a lift test
   ([when to call one](../frameworks/when-to-call-a-lift-test.md)).
5. **Diagnose every red and every amber that persists two weeks**
   in order ([diagnosis](underperformance-diagnosis.md)); do not
   propose fixes before the layer is named.
6. **Choose at most three changes** for the week, ranked by
   expected AED impact; each has an owner, a date, the metric it
   should move and the read date. More than three changes make the
   next review unreadable.
7. **Decide spend moves** with the scale rules
   ([scale decision](scale-decision.md)): steps of up to 20 per cent once in 7
   days, never inside a learning period.
8. **Write what you are not changing and why** (a channel in
   learning, a test still reading). Respect the edit window: no
   second budget edit on the same campaign inside 3 days of the first
   [judgment]; the 7-day rule below still stands for new or edited
   campaigns.
8aa. **State the boundaries.** Fill "Boundaries this week" in the
   plan: what I did alone, what I prepared for release and by whom,
   what I will not do and who does it (channel owner, Account
   Manager). Authority and advice must not read alike
   ([Acting alone](../SKILL.md#acting-alone)).
8a. **Read the breakdowns once a month, not weekly.** Age and gender,
   emirate, hour of day and placement, each against cost per
   qualified result. A weak slice becomes a test line or an
   exclusion with an owner; it never becomes three edits in one week.
   Check the hour split against the UAE time zone and the WhatsApp
   desk's staffed hours; the weekend is Saturday and Sunday, so
   read Friday as a half working day for most clients [judgment].
8b. **Post-run reflection.** For each test or change that reached
   its read date, add three lines to the log: what surprised us,
   what worked, what we change next. A review with no reflection
   lines repeats last quarter.
9. **Update the forecast range** for the month-end and the leading
   signal that tells which case you are in.
10. **Send** to the specialists and the analyst the same day; the
    Account Manager receives the client-facing summary
    ([performance story](performance-story.md)).

## Decision rules

- No budget change on a campaign edited in the past 7 days or still
  in learning, unless spend is wasteful and clearly so.
- A metric moves within normal noise if the change is under 15 per
  cent on fewer than 30 conversions; call it noise (30 is the
  agency's own cut-off [judgment]; Google's 30 is an evaluation
  guide, not a rule).
- Do not read a single-day or weekend-only dip as a trend.
- If two metrics disagree (platform up, business flat), the business
  number wins and the tracking layer is audited first.

## Quality gate

Each decision cites a number, a layer, an owner, a date and a reversal
condition.

## Output example

[Daleel weekly plan](../examples/daleel-optimisation-plan.md).

## Choosing

- Account with steady spend: the full review, deflated figures beside
  claimed.
- Account in a learning status: read the status first, leave the strategy
  alone, and note the date learning ends.
- Peak or sale week: daily command rules replace the weekly view.
- A small account: the three numbers the client pays attention to (spend,
  qualified leads, cost per qualified lead) and one action.
- Month end: add the reconciliation to the business count.

## More traps

- Reading a Meta day over budget as a fault: a daily budget is an
  average, may run up to 75 per cent over on a day, and a week ending
  Saturday never passes 7 times it [S20904].
- Reading seven days when conversions lag longer.
- Changing three things at once and logging none.
- Reporting claimed results with no business-side count.

## Failure modes

- A review that lists metrics and decides nothing.
- Chasing last week's winner (regression to the mean).
- Letting a specialist's enthusiasm drive spend.
- Changing a budget on day two because day one was slow; a count
  alone misleads, so read cost per result against spend, and let
  the shift follow cost, not volume.

## Effort

Forty-five to ninety minutes per client per week.
