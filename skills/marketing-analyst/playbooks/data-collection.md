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
