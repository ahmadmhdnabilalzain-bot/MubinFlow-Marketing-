# Lifecycle map (`lifecycle-map`)

**Advice only: not a service we sell.**

- Client: Rimal Roastery (fictional)
- Version: v1, 2026-12-14
- Author: `crm-email-specialist`
- Status: signed off
- Built from: `marketing-strategy` v2, `measurement-plan` v2,
  `access-checklist` v1
- Sign-off: `performance-lead`, 2026-12-16
- Release: Layla (founder), 2026-12-17, level 1, standing release
  Rimal flows F1 to F6

## Scope
- Business model: e-commerce
- Goal: AED 400,000 a month within nine months, from `marketing-strategy`;
  this map serves repeat revenue.
- Level and limit: AED 210,000 a month today; blended marketing
  efficiency of at least 4 (revenue divided by all marketing spend).
- Funnel: 34 per cent of customers reorder within 90 days; 28 per cent
  of orders are cash on delivery and 14 per cent of those are refused.
- Sendable list: 6,100 contacts; the 9,400 addresses on file less 3,300
  with no consent proof (marketplace export, event list); counted
  2026-12-14. The 3,300 are kept for order messages only.
- Today: Klaviyo on Shopify with one welcome email; 18 per cent of
  revenue is subscriptions. Orders happen on site and a bag lasts about
  three weeks, so the second order is the money and the e-commerce model
  fits.

## Stages
| Stage | Entry | Exit | Time-out | Owner | Size |
|---|---|---|---|---|---|
| Subscriber | sign-up | order | 60 d | `crm-email-specialist` | 2,080 |
| First buyer | first order | 2nd | 60 d | `crm-email-specialist` | 1,800 |
| Repeat buyer | 2-3 orders | 4th | none | `crm-email-specialist` | 900 |
| VIP | 4+ orders | cancels | none | `crm-email-specialist` | 420 |
| At-risk | 1.5x median gap | order | 90 d | `crm-email-specialist` | 640 |
| Lapsed | 12 months idle | order | none | `crm-email-specialist` | 900 |
- Counted: 2026-12-14. Entry rules in words: sign-up is a consented
  form; first buyer is a paid order; repeat buyer has 2 to 3 orders in
  12 months; VIP has 4 or more or a subscription; at-risk is no order
  for 1.5 times the median gap; lapsed is no order in 12 months (900
  sendable of 2,400). At-risk is a flag on buyers, counted within them.

## Flows
| Flow | Trigger | Steps | Goal |
|---|---|---|---|
| F1 Welcome | consented sign-up | 4 emails, 7 days | first order |
| F2 Basket | checkout started, no order | 3 emails | order |
| F3 Post-purchase | order fulfilled | 3 emails | second order |
| F4 Replenish | day 21 after delivery | 2 emails | reorder |
| F5 Review | delivered plus 10 days | 1 email, 1 reminder | review |
| F6 Win-back | gap over 1.5x median | 3 emails, 21 days | order |
| F7 COD confirm | COD order placed | WhatsApp, then a call | accepted |
- Suppression and priority: F7 and order updates first, then F2, F6, F4,
  F3, F5, F1. A contact sits in one promotional flow at a time. F4 skips
  subscribers. Undelivered COD orders leave F3 upsell and F5.
- Release gate: threshold 2,000 contacts; releaser Layla (founder);
  review is a read of the final test send. Flow sends run inside the
  standing release below.
- Standing release: name Rimal flows F1 to F6; audience consented
  contacts not suppressed; trigger as in the table; hours 08:00 to 21:00
  UAE time; frequency cap 3 emails a week; stop rules complaint rate
  0.10 per cent or 2 per cent hard bounces; owner Layla (founder); end
  date 2027-03-17.
- Back-fill: no existing contact enters F2 or F6 at launch; F6 takes the
  900 sendable lapsed contacts in batches of 150 a week.

## Timing and frequency
- Delays, F1: now, day 2, day 4, day 7.
- Delays, F2: 1 hour, 24 hours, 72 hours.
- Delays, F3: day 0, delivery, day 10.
- Delays, F4: day 21 and day 28.
- Delays, F5: 10 days after delivery, reminder after 7 days.
- Delays, F6: at the trigger, day 7, day 21.
- Delays, F7: at order placement, a call after 24 hours with no reply.
- Send hours: email 08:00 to 21:00 UAE time; WhatsApp utility messages
  09:00 to 18:00; no promotional WhatsApp or SMS outside 09:00 to 18:00.
- Frequency cap: 3 emails a week per contact, flows included; no
  WhatsApp marketing at launch.
- Calendar: Ramadan is forecast to begin about 8 Feb 2027 (an estimate until
  announced): move email sends to 20:30 to 21:00, inside the release hours.
  Gifting peaks before Eid and in December, so F2 and F6 run at the tighter
  cap two weeks before Eid. The 14 per cent COD refusals are read weekly.

## Segments
- Language: rule `language = ar|en`; decides the template version;
  refresh daily; minimum 300 contacts for a test.
- Brew method and roast: rule from the welcome quiz answers; decides the
  product block; refresh on each answer; minimum 300.
- Value: top 20 per cent of buyers by 12-month spend; decides VIP
  treatment; refresh weekly; minimum 300.
- Exclusions: open delivery complaint or an order in the last 3 days;
  decides who is left out of promotions; refresh daily; no test.
- Sensitive data: none inferred; no segment uses gender, nationality or
  health inferred from a name or purchase.

## Lead scoring
- Not applicable: Rimal sells on site and has no lead stage; behaviour
  segments and the repeat-gap rule do the prioritising.

## Channels and consent
- Email: opt-in by checkout box and site form, wording v2; record in
  Klaviyo with date and source; sender `hello@rimalroastery.example`;
  hours 08:00 to 21:00; cap 3 a week; replies go to Omar (operations and
  fulfilment).
- WhatsApp: opt-in at checkout in a separate box, wording v1; record in
  Klaviyo; sender the Rimal business number; hours 09:00 to 18:00; cap
  1 message per COD order; any reply that is not Yes or No goes to Omar
  (operations and fulfilment).
- SMS: Not applicable: Rimal does not use SMS.

## Data and tracking
- Fields: consent per channel, first-touch source, median order gap,
  last order date, grind, language, subscriber flag.
- Lead source and UTM: source `klaviyo`, medium `email`, campaign such
  as `rim_flow_welcome`, content the message position (`e2-cta`).
- Events: checkout started (Shopify), order paid (Shopify), fulfilled
  (Shopify), delivered (Shopify), subscription skipped (Shopify), COD
  refused (Shopify).
- Ad feedback: Not applicable: no lead stage; purchase events reach Meta
  through the store integration, owned by `ppc-specialist`.

## Open items
| Item | Owner | Due |
|---|---|---|
| 3,300 unproven: no mail; ask at checkout? | Layla (founder) | 2026-12-21 |
| Re-read the Ramadan forecast | `crm-email-specialist` | 2027-01-25 |
| Review the map | `crm-email-specialist` | 2027-03-17 |

## Hand-off
| To | What they do next | By |
|---|---|---|
| `copywriter` | Write F1 to F6 messages in English and Arabic | 2026-12-23 |
| `graphic-designer` | Design the email shell and dark-mode logo | 2026-12-23 |
| `marketing-analyst` | Wire Shopify events and the KPI map | 2026-12-21 |
