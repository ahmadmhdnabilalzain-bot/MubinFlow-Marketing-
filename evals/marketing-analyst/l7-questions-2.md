# Questions L7 part 2: marketing-analyst unit L7

Answer from the pack alone. Sources are dated 2026-12-13 and 2026-12-14.
Expert items are marked (expert). Selection items are marked (selection).

### Q22 (expert)
A client's checkout page is recorded by Clarity unmasked. Action?

Expected: Stop, keep default masking, mask forms and personal fields, wire
  consent first, and tell the Account Manager.

File: library/l7/clarity-setup.md Traps

### Q23
How many recordings before you read a pattern?

Expected: About 30 sessions filtered by a goal event, not one dramatic session.

File: library/l7/clarity-setup.md Reading

### Q24
What does the cookie setting do in Clarity?

Expected: With cookies off, multi-page sessions are not linked and consent
  must be passed in.

File: library/l7/clarity-setup.md Setup

### Q25 (expert)
A Looker blend shows AED 250 spend; the source says 150. Cause?

Expected: Fan-out: the right-hand table repeats a key, so left rows multiply;
  unique the key or aggregate first.

File: library/l7/looker-blends.md Check

### Q26
How many sources can one blend join?

Expected: Up to five.

File: library/l7/looker-blends.md Method

### Q27
Where does a blend live?

Expected: Inside one report; it cannot be shared across reports, but a copy
  keeps it.

File: library/l7/looker-blends.md Method

### Q28 (expert)
Why does the ecommerce pack lead with contribution?

Expected: ROAS on gross revenue hides returns, cost and fees; contribution
  after ad spend drives budget.

File: library/l7/ecommerce-reporting-pack.md Decision rule

### Q29
What must every revenue number in the shop report state?

Expected: Gross or net of returns, with or without VAT, and AED.

File: library/l7/ecommerce-reporting-pack.md

### Q30
What is the small-cell rule in reports?

Expected: Group cells under 10 people (judgment).

File: library/l7/report-data-protection.md Method

### Q31 (expert)
A client says a hashed email is anonymous. Reply?

Expected: It still singles a person out, so treat it as personal data: keep it
  out of reports and limit access.

File: library/l7/report-data-protection.md Traps

### Q32 (expert)
How do you describe the UAE data law in a report note?

Expected: As practice checked against the official source: Federal Decree-Law
  45 of 2021, in force 2 January 2022; no claim of compliance; what is not
  clear is left out.

File: library/l7/report-data-protection.md

### Q33 (selection)
Brief: a three-table client needs a monthly refresh. dbt, scheduled query or
  spreadsheet script?

Expected: Scheduled query if the data is in BigQuery; dbt needs setup a three-
  table client does not repay; a script suits under 50,000 rows with one
  owner.

File: library/l7/pipelines-and-scheduling.md Choosing

### Q34 (selection)
Brief: 400 MB of order CSVs, one analyst, no budget. BigQuery or DuckDB?

Expected: DuckDB: files in place, no cost or data move; BigQuery fits shared
  and scheduled data.

File: library/l7/duckdb-local-analysis.md Choosing

### Q35 (selection)
Brief: a clothing brand has 58 weeks of data and wants a budget split. Robyn,
  Meridian or regression?

Expected: Regression with ranges for two or three channels; Robyn and Meridian
  need two years and a test to calibrate; say it is indicative.

File: library/l7/mmm-run-guide.md Choosing

### Q36 (selection)
Brief: a one-tag site that never changes. GTM or a direct tag?

Expected: Direct tag: simpler; GTM fits several tags and changing plans.

File: library/l7/gtm-reference.md Choosing

### Q37 (selection)
Brief: Google Ads spend beside GA4 sessions for one report. Blend or BigQuery
  table?

Expected: Blend for one report; a joined BigQuery table if reused or tested;
  spreadsheet join for a one-off.

File: library/l7/looker-blends.md Choosing

### Q38 (selection)
Brief: shop with unknown margins wants a monthly report. Contribution or
  revenue-led?

Expected: Revenue-led with a note that contribution is unknown; contribution-
  led needs shared costs.

File: library/l7/ecommerce-reporting-pack.md Choosing

### Q39 (selection)
Brief: a client wants surveys on site plus recordings. Clarity or Hotjar?

Expected: Hotjar fits surveys but is paid and needs the owner; Clarity is free
  for recordings and heatmaps.

File: library/l7/clarity-setup.md Choosing

### Q40 (selection)
Brief: a question GA4 reports already answer. Export plus SQL or the interface?

Expected: The interface; the export fits custom paths, CRM joins and long
  history.

File: library/l7/bigquery-cost-and-schema.md Choosing

### Q41 (selection)
Brief: marketplace seller wants the monthly report. Shop pack or retail-media
  pack?

Expected: Retail-media measurement in the ecommerce pack, because the platform
  owns order data.

File: library/l7/playbook-ecommerce-report.md Choosing
