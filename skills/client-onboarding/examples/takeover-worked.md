# Example: takeover baseline for Rumman Pet Supplies (fictional)

Date: Monday 14 December 2026. Rumman Pet Supplies, an online pet
food and accessories shop in Abu Dhabi, spends AED 80,000 a month on
Meta and Google with its previous agency; the new agency starts
Monday 4 January 2027. The founder, Hind Barakat, says: "The report
said a return of 5.0 for November. I want 6 by March, and I want the
campaigns rebuilt in week one." Read-only granted: analytics (set up
22 months ago, retention 2 months), Search Console, Meta. Not yet:
Google Ads, the shop backend. She adds that subscription renewals
are about 31 per cent of November orders.

The trap in this file: the claim is below the shop's total, so the
first test passes. Method line: run every ceiling in turn (VAT,
returns, revenue no ad could touch); the claim is judged against the
last one, not the first.

## Numbers (value, definition, window, source, date, class, re-pull)

- Ad spend: AED 80,000; sum of the two platforms; November 2026;
  platform billing; 2026-12-14; trusted; analyst.
- Shop revenue: AED 520,000 including VAT; orders paid; November;
  founder's statement; 2026-12-14; partial (stated); analyst when
  the backend is granted.
- Returns: 12 per cent, stated; "Not known:" by order until the
  backend is granted; asked of Hind; chase 2026-12-17.
- Renewals: 31 per cent of orders, stated; share of revenue "Not
  known:" until the backend is granted; chase 2026-12-17.
- Claimed ROAS 5.0: "stated by the previous agency, untested".

## The reconciliation

Method: start from the claim, then take each ceiling in order.

1. Implied: 5.0 x 80,000 = AED 400,000 credited to ads. Below the
   shop's AED 520,000: this test does not catch it. Go on.
2. VAT: whole shop over spend, including VAT: 520,000 / 80,000 =
   6.50. Excluding VAT: 520,000 / 1.05 = AED 495,238; 495,238 /
   80,000 = 6.19.
3. Returns: net of 12 per cent, 495,238 x 0.88 = AED 435,810;
   435,810 / 80,000 = 5.45.
4. Revenue no ad could touch: renewals at 31 per cent (taken as the
   share of revenue: our working, not her figure): 435,810 x 0.69 =
   AED 300,709;
   300,709 / 80,000 = 3.76.
5. 3.76 is a ceiling: every remaining sale credited to ads. The
   claim needs AED 400,000, 1.33 times that. It cannot hold.
6. The target 6 needs 6 x 80,000 = AED 480,000 credited, 1.60 times
   the ceiling revenue.

Double count: Meta and Google each claim an order at full credit; the
analytics purchase event is to be tested on a real order.

## Exports this week

Method: take what expires first, in this order: analytics (2-month
retention, so most event history is gone; take what exists, set 14
months), Search Console 16 months, Meta campaign, ad set, ad and
audience history, screenshots of the live structure. Nothing is
changed before the snapshot is dated.

## "Not known:" register

- Returns by order and renewals by revenue: shop backend; Hind;
  asked 2026-12-14; chase 2026-12-17; meanwhile the stated figures,
  labelled stated; any step of ours on them is our working.
- Google Ads spend and conversions: not granted; Hind; asked
  2026-12-14; chase 2026-12-17; meanwhile Meta only.

## Reply to Hind (about 100 words)

Hind, on your own November totals,
once VAT, returns and subscription renewals are taken out, the most
the ads could have returned is about 3.8, even if every other sale
came from them, so 6 is not reachable on today's figures. We will
take a baseline from your shop records, test the tracking on a real
order, and suggest a target with you by Friday 22 January. This week
we are exporting every report that expires. We will begin changing
the campaign structure once the baseline is dated, on Friday
15 January, so that nothing is lost. We make no promise before then.

## To the analyst

Repair list in order: purchase event once, transaction id, retention
14 months, then definitions; dates 2026-12-18 and 2027-01-15.
