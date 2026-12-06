# Budget allocation (`budget-allocation`)

- Client: Rimal Roastery (fictional)
- Version: v1, 2027-01-25
- Author: `performance-lead`
- Status: signed off
- Built from: `marketing-strategy` v2, `performance-report` v6
- Sign-off: `managing-director`, 2027-01-27
- Client approval: Layla (founder), 2027-01-24, email thread "February
  media" (envelope AED 35,000, excluding VAT and fees)

Template: [budget-allocation](../templates/budget-allocation.md).

**Read this first.** The channel step returns, the retargeting holdout
result and every forecast below are invented for this example. They are
not the client's data and must not be reused as benchmarks. The costs
per order are the fixture client's. Brand search (AED 2,500 at claimed
ROAS 9.0) is as given in scenario briefs.

## Verdict and ask

- Summary: February 2027 (28 days). Put 71 per cent of media into Google
  capture and Meta prospecting, 4 per cent into retargeting, 7 per cent
  into brand search, 13 per cent into tests and hold 5 per cent in
  reserve. Expect AED 66,100 to 105,100 of ad-driven revenue, base AED
  86,000, about break-even on first orders. Biggest risk: Ramadan
  evening demand lifts cost per click.
- Decision needed from the client: may we run the evening gifting offer
  from 2027-02-08? Recommendation: yes. Layla, by 2027-02-03.

## Unit economics

- Price basis: AED 138 average order, ex-VAT as the client reports it.
- Contribution per order: AED 53.59 (53.59 / 138 = 0.3883) from the
  fixture costs: goods AED 57.96, card fee AED 5.00, delivery AED 12,
  packaging AED 4 and AED 5.45 for refused cash-on-delivery orders (28
  per cent of orders on cash, 14 per cent refused). Method: the
  measurement pack's unit economics file.
- Break-even ROAS: 138 / 53.59 = 2.58.
- Allowable CPA and new-customer ROAS floor: 34 per cent reorder
  within 90 days, so 90-day contribution 1.34 x 53.59 = AED 71.81;
  allowable CPA 71.81 / 1.2 = AED 59.84 [judgment: cushion 1.2, since
  the reorder rate is on record]; floor 138 / 59.84 = 2.31.
- Goal check: AED 400,000 a month at blended efficiency 4 allows AED
  100,000 of marketing spend; contribution 400,000 x 0.3883 = AED
  155,333, leaving AED 55,333 after marketing. Today AED 210,000 over
  AED 35,000 media is 6.0, so efficiency is not the constraint; reach
  is.

## Allocation

- Media envelope: AED 35,000, excluding VAT and fees.
- Channel lines:
  - Google Shopping and non-brand search (capture): AED 13,750 (39.3 per
    cent). Marginal deflated ROAS about 3.1 on the last step (over-claim
    ratio 1.41). Target ROAS 2.8, floor 2.58, ceiling AED 14,500.
    Forecast revenue low 34,375, base 42,625, high 49,500. Stop-loss:
    below 2.58 for two reads of at least 30 orders, cut 25 per cent.
    Owner `ppc-specialist`.
  - Google brand search (capture, capped): AED 2,500 (7.1 per cent).
    Claimed ROAS 9.0 gives AED 22,500 claimed; incremental share 30 to
    50 per cent, base 40 per cent, so AED 9,000 [judgment]. Forecast low
    6,750, base 9,000, high 11,250. Floor 2.58; stop-loss: cut to AED
    1,000 if the March pause test shows under 30 per cent. Owner
    `ppc-specialist`.
  - Meta prospecting (create): AED 11,000 (31.4 per cent). Deflated
    ROAS 2.1 on first orders loses AED 2,030 there (23,100 x 0.3883 =
    8,970 against 11,000) and recovers AED 12,020 over 90 days (x
    1.34). Target new-customer CPA AED 59.84; floor 1.93 first-order ROAS
    (2.58 / 1.34); ceiling AED 11,500. Forecast low 18,700, base
    23,100, high 28,600. Stop-loss: CPA above AED 95 over 25 purchases,
    cut 25 per cent and rotate angles. Owner `ppc-specialist`.
  - Meta retargeting (capture, capped): AED 1,500 (4.3 per cent), cut
    from 6,000 after the holdout showed about one claimed order in seven
    was incremental. Floor 2.58; ceiling AED 1,500; forecast 3,300,
    4,500, 5,700; stop-loss: below 2.58 for two reads, switch off.
    Owner `ppc-specialist`.
