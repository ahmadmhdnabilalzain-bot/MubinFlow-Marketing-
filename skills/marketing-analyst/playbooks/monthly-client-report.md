# Playbook: write the monthly client report

## Trigger
Content package: once per period, 48 hours after the period ends,
compared with the period before the start. Ads management: a written
report each month beside the live dashboard. Lagged outcomes still open
are marked provisional.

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
4. **Compare fairly.** Run the case check in
   [tool limits](../frameworks/reporting-tool-limits.md) every month,
   first, and write it as its own finding ("run, no split rows" when
   clean). Run the users-are-not-additive check on every user
   figure; a summed user figure is relabelled or re-queried.
   Same-length windows, holiday-aligned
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
   Every next step on the page names us or the client and a date; a
   step missing either is struck out before hand-off. Done when no step lacks an
   owner or a date.
8. **Write the executive summary last,** five lines, in the language
   the client chose for the order (Arabic is natural Modern Standard
   Arabic, glossed in the file for review).
9. **Strip personal data** and check client confidentiality
   ([personal data](../frameworks/personal-data-reports.md)).
10. **Send to the Account Manager** with a cover note listing the
    three hardest questions the client may ask and your answers.
    Stop: the Analyst never sends the report to the client; only its
    client part is released. After the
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

## Escalations
A complaint or data matter in the task: read the task history first;
one already escalated is noted with its date, not repeated. Submit
`for-review` ([escalation record](../frameworks/escalation-record.md)).

## Quality gate
[Report review checklist](../checklists/report-review.md) passes; the
Account Manager has the cover note.

## Output
`client-report`, [template](../templates/client-report.md).

## Local profile section
Report only the metrics the Business Profile performance view shows
for the client (12 exist, names in [tool limits](
../frameworks/reporting-tool-limits.md), "Business Profile
performance"); a metric not shown is "not available", never 0.

## Failure modes
- Activity report: lists posts and spend without outcomes.
- Vanity lead: impressions or followers on page one.
- A corrected figure with no bridge: the client sees two numbers and
  no reason.
- Hidden definition change between months. Detect: metric dictionary
  diff against last month.

## Effort
Half a day per client per month once weekly work is in place.

## Methods from the reading record (read 2026-12-14)
1. **Executive summary as an inverted pyramid.** NN/G's rule: put the
   most important point first so a reader who stops after one
   sentence still has the main point, rank the rest by interest to the
   broadest reader, and front-load every heading and the first
   sentence of each paragraph [S14111]. Start point for the summary:
   line one is the headline against goal; line two the cause; line
   three the decision the client must make; four and five the risk
   and the next date. Depart when the client's board expects a fixed
   format; then keep the order inside it.
2. **Report is analytical, not operational.** NN/G separates
   dashboards for time-sensitive action from analytical ones for
   decision and thought, and says both must work at a glance on one
   screen [S14112]. A monthly report page is analytical: one question,
   one chart, one sentence. Trap: a page that mixes a live-monitoring
   tile with a month verdict.
3. **Encode with length and position.** People judge length and 2D
   position accurately and area poorly [S14112].
   Use sorted bars and lines for the numbers the client must compare;
   keep pies and bubbles out of the headline page ([chart choice](
   ../frameworks/chart-choice.md)).
4. **One bridge for any restated figure** (step 5a), as the first
   table of the cause section, not an appendix.
5. **Three hardest questions** in the cover note are written from the
   client's last three messages, not guessed.

## Decision rules
1. **Lock before writing.** No text is written until step 1 passes;
   a figure changed after drafting restarts the bridge.
2. **Length rule.** The summary stands alone; the body is eight to ten
   pages `[judgment]`; the appendix holds method, definitions and
   cuts that did not change a decision.
3. **Miss before win.** Where a goal is missed, the miss opens the
   summary, with the cause and the date of the fix.
4. **Name the unknown.** Every unexplained move is a line "not known,
   next check on <date>", never a story.
5. **Arabic summary** is written from the English facts by a writer,
   then run through the automated Arabic gate (no person); numbers are
   checked once in each
   language ([digits and bidi](../../uae-market/digits-and-bidi.md)).

## Traps
- A summary that opens with spend and impressions; open with the
  outcome and the goal.
- Comparing a Ramadan month with a non-Ramadan month unadjusted.
- Changing a metric definition between months without the diff.
- Promising next month's result in the recommendations; give a range
  and a decision date.
- Sending the report on, which is the Account Manager's step, not the
  analyst's (step 10).

## Choosing
- Written report with a summary: fits a monthly review with a story to
  tell; does not fit a client who only checks numbers daily, where a
  dashboard fits.
- Slide deck: fits a client who asks for slides to show inside their
  own team; a written report fits a client who forwards it; do not send
  both with different numbers.
- Short note and scorecard: fits a quiet month with no decision;
  a full report fits a month with a miss, a test result or a budget
  decision.
- Arabic and English twin summary: fits a client who chose both for the
  order; one language with a glossary fits a client who chose one.
Choose by what the client must decide and how they read, not by the
template length.

Sources: [S14111], [S14112].
