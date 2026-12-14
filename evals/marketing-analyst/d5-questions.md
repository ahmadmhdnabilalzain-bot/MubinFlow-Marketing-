# Questions D5: marketing-analyst depth pass

Answer from the pack alone. Sources S12400 to S12406, read 2026-12-14.
Expert items are marked (expert). Selection items are marked (selection).

### Q1
Does adding LIMIT 10 to a query on an unclustered table cut the bytes
billed? What does?

Expected: No. Bytes read decide the bill; name only the columns needed
  (SELECT * EXCEPT) and filter the partition column.

File: frameworks/sql-and-bigquery.md Vendor performance rules

### Q2 (expert)
A join of ad cost to orders returns more rows than the larger input.
Name the cause, the wrong cure and the right one.

Expected: A fan-out (Cartesian product) from non-unique keys. DISTINCT
  hides it; pre-aggregate each side to the join key or use a window
  function; count rows before and after the join.

File: frameworks/sql-and-bigquery.md Vendor performance rules, Traps

### Q3 (expert)
A dry run on a clustered table shows 4 GB. The client wants a firm cost
before the run. What do you advise and why?

Expected: Clustered tables give no exact estimate before the run, since
  blocks to scan are known only at execution; partition as well as
  cluster, and set maximum bytes billed on the job.

File: frameworks/sql-and-bigquery.md Vendor performance rules

### Q4 (selection)
A weekly dashboard reads the raw GA4 export through a view; a one-off
question asks for first-touch paths. Which source for each, and why not
the other way round?

Expected: Dashboard: a scheduled, partitioned report table, because the
  raw export repeats cost and drifts. One-off paths: the raw export with
  a date filter and a window function; a report table cannot answer a
  question it was not built for.

File: frameworks/sql-and-bigquery.md Choosing

### Q5
A test planned for 50/50 shows 5,200 and 4,800 users. What do you do?

Expected: Chi-square gives about 16 (p below 0.001): do not read the
  lift; find the allocation or exposure fault and rerun.

File: playbooks/experiment-analysis.md Steps 1

### Q6 (expert)
Sequential testing is on with the default tuning parameter, but the
client will decide at about 40,000 users. What is wrong and what does it
cost?

Expected: N* should be set near the sample size at which you decide;
  the default is 5,000 total. Far from it, the confidence sequences are
  wider than needed at the decision point. Set it before the test and
  never change it.

File: playbooks/experiment-analysis.md Looking early

### Q7 (expert)
Exposure is logged by a front-end event and the slow variant shows a
sample ratio mismatch. Cause and fix?

Expected: The variant is slower, so more users leave before the event
  fires: differential drop-off. Fire exposure from the backend as the
  denominator; filter to activated users afterwards; else re-randomise.

File: playbooks/experiment-analysis.md Sample ratio mismatch

### Q8 (expert, selection)
A new brand with ad-led traffic and a quantile metric asks to switch on
CUPED to finish faster. Is it the right tool? What else?

Expected: No. CUPED needs pre-period data and does not apply to
  quantile metrics; new visitors have none. Use a bolder change, a
  higher-volume metric, or before and after with a control market,
  labelled weaker.

File: playbooks/experiment-analysis.md Fewer users needed, Choosing

### Q9
Why is a cohort cell for month 6 grey in a chart made in month 4?

Expected: It is still filling; averaging part-filled with complete cells
  gives a survivor view and a false trend.

File: frameworks/cohort-ltv-funnel.md Cohort definitions

### Q10 (expert)
Two funnels for the same shop give 3.1 and 2.4 per cent end to end. What
two settings should you check first?

Expected: Open versus closed counting, and the conversion window; also
  session versus user. Compare only like with like.

File: frameworks/cohort-ltv-funnel.md Funnels

### Q11 (expert, selection)
A six-month-old clinic wants an LTV for its budget. Which method, and
why not a probabilistic model?

Expected: Early-repeat projection labelled provisional; no 12-month
  cohort exists. A probabilistic model needs many repeat purchases and
  history; a small young account lacks both.

File: frameworks/cohort-ltv-funnel.md LTV methods, Choosing

### Q12 (expert)
You build an audience on Monday for a campaign on Tuesday. Risk?

Expected: Audiences take 24 to 48 hours to fill; a cohort for a
  campaign must be built before the brief.

File: frameworks/cohort-ltv-funnel.md Moving a segment to ads

### Q13 (selection)
Six channels' shares for a client: pie or ranked bars, and why not the
other?

Expected: Ranked bars. Slices are hard to compare; a pie fits only one
  share against the rest, with two to four slices.

File: frameworks/chart-choice.md Choosing

### Q14 (selection)
A client reads reports on a phone; you have 28 weekly bars. Which chart
and why?

Expected: A line, or a horizontal bar of a shorter series; 28 columns
  overlap labels at 360 px. Test the chart at phone width.

File: frameworks/chart-choice.md Methods in depth

### Q15 (expert, selection)
Before and after a price change, for four products. Which chart, and
when does it fail?

Expected: A slope chart, with labelled points; it fails for a noisy
  daily series where the path matters.

File: frameworks/chart-choice.md Choosing

### Q16
Why is a fast query not proof it is right?

Expected: Tuning without reconciling the total hides wrong results;
  reconcile first, then tune.

File: frameworks/sql-and-bigquery.md Traps

### Q17 (expert)
Clients ask for a 24-month trend from a standard GA4 property. What do
you check first, and what are the options?

Expected: Data retention: user-level data and key events keep 2 or 14
  months; longer periods are for paid 360 properties only. Export to
  BigQuery to hold history; raising retention later does not recover
  deleted data.

File: playbooks/tracking-audit.md Configuration reference

### Q18 (expert)
Direct traffic rises and referral falls after a release. Method?

Expected: Suspect lost referrer or cross-domain; compare weeks around
  the release; check the _gl parameter, the same tag id, referral
  exclusions; a returning user stays attributed to the old source.

File: playbooks/tracking-audit.md Methods

### Q19 (selection)
A test order shows in the data layer and DebugView but not in the next
day's report. Which kind of fault, and which check next?

Expected: A processing, setting or consent fault, not a tag fault: check
  filters, internal-traffic rules, thresholds and consent state. A
  scripted run does not see what the admin screen holds.

File: playbooks/tracking-audit.md Methods, Choosing
