# Questions D22: marketing analyst depth pass, part 2

Answer from the pack alone. Sources S14114 to S14119, read 2026-12-14.
Expert items are marked (expert). Selection items are marked (selection).

### Q30
Define an engaged session in GA4 and the bounce rate.

Expected: over 10 seconds, or a key event, or two or more page or
  screen views; bounce rate is the share of sessions not engaged
  [S14114].

File: frameworks/retired-metrics.md Re-read

### Q31 (expert)
A client's board quotes "bounce under 40 per cent". Answer.

Expected: GA4 bounce is the complement of engagement rate, a
  different definition; judge by the page's key-event rate and the
  client's own history; keep both labelled for a quarter.

File: frameworks/retired-metrics.md How to answer

### Q32 (selection)
Which replaces "domain authority" as an organic target?

Expected: Search Console clicks and visibility; third-party scores are
  context only.

File: frameworks/retired-metrics.md Choosing

### Q33
Hold rates 0.54 and 0.52 on 2,000 views each. Is the gap proven, and
what sample would show it?

Expected: interval minus 0.011 to plus 0.051; unproven; about 9,800
  per variant.

File: frameworks/creative-test-reading.md Run and sourced

### Q34 (expert)
Why does Meta not recommend turning ad sets on and off to test?

Expected: uneven delivery and unreliable results; its A/B tool splits
  audiences so nobody sees both and uses equal budgets [S14115].

File: frameworks/creative-test-reading.md Run and sourced

### Q35 (selection)
Cross-platform creative question: platform A/B tool or something
else?

Expected: platform tools fit one platform; cross-platform needs
  separate reads per placement, never pooled.

File: frameworks/creative-test-reading.md Choosing

### Q36
RICE confidence scale and how this pack's scale differs.

Expected: RICE 100, 80, 50 per cent; the pack 0.3, 0.6, 0.9, wider
  because agency samples are thin; impact in AED and effort in days
  [S14116].

File: frameworks/insight-writing.md Ranking method

### Q37 (expert, selection)
Two actions only: score table or sentence? Why?

Expected: a written trade-off; scoring fits five or more and invites
  false precision from multiplied guesses.

File: frameworks/insight-writing.md Choosing

### Q38
Name three OWASP measures that map to analysis rules.

Expected: constrain the model; validate output format in code; least
  privilege; human approval; segregate untrusted content [S14117].

File: frameworks/llm-assisted-analysis.md Re-read

### Q39 (expert)
How do you test that a table summary obeys instructions in free text?

Expected: plant a harmless instruction in a test row and confirm the
  summary ignores it; row-count tie; reproduce-by-query.

File: frameworks/llm-assisted-analysis.md Methods

### Q40 (selection)
A client table holds names and phones and the terms forbid prompts:
model or no model?

Expected: no model on the raw table; aggregate or remove personal data
  first, or use code only.

File: frameworks/llm-assisted-analysis.md Choosing

### Q41
What does impression share estimate, and what does it exclude?

Expected: impressions over estimated eligible impressions; excludes
  search partners; a dash can mean too little data [S14118].

File: frameworks/opportunity-sizing.md Impression share

### Q42 (expert, selection)
Top-down says AED 90,000 a month, bottom-up AED 55,000. Which and why?

Expected: the lower binds (gap over 30 per cent); the gap is the first
  finding; never average.

File: frameworks/opportunity-sizing.md Decision rules 1

### Q43
GA4 limits that differ by account: how long may an Apps Script
trigger run in total per day on Workspace, and what is the single run
limit?

Expected: 6 hours a day on Workspace (90 minutes consumer); 6 minutes
  per execution [S14122].

File: playbooks/report-automation.md Script limits

### Q44 (expert)
Twelve clients, four sources each, 90 seconds per pull: can a consumer
account carry it?

Expected: 72 minutes of the 90-minute daily trigger budget leaves 18;
  no, use Workspace or a warehouse scheduler.

File: playbooks/report-automation.md Script limits

### Q45 (selection)
One client, simple weekly PDF digest, no logic: scheduler?

Expected: Looker Studio schedule; Apps Script or warehouse jobs for
  logic or many clients.

File: playbooks/report-automation.md Choosing

### Q46
What is the maximum a Google Ads campaign can spend in a day against
its average daily budget, and the monthly limit?

Expected: two times the daily budget for most campaigns; 30.4 times
  the daily budget a month [S14119].

