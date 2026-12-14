# Playbook: collect and join data

## Trigger
Any analysis needing more than one source: ads, analytics, CRM,
e-commerce, email, social, call logs.

## Inputs
`measurement-plan` section 6, platform exports or API access,
`paid-media-plan` (campaign structure), `email-campaign` and
`lifecycle-map` (flow names), `publishing-log` (post ids), the
reporting APIs framework: [reporting APIs](../frameworks/reporting-apis.md).

## Steps
1. **Fix the grain.** Decide one row = one day by campaign (or day by
   channel). Done when every source can be aggregated to it.
2. **Pull each source for the same dates**, with its attribution
   setting and conversion-time basis recorded. Done when each extract
   has a header block: source, account, date range, pulled at, setting.
2a. **After any GA4 upload, read the check.** Open Admin, Data
   import, the source's row: cost, item and custom event imports show
   "% imported" and "Match rate"; user and event imports show neither
   ([tool limits](../frameworks/reporting-tool-limits.md), "Facts
   held in the shared packs"). Done when the figure is quoted with
   its label.
3. **Normalise time.** Convert everything to Gulf Standard Time (UTC+4,
   no daylight saving) [S47]. Check each platform's account time zone;
   a mismatch shifts late-evening orders to the next day. Done when
   a known order lands on the same date in every source.
4. **Normalise money.** Convert to AED. The dirham is pegged to the US
   dollar at 3.6725 [S201] (Central Bank of the UAE, updated 10 Dec
   2026), so convert dollar-billed spend at that rate and state it.
   Done when each cost column is AED, tax treatment stated (spend ex
   or inc VAT).
5. **Standardise keys.** Lower-case campaign names, trim, map to the
   plan's UTM register. Done when unmapped spend is within the
   data-quality checklist's tolerance.
6. **De-duplicate.** The same sale appears in analytics, each ad
   platform and the store. Never add platform conversions together.
   Pick one source per question and keep others as comparison columns.
   Done when no total sums two platforms' conversions.
7. **Join, then reconcile.** Join on date and campaign key. Sum spend
   and outcomes before and after; they must match the sources within the
   checklist's tolerance. Done when the check cell is green.
8. **Version the extract.** Save raw files unchanged, keep the cleaned
   table separate. Done when the raw file is recoverable.

## Decision points
- **API or export.** Use an API or connector when the pull recurs weekly
  or more; use a manual export for one-off deep dives.
- **Conversion lag.** Recent days are incomplete. Mark the last 3 to 7
  days provisional `[judgment]` for lead or purchase outcomes with lag;
  never compare a provisional week with a complete one.
- **Missing key.** If campaign names cannot be mapped, report at the
  channel level and log the mapping gap.

## No access
When asked to measure without data access, work from what you can see:
public data (the site, public posts and ads, store listings) and
exports the client sends. State the limits (no conversions, no spend
truth, no audience data) and write each figure as an estimate. Add a
log line: "what I could not see and why". Ask the Account Manager for
the access in the same note; nothing waits for a person.

## Quality gate
Spend in the joined table equals platform spend; outcomes equal the
chosen source's totals; currency, time zone and attribution basis are
stated on the table.

## Output
A clean table for the dashboard or analysis, plus its header block.

## Failure modes
- Summing platform-reported conversions. Detect: total outcomes exceed
  orders or CRM leads.
- Mixed conversion-time and click-time bases. Detect: totals shift when
  you re-pull the same week later.
- Partial last day. Detect: today's row is low; drop it.

## Effort
Two hours for the first build; minutes once automated.

## Time and money settings re-read 2026-12-14
- **Warehouse time is UTC.** BigQuery converts a scheduled time to UTC,
  not affected by daylight saving, and the `@run_time` and `@run_date`
  parameters are in UTC [S14120]. Gulf Standard Time is UTC plus 4, so
  a job set for 02:00 GST runs at 22:00 UTC the day before, and its
  `@run_date` is yesterday's date. A "yesterday" filter built on
  `@run_date` then pulls the day before yesterday in Gulf terms.
  Rule: derive the Gulf date in the query with an explicit time zone
  (`DATE(ts, 'Asia/Dubai')`), never from `@run_date`.
- **Peg.** The file's dirham peg of 3.6725 to the dollar rests on the
  central bank source cited in step 4; the bank's pages returned a
  refusal to automated readers today, so the figure was not re-read
  and is kept as dated 10 Dec 2026 `[unverified]` for this pass.
  Convert at the rate on the invoice where one exists.

## Decision rules
1. **Grain first**; every join is checked for fan-out by counting rows
   before and after.
2. **Time zone in the header block**, for the source and for the table.
3. **One source per question**; other sources become comparison
   columns.
4. **Raw is immutable**; cleaned tables are rebuilt from raw, never
   edited.
5. **Provisional flag** for the last 3 to 7 days on lagged outcomes,
   cleared by a rule, not by hand.
6. **Unmapped spend share** is reported on every table.

## Traps
- A scheduled query that filters on `@run_date` (UTC) for a Gulf day.
- Joining on campaign name, which a client renames.
- A join that multiplies rows (many orders per day to one spend row)
  and doubles revenue.
- Summing platform conversions.
- Spend with VAT in one source and without in another.
- A partial last day left in the table.

## Choosing
- API or connector: fits weekly or faster pulls; a manual export fits
  one deep dive.
- Warehouse view: fits many clients and joins; a sheet fits one small
  client with under a few thousand rows.
- Channel-level reporting: fits a table with a mapping gap; campaign
  level needs the UTM register to hold.
- Estimate from public data: fits a pitch with no access; it is
  labelled as an estimate and never enters a client report as fact.
Choose by recurrence, size and how stable the keys are.

Sources: [S47], [S201], [S14120].