- Owned channels (email, WhatsApp, SMS): AED 0 of media. Sends run on
  the existing Klaviyo plan; pacing: one gifting send on 2027-03-01 and
  one on 2027-03-05, for the `crm-email-specialist`. Not known: plan and
  broadcast fees; Omar confirms by 2027-02-07.
- Test budget: AED 4,500 (12.9 per cent): three gifting and subscription
  angles on short video, with a TikTok Spark trial of AED 1,500.
  Forecast low 3,000, base 6,750, high 10,000. A test with deflated
  ROAS above 2.58 on 15 orders moves to a main line.
- Reserve: AED 1,750 (5 per cent), moved only by `performance-lead` for
  a proven winner or the pre-Eid burst.
- Totals check: 13,750 + 2,500 + 11,000 + 1,500 + 4,500 + 1,750 =
  35,000; shares 39.3 + 7.1 + 31.4 + 4.3 + 12.9 + 5.0 = 100.0. Forecast
  ad-driven revenue low 66,125, base 85,975, high 105,050; base
  first-order contribution 85,975 x 0.3883 = AED 33,387 against AED
  33,250 deployed (reserve excluded): break-even on first orders.

## Pacing

- Daily or weekly plan: AED 33,250 deployable over 28 days, AED 1,187.50
  a day; weights evenings 9 pm to 1 am 45 per cent of Ramadan spend
  [judgment], weekends 1.2, payday week 1.15.
- Platform limits that matter: Google Shopping and search daily budget
  AED 491 (13,750 / 28); Google can spend up to twice the daily budget
  on a day and up to 30.4 times it in a month [S1], so the monthly
  ceiling by that rule is about AED 14,930; hold AED 13,750 and lower the
  daily budget on day 24 if spend is above plan. Meta daily budgets run
  up to 75 per cent over on a day, and a Sunday-to-Saturday week is
  capped at 7 times the daily budget [S2].
- Checkpoints: 2027-02-07, 02-14, 02-21 and 02-25; act below 0.85 or
  above 1.10.

## Measurement and counting

- Conversion per channel: a delivered order, with cash-on-delivery
  refusals removed weekly; WhatsApp enquiries are counted as leads, not
  orders.
- Attribution settings: Google data-driven [S7]; Meta 7-day click for
  decisions and 1-day click for tests [S13]; unchanged all month.
- Reconciliation: Shopify delivered orders against platform claims. The
  measurement pack's tolerance is 1.3 times the orders; the January
  ratio of 1.41 is above it, so the analyst checks windows and
  duplicates first, and the plan uses 1.41 until that check is done.

## Seasonal and capacity notes

- Calendar: Ramadan is forecast to begin about Mon 2027-02-08 and Eid
  al-Fitr on Tue 2027-03-09 or Wed 2027-03-10 (forecasts until
  announced; dates from the UAE market pack). A pre-Eid lift of 25 per
  cent for ten days uses AED 1,750 of reserve and AED 1,500 of the test
  budget ([peak-season plan](../playbooks/peak-season-plan.md)).
- Capacity: Not applicable: Rimal is not capacity-bound; the roast-to-
  door promise of five days sets a delivery cut-off banner, set by Omar.

## Open items

| Item | Owner | Due |
| --- | --- | --- |
| Replace delivery and refusal costs with actuals | Omar | 2027-02-07 |
| Check windows and duplicates (1.41 ratio) | `marketing-analyst` | 2027-02-14 |
| Confirm the evening gifting offer | Layla | 2027-02-03 |
| Brand pause test by emirate | `ppc-specialist` | 2027-03-15 |

## Hand-off

| To | What they do next | By |
| --- | --- | --- |
| `ppc-specialist` | Writes `paid-media-plan` inside the lines | 2027-02-01 |
| `seo-specialist` | Plans organic work to the stated roles | 2027-02-01 |
| `crm-email-specialist` | Plans two gifting sends to its row | 2027-02-01 |
| `account-manager` | Shares with Layla; changes need approval | 2027-01-28 |
| `marketing-analyst` | Issues `measurement-plan` v2 | 2027-02-01 |
