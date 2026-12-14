# Choosing and adapting a playbook

Use this when a client straddles sectors, sits in none, or when the
sector playbook contradicts the client's own data.

## Step 1: classify by how the client makes money

1. Write the revenue event: a booking, an order, a contract, a ticket,
   a sale of a unit. The sector whose funnel ends in the same event is
   the base playbook.
2. Note the decision time. If it is under a day, copy the home-services
   or food logic; if it is over a month, copy real estate, education or
   B2B logic [judgment].
3. Note the regulator. A regulated product (health, finance, property,
   virtual assets) adds that sector's flags whatever the base is.

## Step 2: pick base plus overlay

- One base playbook for the funnel and KPIs; one overlay for the
  regulatory flags and proof rules; seasonality from both.
- Examples [judgment]: a luxury jeweller with an online shop uses
  luxury as base and retail as overlay for feeds and delivery; a food
  brand sold in supermarkets and through its own app uses FMCG as base
  and food and delivery as overlay; a state-owned airline or utility
  uses government for approvals and the sector file for the product; a
  dental clinic that sells a membership uses
  healthcare as base and beauty-fitness as overlay for retention; a
  broker with a mortgage arm uses real estate plus financial services
  for flags; a hotel with a restaurant uses hospitality, with food and
  delivery for the dining offer; a fintech aimed at SMEs uses financial
  services plus B2B.

## Step 3: test against the client's data

- Compare three things with the playbook's claims: cost per
  conversion, close rate, and repeat rate. If two of three differ by
  more than a factor of two, the playbook is the wrong base or the
  client is unusual; say so and adapt. Two worked cases follow.
- Do not copy a range into a client plan unchanged. Mark it as a
  starting hypothesis and name the day it will be replaced by data.

## Worked adaptations, in numbers

Both are fictional and every rate is an assumption [judgment]; replace
each with the client's data by day 60. All money is net of VAT, and
"contribution" is used for profit per patient or order, as in
[measurement](../measurement/SKILL.md) (unit economics). Where the
fixture file gives only a gross margin, it is taken as contribution
[judgment]. Rimal Roastery's figures (contribution AED 53.59 an order,
break-even return on ad spend 2.58) are not used in either case; the
fixture file holds them.

### A clinic that also sells a membership

Base: [healthcare and aesthetics](healthcare-aesthetics.md). Overlay:
the retention logic of [beauty, spa and fitness](beauty-spa-fitness.md).
Case: Sahaab Skin Clinic adds a skincare membership at AED 350 a
month at 60 per cent contribution, so AED 210. The fixture's figures
are used as they stand: first visit AED 650, twelve-month value AED
4,200, 72 per cent attend, 48 per cent buy a treatment, cap AED 260.

1. Base value, by the fixture's method. Of booked consultations, 0.72 x
   0.48 = 34.6 per cent become treated patients. A treated patient's
   twelve-month value is AED 4,200 x 60% = AED 2,520 of contribution.
   A booked consultation is worth 0.3456 x 2,520 = AED 871. The cap of
   AED 260 is 29.8 per cent of that.
2. Membership value. Assume 30 per cent of treated patients join: 10.4
   per cent of booked consultations. Assume 8 months of tenure, on top
   of the 12-month value: 8 x 210 = AED 1,680. Added value per booked
   consultation: 0.1037 x 1,680 = AED 174.
3. New cap at the same 29.8 per cent share: (871 + 174) x 29.8% = AED
   312. The membership lifts the cap by AED 52. It is a retention
   product, not a reason to pay much more for leads.
4. Retention target. Tenure of 8 months means churn of 1/8 = 12.5 per
   cent a month, so three-month retention is 0.875 cubed, 67 per cent.
   Track that, not sign-ups.
5. What stays from the base: medical claims, approvals and doctor review. See
   healthcare advertising ([compliance](../compliance/SKILL.md),
   `healthcare-advertising.md`). Membership terms and price display: see
   consumer protection ([compliance](../compliance/SKILL.md),
   `consumer-protection.md`).
