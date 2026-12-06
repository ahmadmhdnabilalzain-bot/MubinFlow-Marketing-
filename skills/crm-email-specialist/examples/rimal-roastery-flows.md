# Lifecycle map (`lifecycle-map`)

- Client: Rimal Roastery (fictional)
- Version: v1, 2026-12-14
- Author: `crm-email-specialist`
- Status: signed off
- Built from: `marketing-strategy` v2, `measurement-plan` v2,
  `access-checklist` v1; Klaviyo and Shopify exports
- Sign-off: `performance-lead`, 2026-12-16
- Release: Layla (founder), 2026-12-17, standing release flows F1 to F6

## Scope
- Business model: e-commerce with subscription. Orders happen on site and
  a bag lasts about three weeks, so the second order is the money.
- Goal: AED 400,000 a month within nine months at blended efficiency of
  at least 4, from `marketing-strategy`; this map serves repeat revenue.
- Sendable list: 6,100 of 9,400 addresses have consent on record (checkout
  box or site form), counted 2026-12-14. 3,300 came from a marketplace
  export and an event list with no proof: kept for order messages only.
  Active in 12 months by click or order: 3,700.
- Today: Klaviyo on Shopify with one welcome email; 18 per cent of revenue
  from subscriptions; 28 per cent of orders are cash on delivery and 14
  per cent of those are refused; 34 per cent of customers reorder within
  90 days.

## Stages
| Stage | Entry | Exit | Size |
|---|---|---|---|
| Subscriber | consented sign-up | order, or 60 days | 2,900 |
| First-time buyer | first paid order | 2nd order, or 60 days | 1,800 |
| Repeat buyer | 2 to 3 orders in 12 months | 4th order, or long gap | 900 |
| VIP | 4 or more orders, or subscriber | cancels | 420 |
| At-risk | no order for 1.5x median gap | order, or 90 days | 640 |
| Lapsed | no order in 12 months | order | 900 |
- Owner: `crm-email-specialist` moves every stage; counts as of 2026-12-14
  (lapsed counts the sendable 900 of 2,400).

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
- Release gate: any send to more than 2,000 contacts is released by a
  person; flow sends run inside the standing release below.
- Standing release: audience consented contacts not suppressed; triggers
  as listed; hours 08:00 to 21:00 Gulf time; cap 3 emails a week; stop
  rules complaint rate 0.10 per cent or 2 per cent hard bounces; owner
  Layla; ends 2027-03-17.
- Back-fill: no existing contact enters F2 or F6 at launch; F6 takes the
  900 sendable lapsed contacts in batches of 150 a week.

## Timing and frequency
- Delays: F1 now, day 2, day 4, day 7; F2 1 hour, 24 hours, 72 hours;
  F3 day 0, delivery, day 10; F4 day 21 and day 28; F5 10 days after
  delivery; F6 at the trigger, day 7, day 21.
- Send hours: email 08:00 to 21:00 Gulf time; WhatsApp utility messages
  09:00 to 18:00; no promotional WhatsApp or SMS outside 09:00 to 18:00.
- Frequency cap: 3 emails a week per contact, flows included; WhatsApp
  marketing none at launch.
- Calendar: Ramadan is forecast to begin about 8 Feb 2027 (an estimate
  until announced): move email sends to 21:00 to 23:00 and pause none;
  gifting peaks before Eid and in December, so F2 and F6 run at the
  tighter cap two weeks before Eid.

## Segments
- Language: Arabic or English by form language, rule `language = ar|en`,
  decision: which template version; unknown gets English with an Arabic
  block; refresh daily; minimum 300 for a test.
- Brew method and roast preference from the welcome quiz: decision is
  the product block; refresh on answer.
- Value: top 20 per cent of buyers by 12-month spend, decision is VIP
  treatment; refresh weekly.
- Exclusions in all promotions: open delivery complaint or an order in
  the last 3 days.

## Lead scoring
- Not applicable: Rimal sells on site and has no lead stage; behaviour
  segments and the repeat-gap rule do the prioritising.

## Channels and consent
- Email: opt-in at checkout box and site form, wording v2, stored in
  Klaviyo with date and source; sender `hello@rimalroastery.example`;
  one-click unsubscribe on marketing mail.
- WhatsApp: order and COD confirmations only, opt-in at checkout in a
  separate box; hand-over to Omar for any reply that is not Yes or No.
- SMS: not used.

## Data and tracking
- Fields: consent per channel, first-touch source, median order gap,
  last order date, grind, language, subscriber flag.
- Lead source and UTM: source `klaviyo`, medium `email`, campaign such
  as `rim_flow_welcome`, content the message position (`e2-cta`).
- Events from Shopify: checkout started, order paid, fulfilled,
  delivered, subscription skipped, COD refused.
- Ad feedback: Not applicable: no lead stage; purchase events go to Meta
  through the store integration, owned by `ppc-specialist`.

## Open items
| Item | Owner | Due |
|---|---|---|
| 14 per cent COD refusals: F7 reads weekly | Omar | weekly |
| Ramadan forecast about 8 Feb 2027: evening sends | Layla | 2027-01-25 |
| 3,300 unproven: re-permission or transactional? | Layla | 2026-12-21 |
| Review the map | `crm-email-specialist` | 2027-03-17 |

## Hand-off
| To | What they do next | By |
|---|---|---|
| `copywriter` | Write F1 to F6 messages in English and Arabic | 2026-12-23 |
| `graphic-designer` | Design the email shell and dark-mode logo | 2026-12-23 |
| `marketing-analyst` | Wire Shopify events and the KPI map | 2026-12-21 |
