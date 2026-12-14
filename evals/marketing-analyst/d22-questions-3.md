# Questions D22: marketing analyst depth pass, part 3

Answer from the pack alone. Sources S14128 to S14130, read 2026-12-14.
Expert items are marked (expert). Selection items are marked (selection).

### Q64
What goes first in an hourly incident note, and why?

Expected: the order-system anchor, since it says whether demand held
  before any platform figure.

File: frameworks/incident-note-format.md How to fill it

### Q65 (expert)
A note reads "the developer broke the tag". Rewrite it.

Expected: blameless: "the tag stopped firing at 14:10 after release
  R12"; name contributing causes, not people [S14128].

File: frameworks/incident-note-format.md Decision rules 3

### Q66 (selection)
A slow tracking fault found in a monthly audit: hourly note or log
line?

Expected: log line or daily note; hourly fits an active fault with
  money at risk per hour.

File: frameworks/incident-note-format.md Choosing

### Q67
Break-even ROAS for a 40 per cent margin?

Expected: 1 / 0.4 = 2.5.

File: frameworks/staged-budget-format.md How to fill

### Q68 (expert)
12 orders from 1,500 clicks on AED 3,000. What can you say?

Expected: rate 0.41 to 1.39 per cent; cost per order about AED 144 to
  484; unproven either side of break-even; do not quote a point.

File: frameworks/staged-budget-format.md How to fill 2

### Q69 (selection)
Unproven channel, AED 20,000 budget: staged release or a flat plan?

Expected: staged, with gates stated as interval limits before the
  stage; a flat plan fits a proven channel.

File: frameworks/staged-budget-format.md Choosing

### Q70
How does the report-completeness check find a missing KPI?

Expected: a script compares the brief's KPI list with the report's
  rows and prints KPIs with no row (and rows with no KPI).

File: frameworks/report-completeness.md Methods 1

### Q71 (expert)
Spend is 6 per cent under plan; the plan tolerance is 10 per cent. Which
word is allowed?

Expected: "behind plan by AED x (6 per cent)" is the stated form; "on
  track" only inside the plan's tolerance, and say the gap anyway.

File: frameworks/report-completeness.md Methods 2

### Q72 (selection)
One emirate, one KPI, a retainer: full KPI-by-line table or a strip?

Expected: a KPI strip with the pacing line; the table fits several
  lines or emirates.

File: frameworks/report-completeness.md Choosing

### Q73
Two readers label 95 mentions; raw agreement is 77 per cent and kappa
0.62. Read it.

Expected: substantial but not strong; below the 80 per cent line so
  fix word lists and relabel; report both numbers [S14130].

File: frameworks/brand-perception-tracking.md Agreement check

### Q74 (expert)
Why can kappa be low when raw agreement is high?

Expected: when one label is very common the chance agreement is high;
  kappa depends on prevalence and number of codes [S14130].

File: frameworks/brand-perception-tracking.md Agreement check

### Q75 (selection)
A small brand with 60 mentions a quarter: word-count scales or a
survey?

Expected: a survey item set; word-count scales need hundreds of
  mentions for a stable score.

File: frameworks/brand-perception-tracking.md Choosing

### Q76
What cell limit does Google Sheets have, and what is the Connected
Sheets extract limit?

Expected: 20 million cells or 100 MB; extracts up to 500,000 rows or 5
  million cells; pivots over up to 200,000 rows [S14131].

File: frameworks/spreadsheet-methods.md Limits re-read

### Q77 (expert)
A raw event export of one million rows by 15 columns: sheet?

Expected: 15 million cells, near the limit and slow; use the warehouse
  and a Connected Sheets pivot.

File: frameworks/spreadsheet-methods.md Method checks 1

### Q78 (selection)
Exploring a cut versus a fixed monthly report table: pivot or SUMIFS?

Expected: pivot for exploring; SUMIFS for a report that must stay fixed.

File: frameworks/spreadsheet-methods.md Choosing

### Q79
Ten orders: nine near AED 110 and one of AED 3,000. What does the
z-score say and what does the modified z say?

Expected: z about 2.85 (masked by the outlier); modified z (median,
  MAD) about 169 [S14132].

File: frameworks/data-cleaning-decisions.md Outliers