6. Test (Step 3): if sign-ups are under 5 per cent of treatment buyers
   after 90 days, the membership is not a funnel; run it to patients only.

### A dental clinic with an online skincare shop

Base: healthcare. Overlay: [retail and online
stores](retail-and-online-stores.md) for the shop only. Case: Noor
Dental (fictional). A patient is worth AED
2,800 over twelve months at 55 per cent contribution, so AED 1,540; 75 per
cent of booked consultations attend; spend 15 per cent.

1. Clinic cap per booked consultation: 1,540 x 0.75 x 15% = AED 173. The
   global dentist CPL, USD 72.97 [S1], is about AED 268 at AED 3.6725 to
   the dollar ([uae-market](../uae-market/SKILL.md), `money.md`): paid
   search alone is over the cap; lean on Maps,
   reviews and referral.
2. Shop economics. Average order AED 180; after goods, card fee, delivery and
   packaging, 50 per cent contribution is AED 90. With 30 per cent reordering
   within 90 days, add 0.30 x 90 = AED 27: AED 117. Spend 60 per cent at most:
   AED 70 per first order.
3. Cold traffic check. Global shopping CPC USD 4.14 and CVR 4.01 per
   cent [S1] give AED 15.2 per click and AED 379 per order, 5.4 times
   the cap. Two of three comparisons differ by more than two: do not
   buy cold traffic for the shop.
4. Route the shop through the clinic. If 400 patients a month are seen
   and 15 per cent order at checkout or on WhatsApp, that is 60
   orders, AED 5,400 contribution, at close to no media cost. Retarget
   them, then lookalikes only after the repeat rate is known.
5. Keep two ledgers. Clinic leads and shop orders report separately;
   a clinic lead that buys a product is counted in both [judgment].
6. Flags. Clinic ads follow the health regulator. Product claims follow the
   cosmetics rules: see cosmetics ([compliance](../compliance/SKILL.md),
   `food-supplements-cosmetics.md`). Whether a clinic licence covers retail was
   not confirmed: ask the client.

## Step 4: when no sector fits

- Examples: a non-profit, a franchise, a marketplace that serves both
  sides, a new category. Government, luxury and FMCG have their own
  files: [government](government.md), [luxury](luxury.md),
  [FMCG](fmcg.md). Otherwise build a funnel from first principles:
  who pays, who decides, the trigger, the journey, the regulator, the
  proof, the capacity.
- Use [sector benchmarks](sector-benchmarks.md) only as a floor for
  sanity checks and mark every range [judgment].
- Marketplaces: run two playbooks, one for supply and one for demand,
  and report each side separately.

## Step 5: adapt for the channel mix

- Ask what share of leads arrives by WhatsApp and phone: a high share
  means response time is the first KPI in any sector.
- Ask whether the buyer is Arabic, English or multilingual; the UAE
  has high digital reach (99 per cent internet penetration [S19]),
  so reach is rarely the limit; trust and speed are.
- Check influencer use against the advertiser permit regime
  [S7][S17]; see [compliance](../compliance/SKILL.md), file
  `advertiser-and-creator-permits.md`.

## Stop and escalate when

- The client wants a claim the regulator pack forbids.
- The client's data shows a funnel the playbook cannot explain.
- Capacity, not demand, limits growth: slow spend and tell the client.

## Choosing, and traps in the choice

- One clear sector: use its file and its hand-offs. Not the benchmark
  table alone.
- A client that straddles two sectors (clinic with a shop): run both
  funnels and two ledgers, as in the worked case above.
- A client whose sector has no file: Step 4, and mark benchmarks as
  [judgment]; the floor comes from the nearest sector file.
- Benchmarks (CPC, conversion) are global or regional ranges and suit
  sanity checks, not targets; the client's own history beats them
  from the second month.

Traps: picking by the client's own label ("we are luxury") rather
than by buyer, price and decision time; reusing the playbook of the
last client in the sector without re-reading its dates.
