# Dashboard specification (`performance-dashboard`)

- Client: Tharwa Advisory (fictional)
- Version: v1, 2027-01-12
- Author: `marketing-analyst`
- Status: signed off
- Built from: `measurement-plan` v2
- Sign-off: `account-manager`, 2027-01-14

## Purpose and audience
- Audience: Hessa (managing partner), Arjun (business development),
  `account-manager`.
- Questions and decisions, per page: page 1, are we on pace for 25
  qualified leads a month at no more than AED 900 each (decision: keep or
  change the monthly media plan); page 2, which source earns its spend
  (decision: where the next AED 1,000 goes); page 3, how long is the
  cycle (decision: when to expect revenue); page 4, can we trust the
  numbers (decision: whether to act on pages 1 to 3).
- Tool: Looker Studio over one prepared Google Sheet.
- Terms: qualified lead = a company with at least AED 3 million turnover
  that has booked a discovery call.

## Page map
Each page: question; top number; visuals in order; default range; filters.
1. Outcome: on pace? Top number: qualified leads this month against 25.
   Visuals: pace line; cost per qualified lead (red above AED 900);
   discovery calls, proposals, won clients; weekly line against target.
   Default range: this month. Filters: source.
2. Source: which source earns its spend? Top number: blended cost per
   qualified lead. Visuals: table by source (sample data below).
   Default range: last 90 days. Filters: source, month.
3. Cohort: how long is the cycle? Top number: share reaching a proposal in
   60 days. Visuals: lead month by days to call, proposal, signature.
   Default range: last 12 months. Filters: source.
4. Data health: can we trust it? Top number: hours since refresh. Visuals:
   reconciliation tiles. Default range: last 7 days. Filters: none.
- Sample data: page 2 for 2026-10 (AED): LinkedIn ads spend 6,200, 41
  leads, 7 qualified, 886 each; Google Search 3,800, 29, 5, 760; partner
  posts 0, 6, 2; referral 0, 9, 5. Spend 10,000; qualified 19; blended
  526; paid only 10,000 over 12 = 833.

## Metric dictionary
Each metric (English / Arabic): definition link; formula; source; format;
comparison basis.
- Qualified leads / عملاء محتملون مؤهلون: the measurement pack's lead
  definitions; count of CRM stage "discovery call booked" with turnover
  band at least AED 3 million; CRM export; integer; against 25 a month.
- Cost per qualified lead / تكلفة العميل المؤهل: measurement pack; SUM(spend)
  / SUM(qualified), blended and paid only; sheet; AED, no decimals;
  against AED 900.
- Pace / وتيرة الإنجاز: measurement pack; qualified to date over days
  elapsed x days in the month; sheet; integer; against 25.

## Data model
Each source: connector; refresh route; freshness; join key; owner.
- Spend: ad platform connectors; scheduled pulls into the sheet; 12 hours;
  date and source; `marketing-analyst`.
- Leads: CRM weekly export into the leads tab; weekly; lead id and source;
  Arjun (business development).
- Prepared sheet: one row per date and source; sheet connector; refresh
  every 15 minutes; date and source; `marketing-analyst`.
- Live, not extract; blends avoided; the sheet holds under 5 million cells.

## Visual spec
Each visual: type; metric; dimension; colour rule; target line.
- Outcome trend: line; qualified leads; week; one accent colour; line at
  25 a month. Reason: shows pace against target.
- Source ranking: sorted bars; cost per qualified lead; source; grey, red
  above AED 900; line at AED 900. Reason: ranks sources by cost.
- Cohort: table; share reaching each stage; lead month; one colour scale;
  target line Not applicable: the cohort has no target. Reason: shows
  cycle length.
- No pie charts. Annotations: campaign changes, the date the form added a
  turnover question, Ramadan weeks when lead flow slows. Status colours
  always with an icon.

## Interactivity and access
- Filters: source and date range; defaults this month; language toggle:
  yes (English and Arabic labels).
- View: Hessa (managing partner), Arjun (business development),
  `account-manager`; edit: `marketing-analyst`. A live link to Hessa is the
  client's release (release level, LEDGER 4a).
- Personal data: no company names or contact details; client names are
  confidential; cohort cells under 10 companies are merged.
  See [personal data](../frameworks/personal-data-reports.md).

## Quality rules
- Reconciliation: spend to each ad platform and leads to the CRM, within
  the tolerances in the measurement pack's data-quality checklist; the
  tile turns red outside them.
- Health tile "CRM freshness": red when the export is older than 8 days.
- Health tile "Qualified match": red when the qualified count differs from
  the CRM filter.
- Health tile "Spend reconciliation": red outside the tolerance above.

## Maintenance
- Refresh owner `marketing-analyst`; review monthly with `account-manager`
  on the first Tuesday; change log in the sheet's last tab; retire when
  the client moves to a warehouse view.

## Open items
| Item | Owner | Due |
|---|---|---|
| Turnover band in the CRM export | Arjun (business development) | 2027-01-26 |
| Release of a live link to Hessa | `account-manager` | 2027-01-30 |

## Hand-off
| To | What they do next | By |
|---|---|---|
| `account-manager` | Decide on client access to the dashboard | 2027-01-30 |
| `performance-lead` | Use the source page weekly | 2027-01-21 |
