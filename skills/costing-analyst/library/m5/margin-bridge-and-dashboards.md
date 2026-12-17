# Budget versus actual: the margin bridge and the dashboard

Verified: 2026-12-14

The Managing Director reads one page a month. It answers: did we
make the margin the price rule promised, and if not, which part?

## The one-page margin bridge

Start at the planned margin and walk to the actual margin through
the variance parts. All AED, with the USD in a column beside.

| Step | AED |
| --- | --- |
| Price (the owner's fixed price, no VAT) | 2,200.00 |
| Sheet cost | -439.89 |
| Planned margin (80.0%) | 1,760.11 |
| Volume | -30.00 |
| Yield | -25.00 |
| Rate | -15.11 |
| Usage | -10.00 |
| One-offs | 0.00 |
| Actual margin (76.4%) | 1,680.00 |

Actual cost 520.00; the parts add to 80.11, the gap between 520.00
and 439.89. Shown as a bar bridge, each step one bar from the
previous total, zero baseline, each labelled with its value; under
it three lines: cause, owner, next step. The figures here are
invented but add up; the method is the pack's
([variance split](../../frameworks/variance-split.md)).

## Reporting rules

1. One basis first: USD and AED, same month, same client, shared
   lines at their share.
2. Say the flag level: sheet x 1.2 [judgment]; amber from 1.1.
3. Never explain a variance with a word ("busy month"): name the
   part and the driver.
4. Report to the Managing Director; the owner decides what follows
   (a package change); the analyst never changes a price alone.

## Dashboard design

Free tools: a spreadsheet or a static page. Draw from the
dataviz rules in the shared skills: bars from zero, one colour
for the series and one for the flagged items, no pie, sorted by
variance, units in titles, text alternatives for each chart.
Panels, in this order:

1. Margin % this month against the planned 80% [judgment: the plan
   is the rule, not a target to defend].
2. Bridge for the worst client.
3. Run rate against sheet by client ([forecast](forecast-and-anomalies.md)).
4. Flags: anomalies and stale rates.

A dashboard with more than five panels is read for one and ignored.

## Traps

- A bridge in USD for a report in AED.
- Margin shown before cost basis is stated.
- Averages across clients hiding one client's loss.

## Choosing

- Bridge: fits the monthly report to the Managing Director.
  Dashboard: fits a daily look by operations; does not fit a
  decision, which needs the bridge's causes.
- Near alternative: a table of sheet and actual lines. Fine for
  an auditor; not chosen for a reader who needs causes.
