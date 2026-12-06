# Dashboard specification (`performance-dashboard`)

- Client: Tharwa Advisory (fictional)
- Version: v1, 2027-01-12
- Author: `marketing-analyst`
- Status: in review
- Built from: `measurement-plan` v2
- Sign-off: `account-manager`, pending

Audience: Hessa (managing partner), Arjun (business development), the
Account Manager. Build tool: Looker Studio over one prepared Google
Sheet.

## 1. Purpose
Answer weekly: are we on pace for 25 qualified leads a month at no more
than AED 900 each, and what is waiting in the 30 to 60 day pipeline?
A qualified lead is a company with at least AED 3 million turnover that
has booked a discovery call.

## 2. Pages
1. **Outcome.** Top number: qualified leads this month against 25, with
   pace line. Tiles: cost per qualified lead (red above AED 900),
   discovery calls booked, proposals sent, won clients. Chart: weekly
   qualified leads, line with target.
2. **Source.** Table of source (LinkedIn ads, partner posts, Google
   Search, referral, direct) by qualified leads, spend, cost per
   qualified lead. Referral leads shown with spend zero.
3. **Cohort.** Rows: lead month. Columns: share reaching discovery call,
   proposal, signature within 30, 60, 90 days. Shows the sales cycle.
4. **Data health.** Last refresh GST, spend reconciliation, rows
   unmapped to a source, CRM leads missing turnover.

## 3. Example data table (October)
| Source | Spend (AED) | Leads | Qualified | Cost per qualified |
|---|---|---|---|---|
| LinkedIn ads | 6,200 | 41 | 7 | 886 |
| Google Search | 3,800 | 29 | 5 | 760 |
| Partner posts | 0 | 6 | 2 | 0 |
| Referral | 0 | 9 | 5 | 0 |
Spend total AED 10,000; qualified leads 19; blended cost AED 526; paid
only: 10,000 over 12 = AED 833.

## 4. Metric dictionary (extract)
- Qualified lead (ar: عميل محتمل مؤهل): CRM stage "discovery call
  booked" with turnover band at or above AED 3 million.
- Cost per qualified lead: SUM(spend) / SUM(qualified), by source;
  blended and paid-only both shown.
- Pace: qualified leads to date divided by days elapsed x days in
  month, against 25.

## 5. Data model
Prepared sheet, one row per date and source; CRM export weekly into the
leads tab; spend from the API pulls. Extract mode off, sheet refresh 15
minutes, ad connectors 12 hours. Owner: Analyst.

## 6. Visual rules
Line for trend; sorted bars for source; table for cohort with a single
colour scale. No pie. Annotations: campaign changes, the date the
website form added a turnover question, and Ramadan weeks, when lead
flow slows. Status colours always with an icon.

## 7. Access and personal data
Named access for Hessa, Arjun, the Account Manager. No company names or
contact details on any page; client names are confidential, and cohort
cells under 10 are merged. See
[personal data](../frameworks/personal-data-reports.md).

## 8. Quality rules
Spend and unmapped-lead tolerances from the measurement pack's
data-quality checklist; flag red if the CRM export is older than 8 days;
qualified count must equal the CRM filter.

## 9. Maintenance
Review monthly with the Account Manager; change log in the sheet.

## Open items
| Item | Owner | Due |
|---|---|---|
| Add a turnover band field to the CRM export | Arjun | week 2 |
| Release of a live link to Hessa | Account Manager | week 3 |

## Hand-off
| To | What they do next | By |
|---|---|---|
| `account-manager` | Sign off the specification | week 2 |
| `performance-lead` | Use the source page weekly | week 3 |
