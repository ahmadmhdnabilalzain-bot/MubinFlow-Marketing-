# Dashboard specification (`performance-dashboard`)

- Client: Tharwa Advisory (fictional)
- Version: v1, 2027-01-12
- Author: `marketing-analyst`
- Status: signed off
- Built from: `measurement-plan` v2
- Sign-off: `account-manager`, 2027-01-14

## Purpose and audience
- Audience: Hessa (managing partner), Arjun (business development), the
  Account Manager.
- Question: are we on pace for 25 qualified leads a month at no more than
  AED 900 each, and what waits in the 30 to 60 day pipeline? A qualified
  lead is a company with at least AED 3 million turnover that has booked
  a discovery call. Decision: where to put the next AED of media.
- Tool: Looker Studio over one prepared Google Sheet.

## Page map
Columns: page, question, top number, visuals in order, default range,
filters.
1. Outcome: on pace? Top number: qualified leads this month against 25.
   Visuals: pace line; cost per qualified lead (red above AED 900);
   discovery calls, proposals, won clients; weekly line against target.
   Range: this month. Filters: source.
2. Source: which source earns its spend? Top number: blended cost per
   qualified lead. Visuals: table by source (below). Range: last 90 days.
3. Cohort: how long is the cycle? Top number: share reaching a proposal in
   60 days. Visuals: lead month by days to call, proposal, signature.
4. Data health: can we trust it? Top number: hours since refresh.
Example data for page 2 (October, AED): LinkedIn ads spend 6,200, 41
leads, 7 qualified, 886 each; Google Search 3,800, 29, 5, 760; partner
posts 0, 6, 2; referral 0, 9, 5. Spend 10,000; qualified 19; blended 526;
paid only 10,000 over 12 = 833.

## Metric dictionary
Columns: metric (English / Arabic), definition link, formula, source,
format.
- Qualified leads / عملاء محتملون مؤهلون: the measurement pack's lead
  definitions; CRM stage "discovery call booked" with turnover band at
  least AED 3 million; count; CRM export; integer.
- Cost per qualified lead / تكلفة العميل المؤهل: measurement pack; SUM(spend)
  / SUM(qualified) by source, blended and paid only; sheet; AED, no
  decimals.
- Pace / وتيرة الإنجاز: qualified to date over days elapsed x days in the
  month, against 25; sheet; integer.

## Data model
Columns: source, connector, refresh route, freshness, join key, owner.
- Spend: ad platforms; scheduled pulls into the sheet; 12 hours; date and
  source; `marketing-analyst`.
- Leads: CRM weekly export into the leads tab; weekly; lead id and source;
  Arjun.
- Prepared sheet: one row per date and source; refresh every 15 minutes;
  `marketing-analyst`. No extract; blends avoided.

## Visual spec
Columns: visual, type, metric, dimension, colour rule, target line.
- Outcome trend: line; qualified leads; week; one accent colour; line at
  25 a month.
- Source ranking: sorted bars; cost per qualified lead; source; grey with
  red above AED 900; line at 900.
- Cohort: table; share reaching each stage; lead month; one colour scale.
- No pie charts. Annotations: campaign changes, the date the form added a
  turnover question, Ramadan weeks when lead flow slows. Status colours
  always with an icon.

## Interactivity and access
- Filters: source and date range; defaults this month; language toggle:
  yes (English and Arabic labels).
- View: Hessa, Arjun, `account-manager`; edit: `marketing-analyst`.
  Releasing a live link to Hessa is a person's release.
- Personal data: no company names or contact details; client names are
  confidential; cohort cells under 10 are merged.
  See [personal data](../frameworks/personal-data-reports.md).

## Quality rules
- Spend and unmapped-lead tolerances: the measurement pack's data-quality
  checklist. Tile red if the CRM export is older than 8 days.
- Qualified count must equal the CRM filter; red if not.

## Maintenance
- Refresh owner `marketing-analyst`; review monthly with the Account
  Manager; change log in the sheet's last tab; retire when the client
  moves to a warehouse view.

## Open items
| Item | Owner | Due |
|---|---|---|
| Add a turnover band field to the CRM export | Arjun | 2027-01-26 |
| Release of a live link to Hessa | `account-manager` | 2027-01-30 |

## Hand-off
| To | What they do next | By |
|---|---|---|
| `account-manager` | Decide on client access to the dashboard | 2027-01-30 |
| `performance-lead` | Use the source page weekly | 2027-01-21 |
