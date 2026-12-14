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