File: playbooks/forecast-and-pacing.md Pacing

### Q47 (expert)
Day 12 of 30: 190 jobs against a goal of 520, and the first 12 days
usually carry 36 per cent. On pace?

Expected: shaped target 187, so 102 per cent of pace; the straight
  line (208) would wrongly show 91 per cent.

File: playbooks/forecast-and-pacing.md Pacing

### Q48 (selection)
Retail shop with Ramadan peaks and a young account with four months of
data: shaped or straight pace?

Expected: shaped needs a year of history; retail with history shaped,
  the young account straight and labelled.

File: playbooks/forecast-and-pacing.md Choosing

### Q49
A scheduled BigQuery query runs at 02:00 GST. What is its run date and
what does it do to a "yesterday" filter?

Expected: it runs at 22:00 UTC the previous day, run_date is the
  previous UTC date, so the filter shifts a day; use an explicit
  Asia/Dubai date [S14120].

File: playbooks/data-collection.md Time and money

### Q50 (expert, selection)
Join of daily spend rows to orders doubles revenue. Cause and fix?

Expected: fan-out (many orders to one spend row); aggregate orders to
  the spend grain before joining; check counts before and after.

File: playbooks/data-collection.md Decision rules 1

### Q51
A rule catches 90 per cent of faults and false-fires on 5 per cent of
healthy days. With 1 fault in 1,000 days, what share of alerts is
false?

Expected: about 98 per cent.

File: playbooks/anomaly-alerts.md Base rate

### Q52 (expert, selection)
GA4 "has anomaly" or hard rules for spend?

Expected: hard rules for spend (explainable, never miss the big
  fault); "has anomaly" as a second opinion since its method is not
  shown [S14121].

File: playbooks/anomaly-alerts.md Choosing

### Q53
How is a recurring correction defined in the learning log?

Expected: two or more sources in the month or across months, counted
  once per source; once is the watch list [S14123].

File: playbooks/monthly-learning-log.md Methods 1

### Q54 (expert, selection)
A cheap reversible change with a single-run winner: adopt or repeat?

Expected: adopt if the test is clean and the effect large; otherwise
  repeat; costly changes always repeat.

File: playbooks/monthly-learning-log.md Choosing

### Q55
What is the Meridian default max_lag and the advised range for
geometric decay?

Expected: default 8; geometric 2 to 10 periods, binomial 4 to 20
  [S14124][S14125].

File: frameworks/mix-model-spec.md Meridian settings

### Q56 (expert)
Why not report "8 weeks of carry-over" as a fact about a channel?

Expected: it is the default truncation; large lags are poorly
  estimated and raise variance; compare 4 and 8 and report both.

File: frameworks/mix-model-spec.md Decision rules 2

### Q57 (selection)
Two years of weekly national data, two channels: model or test?

Expected: a test ladder (geo holdout); a model needs geo detail or
  longer, richer data and test priors.

File: frameworks/mix-model-spec.md Choosing

### Q58
What does GA4 data redaction do and not do?

Expected: removes email addresses on a best-effort basis and listed
  query parameters on web streams; it is a net, so fix the URLs
  [S14126].

File: frameworks/personal-data-reports.md Re-read

### Q59 (expert)
A breakdown by area, age band and job type has a cell of 3. Action?

Expected: merge under 10 into "other" or drop a dimension; also check
  the table behind the chart.

File: frameworks/personal-data-reports.md Methods 1

### Q60 (selection)
Hashed key or screen share of names to join two systems?

Expected: hashed or internal key joined in the warehouse; report holds
  counts only; never names in a shared sheet.

File: frameworks/personal-data-reports.md Choosing

### Q61
What happens in GA4 when purchases are sent with an empty transaction
ID?

Expected: all purchase events with the empty ID are deduplicated into
  one, so counts and revenue are too low [S14127].

File: frameworks/data-quality-checks.md Test 8

### Q62 (expert)
Distinct transaction IDs 3,980 against 4,310 store orders. Reading?

Expected: over-removal or missing events (empty or static IDs, consent
  loss); check empty-ID rows and the consent signature before blaming
  tags.

File: frameworks/data-quality-checks.md Test 8

### Q63 (selection)
Reconciliation within tolerance but daily pattern off: pass?

Expected: not a clean pass; offsetting errors; check the daily pattern
  before release.

File: frameworks/data-quality-checks.md Traps
