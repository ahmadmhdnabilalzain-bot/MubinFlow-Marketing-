# Playbook: write the monthly client report

## Trigger
Working day three to five of the month (as the plan says), after the
month's lagged outcomes have mostly landed.

## Inputs
Four weekly `performance-report`s, the month's clean table, `paid-report`,
`ranking-report`, `social-report`, `lifecycle-report`, `task-log`,
the goal in `measurement-plan`,
the previous `client-report`, the Account Manager's notes on the
client's mood and questions.

## Steps
1. **Lock the month.** Re-pull the full month; re-run data health.
   Done when totals match the dashboard within tolerance.
2. **Score against goal.** Actual, gap, pace to the quarter or
   deadline, in AED and units. Done when the headline is one sentence
   a client can repeat.
3. **Choose the story.** Pick the two or three insights that change a
   decision. Cut the rest to the appendix. Done when each insight
   passes: would the client act differently knowing this.
4. **Compare fairly.** Same-length windows, holiday-aligned
   ([baselines](../frameworks/baselines-seasonality.md)); say so in
   the report. Done when no comparison crosses Ramadan or Eid
   unadjusted.
5. **Explain causes honestly.** Separate what we did, what the market
   did and what we do not know. Done when unknowns are named.
5a. **Bridge from the figure quoted before.** When a figure differs
   from the one quoted before (a corrected month, a restated total),
   show a bridge from the figure quoted before: the figure quoted,
   each cause as its own line with its effect in the same unit, the
   new figure. One basis throughout (with or without VAT, one
   window, one source); a cause not yet sized is a line marked "Not
   known:" with the date it will be. Done when the lines sum to the
   new figure. Worked:
   [Dibba Cove Hotel](../examples/report-bridge-dibba.md).
6. **Report tests and misses.** Include nulls and failures with the
   learning. Done when every miss has a next step.
7. **Rank next-month recommendations** with cost, expected effect and
   a decision date. Done when the client's decisions are explicit.
   Every next step on the page has a role and a date; a step missing
   either is struck out before hand-off. Done when no step lacks an
   owner or a date.
8. **Write the executive summary last,** five lines, then the Arabic
   summary if the client reads Arabic (natural Modern Standard
   Arabic, glossed in the file for review).
9. **Strip personal data** and check client confidentiality
   ([personal data](../frameworks/personal-data-reports.md)).
10. **Send to the Account Manager** with a cover note listing the
    three hardest questions the client may ask and your answers.
    Stop: the Analyst never sends the report to the client. After the
    Account Manager signs off, the Managing Director reviews it before
    it goes out.

## Decision points
- **Budget cut.** Send the Account Manager a written notice: what
  stops, from when, and what it will not measure. Never imply the
  report still covers a stopped channel.
- **Bad month.** Lead with the number, then cause and plan. Never bury
  a miss in the appendix.
- **Good month by luck.** If the lift comes from a holiday or one
  large order, say so and give the underlying rate.
- **Client disputes a number.** Offer the reconciliation (platform,
  analytics, CRM) rather than defending one source.
- **Report length.** Eight to ten pages plus appendix `[judgment]`;
  the summary must stand alone.

## Quality gate
[Report review checklist](../checklists/report-review.md) passes; the
Account Manager has the cover note.

## Output
`client-report`, [template](../templates/client-report.md).

## Failure modes
- Activity report: lists posts and spend without outcomes.
- Vanity lead: impressions or followers on page one.
- A corrected figure with no bridge: the client sees two numbers and
  no reason.
- Hidden definition change between months. Detect: metric dictionary
  diff against last month.

## Effort
Half a day per client per month once weekly work is in place.
