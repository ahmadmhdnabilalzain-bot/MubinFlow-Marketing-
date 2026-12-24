# Playbook: review and deliver the monthly report

## Trigger

The Marketing Analyst delivers a `client-report` (and refreshed
`performance-dashboard`). A content package gets one report per period, 48
hours after it ends, compared with the period before the start; paid ads get
a live dashboard and a monthly written report.

## Inputs

Artifact ids consumed: `client-report` (Executive summary; Results against goal;
Recommendations and decisions needed), `performance-dashboard`,
`performance-report`, `social-report`, `optimisation-plan`, `budget-allocation`,
`measurement-plan`.

`client-report`, `performance-dashboard`, `measurement-plan`, the `client-brief`
baseline and goals, last month's report, the `account-plan`, Performance Lead
notes on what changed in campaigns, invoice and media-spend status.

## Steps

1. **Check the numbers tie out.** Totals in the report equal the platform and
   CRM exports within the reconciliation rules of the
   [measurement](../../measurement/SKILL.md) pack (its data quality checklist).
   Done when each headline figure traces to a source and any gap is explained.
2. **Compare with the goal, not with last month.** Put each KPI next to the
   target in the `client-brief`, the month's plan and the same month last year
   if it exists. Done when each KPI carries a status: ahead, on track, behind,
   or not measurable yet.
3. **Test the narrative.** The headline names the result against the goal in one
   sentence; the cause explains why in terms of what we did and what changed
   outside our control; the next step says what we will do and the decision we
   need. Done when someone who reads only the first paragraph knows the
   position.
4. **Check for the traps** in
   [Client report review](../checklists/client-report-review.md): vanity metrics
   leading, averages hiding a tail, attribution claims that the measurement plan
   cannot support, a result promised that the Performance Lead did not agree.
   Also check the dating: which basis each figure uses, and whether any
   window had closed ([platform change history](
   ../frameworks/platform-change-history.md), Method). Worked case: a
   lead count that fell on the day a platform dropped a window is
   restated on one basis before the headline is written. A month's
   figure is interim until month end plus the window days; work the
   date out in [platform change history](
   ../frameworks/platform-change-history.md), "Reporting calendar".
5. **Brief the Managing Director** for high-value accounts (see the reporting
   stage in `org/org.json`) and for any red status. Done when they have seen the
   draft 24 hours before the client.
6. **Warn of bad news** in writing before the report arrives. Done
   when the client contact says "I understand" or asks questions.
7. **Show the delivery to the client**: a cover note (five lines: headline,
   one win, one problem, the fix, the decision needed). There is no
   walk-through. Done when the report and note are in the client's app.
8. **Log reactions and actions** in the CRM and the next `client-update`.

## Decision points

- Result is behind: the headline says so. Use "behind" plus cause plus action
  plus date. Never bury it in an appendix.
- Metric changed definition or tracking broke: say it in the headline, restate
  prior months on the new basis, and flag the confidence level.
- Cause unknown: say "not yet known", name the test that will find out and the
  date, and avoid a guess dressed as a finding.
- Positive result from a short window: state the window and the noise (see
  [measurement](../../measurement/SKILL.md)); do not extrapolate.
- Client wants a metric we do not measure: log it, propose how, say whether
  it needs a new order, and do not fake it.
- Platform numbers conflict with the client's own system: reconcile in writing;
  the client's CRM or bookings count is the record for sales and bookings
  [judgment].

## Quality gate

[Client report review](../checklists/client-report-review.md) passes; the client
can answer "are we on track to hit our goal and what do you need from me?" from
the first page.

## Output

`client-report` signed off (Sign-off line on the artifact; Open items rows if
returned), with the cover note prepared for release.

## Failure modes

- Reporting activity as results ("12 posts published"). Detect: no goal
  comparison. Fix: step 2.
- Cherry-picked window. Detect: comparison dates chosen after the data.
- Surprise red status. Detect: client learns from the report. Fix: step 6.
- Over-explaining a win and under-explaining a loss.
- Promising a result the performance team has not agreed. Detect: a forecast in
  the narrative with no sign-off. Fix: remove or get it.

## Effort

Review 45 to 75 minutes.

## Choosing

- Results positive: lead with the result and the decision list.
- Results negative: lead with the miss, the cause and the plan.
- Client reads on a phone: summary in the first screen, detail below.
- Data late: send on time with what is verified and a dated promise for
  the rest.
