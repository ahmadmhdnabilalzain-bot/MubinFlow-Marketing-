# Reconciling two reports, and totals across levels

Verified: 2026-12-13. Tolerances are agency working rules; platform
behaviour was read on the pages cited.

Use when a client says "the numbers do not match", "which report is
right", "the campaign total is smaller than the sum of its parts" or
"the dashboard and the platform differ". Definitions are in the KPI
files; the one list of tolerances is the
[data-quality checklist](data-quality-checklist.md); why platforms and
analytics credit differently is in [attribution](attribution.md).
This file is the procedure, and the rules for adding numbers up.

## Map

- Lines 20-74: two reports for one period.
- Lines 75-122: totals across levels.
- Lines 123-129: what to tell the client.

## Two reports for one period

"Which is right" is the wrong question: each report counts something
slightly different. Find what, in this order; stop when the gap is
explained to within the tolerance.

1. **Same question?** Name the metric in each report. "Leads" in an ad
   platform is a form submission claimed by the platform; "leads" in a
   CRM is a person who passed a check. Different things; do not
   compare until both are on one definition ([KPIs](
   kpi-traffic-conversion.md)).
2. **Same period and zone?** Same dates, same time zone (Gulf time is
   UTC+4), same cut-off hour. One report may date a conversion by the
   click day and another by the conversion day [S90]. Re-pull both with
   the same setting.
3. **Same filters and scope?** Same campaigns, countries, currency,
   test orders excluded, cancelled orders treated the same way.
4. **Same attribution window and model?** Compare like with like
   ([attribution](attribution.md)). A 7-day-click platform number
   against a last-click analytics number differs by design.
5. **Same counting rule?** Every event or one per session, duplicates,
   and browser plus server events without a shared id double-count
   ([server-side events](server-side-and-dedup.md)).
6. **Settled?** A platform export pulled early omits late conversions
   and later adjusts; re-pull after the lag.
7. **Lost or modelled data?** Consent loss, blockers, cash on delivery
   flows; some platforms add modelled conversions [S78][S79].
8. **Whom do you trust for the total?** The business record (orders,
   CRM wins, invoice) anchors totals; platforms explain who gets
   credit. Record the three numbers and trend the ratios, as in the
   three-number method in [attribution](attribution.md).

Judge the remaining gap against the tolerance table. Inside it: report
the anchor figure and note the gap. Outside it: say which step found
nothing, name the owner who fixes it, and keep the number out of
decisions until it is fixed.

Worked case (Marsa Fitness, fictional, June): Google Ads shows 96
leads, GA4 71, the CRM 64 qualified leads.
1. Same question? No: Google counts form submits, the CRM counts leads
   that passed the call check. Add a column for form submits recorded
   in the CRM: 84.
2. Same period? The Google Ads export was in the account time zone; the
   CRM in UTC+4. Re-pulled: Google 94.
3. Windows: Google used 30-day click and 1-day view; GA4 is session
   based. The gap stays by design.
4. Ratios: Google 94 / CRM form 84 = 1.12; GA4 71 / 84 = 0.85. Ratios
   compare with May (1.10, 0.84): stable.
5. Report: "84 form submits, 64 qualified. Google claims 94 under its
   window; GA4 sees 71 because of consent and blockers." Cost per lead
   uses 84; cost per qualified lead uses 64.

If the ratio jumps month on month, a tag or setting changed: find the
change before any other analysis [S90][judgment].

## Totals across levels of a platform

Some numbers add up across ads, ad sets and campaigns; some do not.
Test each metric before summing.

Adds up (counts of events and money): spend, impressions, clicks,
video starts, conversions (when each conversion is credited to one ad
only; check the attribution setting).

Does not add up (counts of distinct people or things):
- **Reach and anything per person**: frequency, cost per 1,000 people
  reached, average watch time per person. The campaign figure counts a
  person once even if several ad sets reached them; the sum of the ad
  set figures counts them each time. TikTok says so for reach across
  ads, ad groups, campaigns and the account, and shows a campaign of
  three ad groups, each reaching two people, with a total reach of
  four [S318]. TikTok defines reach as unique user accounts [S319];
  Google Ads defines unique reach as distinct users across devices
  [S320]. Meta reach is the number of Meta accounts that saw
  the ads at least once, estimated from sampled data, and is different
  from impressions [S16521]; Meta's page does not say that reach adds
  across ad sets, so do not sum it.
- **Breakdowns by traits** (interest, audience, age, placement): a
  person can sit in several groups, so rows can sum to more than the
  total [S318].
- **Deleted or archived items**: totals that include them exceed the
  sum of rows that hide them [S318].
- **Ratios**: click-through, conversion rate, cost per result, ROAS.
  Never add or average them; sum the numerator and the denominator
  first, then divide.

Worked case: ad set 1 spent AED 6,000 for 100 conversions (cost 60);
ad set 2 spent AED 4,000 for 25 conversions (cost 160). The average of
the two costs is 110; the true cost is 10,000 / 125 = AED 80. Weight
by volume.

Worked case on reach: campaign reach 300,000; ad set reaches 180,000,
150,000 and 90,000 (sum 420,000). The sum is 1.4 times the campaign
reach, so on average a reached person sat in 1.4 ad sets; the sum is
an overlap clue, not a reach figure. Quote the campaign reach and
frequency = campaign impressions / campaign reach [judgment:
arithmetic identity]. Always compute frequency at the level you quote.

For a report across platforms there is no deduplicated reach unless a
tool deduplicates people across them; say so and show each platform's
reach separately. Do not add the platforms' reach.

Rounding: round at the end. A column of rounded percentages need not
sum to 100.

## What to tell the client

1. The anchor number, with its definition and source.
2. Each platform's figure, with its window and the reason it differs.
3. The ratio and its trend; say whether it moved.
4. What is being fixed, who owns it and by when.
5. Which decisions wait.

## Choosing

- Reach across platforms or ad sets: never sum it; report each
  platform's reach on its own, named with its definition [S16521]
  [S318].
- Which number anchors the reconciliation: the client's order or CRM
  record, then analytics, then platform claims.
- A gap that changes suddenly: check windows, model and consent
  settings before the tags.

## Traps

- Adding Meta reach from two ad sets to get a campaign reach: the same
  account counts twice [S16521].
- Reading Meta reach as exact: it is estimated from sampled data
  [S16521].
