# Questions D22: marketing analyst depth pass

Answer from the pack alone. Sources S14100 to S14102, read 2026-12-14.
Expert items are marked (expert). Selection items are marked (selection).

### Q1
A blended cost per booked job rose while each city's cost barely moved.
Which two effects does the bridge split, and what must you state beside
the numbers?

Expected: rate effect (within segment) and mix effect; which period's
  shares weight the rate term, because the split moves with it.

File: frameworks/analysis-traps.md Decision rules 4

### Q2 (expert)
A client asks you to slice an email test by "users who opened" to find
the real lift. What is wrong and what do you do?

Expected: opening is caused by the email, so it is a mediator;
  conditioning on it hides part of the effect. Report the net effect
  of the whole assigned group [S14100].

File: frameworks/analysis-traps.md Decision rules 3

### Q3 (expert, selection)
Pooled data say a campaign lowered conversion; split by city it raised
it in both. Which view do you report?

Expected: the data cannot say; write how the city relates to the action.
  City exists before the action (confounder or mix), so within-city
  rates plus a mix bridge. If the split variable were caused by the
  action, the pooled view would stand [S14100].

File: frameworks/analysis-traps.md Decision rules 1 to 3

### Q4
What is the limit on an event name, and what happens to a key event
whose name is longer?

Expected: 40 characters; over 40 it loses its appended suffix and is
  not reported as a key event [S14101].

File: frameworks/analytics-data-model.md Limits re-read

### Q5 (expert)
A long Arabic product title is sent as a parameter and the value is
cut. Why, and what is the fix?

Expected: parameter values are capped at 100 characters (page_title
  300), and the count is by encoded length, the same for Arabic. Send a
  short product id and join in BigQuery or a sheet.

File: frameworks/analytics-data-model.md Decision rules 3

### Q6 (selection)
A client wants the monthly revenue figure to reconcile with their
accounts. Standard report, exploration or BigQuery?

Expected: standard report for the total; BigQuery for row-level
  audit; not an exploration, because sampling and thresholds can change
  it.

File: frameworks/analytics-data-model.md Choosing

### Q7
How old must the newest day in a Monday report be before it goes into
a verdict?

Expected: at least 48 hours; processing can take 24 to 48 hours; show
  the two newest days hatched [S14102].

File: playbooks/weekly-analysis.md Settled rules 1

### Q8 (expert)
Last week's printed conversions were 212; after revision they are 231.
How do you handle it in this week's report?

Expected: compare against the revised figure; print "was 212, now 231"
  once in the header; do not overwrite silently.

File: playbooks/weekly-analysis.md Settled rules 2

### Q9 (selection)
A client with eight bookings a week asks for a weekly verdict report.
What cadence and view do you propose and why not weekly verdicts?

Expected: fortnightly or monthly with a rolling four-week view; one
  booking is a 12 per cent swing, so weekly verdicts chase noise.

File: playbooks/weekly-analysis.md Choosing