### Q80 (expert)
The AED 3,000 order is a real corporate order. What do you do?

Expected: keep in totals; show median and a trimmed view beside the
  mean; log the label "real extreme".

File: frameworks/data-cleaning-decisions.md Decision rules 3

### Q81 (selection)
Skewed order values on a small sample: plain z-score or modified z?

Expected: modified z (median and MAD); plain z fits large symmetric
  series.

File: frameworks/data-cleaning-decisions.md Choosing

### Q82
State the two key assumptions of CausalImpact.

Expected: controls not affected by the intervention; the control to
  treated relationship stays stable after the pre-period [S14133].

File: library/g7/playbook-causal-readout.md Settings and a run

### Q83 (expert)
DiD gives +14.9 orders a week on one control city. What do you add?

Expected: one control is weak; show pre-trend plot, placebo, sensitivity
  range across control sets and windows; wording "associated with" until
  the gate passes.

File: library/g7/playbook-causal-readout.md Decision rules

### Q84 (selection)
One treated emirate, five untouched controls, 40 pre-weeks: DiD,
CausalImpact or a test?

Expected: CausalImpact or synthetic control fits one treated unit with
  several controls; a test is better if it can still run.

File: library/g7/playbook-causal-readout.md Choosing

### Q85
Five cut p-values 0.004, 0.013, 0.021, 0.04, 0.20: how many survive
Holm at 0.05?

Expected: one (0.004 against 0.01); 0.013 is above 0.0125, so stop
  [S14134].

File: library/g7/playbook-statistics-readout.md Run

### Q86 (expert, selection)
Screening 60 segments for leads to test: Holm or Benjamini-Hochberg?

Expected: Benjamini-Hochberg (false discovery rate) for screening many
  cuts; Holm for a few planned costly claims.

File: library/g7/playbook-statistics-readout.md Choosing

### Q87
How many per group are needed to see 2 to 3 per cent response?

Expected: about 3,800 per group; a 2,000 holdout cannot show it.

File: library/g7/playbook-customer-analytics.md Holdout size

### Q88 (expert, selection)
Score used to rank a fixed contact list versus to compute profit per
contact: calibration needed?

Expected: rank only needs discrimination; profit per contact needs
  calibrated probabilities [S14135].

File: library/g7/playbook-customer-analytics.md Choosing

### Q89
What does Google's user-based Conversion Lift require, and what happens
to a long-lag study under 14 days?

Expected: at least 1,000 observed conversions a month and a minimum
  campaign budget of USD 5,000; can lose up to 17 per cent of absolute
  lift [S14137].

File: playbooks/measurement-method.md Platform lift thresholds

### Q90 (expert)
A client with 300 conversions a month asks for a platform lift study.
Reply.

Expected: below the floor; use a holdout or on-off test, or an honest
  "not shown"; do not promise the platform study.

File: playbooks/measurement-method.md Decision rules 1

### Q91 (selection)
Several channels, two years of weekly data, geo detail: lift tool, geo
test or mix model?

Expected: mix model fits several channels with history; a geo test
  answers one channel question.

File: playbooks/measurement-method.md Choosing

### Q92
What does the Key events page say about Ads conversions and standard
reports?

Expected: Ads conversions can be created from key events for the same
  counts, but appear in the Advertising section, not standard reports
  [S14136].

File: playbooks/measurement-plan.md Key events

### Q93 (expert)
Two conversion actions count the same sale in Ads. Fix?

Expected: one source of truth for bidding; remove or set one to
  secondary; document in the plan.

File: playbooks/measurement-plan.md Traps

### Q94 (selection)
Phone-led clinic: primary outcome web event or CRM stage?

Expected: CRM stage with a lead source field; web events alone
  undercount.

File: playbooks/measurement-plan.md Choosing

### Q95
A lift study ran 10 days with a long conversion lag. Which rung?

Expected: it did not meet its recommended run; treat as rung 3 or 4
  and write "associated with" unless the floor was met [S14137].

File: playbooks/effectiveness-case.md Methods 1

### Q96 (expert, selection)
Award entry: before and after alone or with a control?

Expected: with a control or a test; rung 4 alone is "associated with"
  and weak for an award; client releases the entry.

File: playbooks/effectiveness-case.md Choosing
