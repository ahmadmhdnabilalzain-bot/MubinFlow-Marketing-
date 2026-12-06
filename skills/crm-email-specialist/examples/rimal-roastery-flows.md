# Lifecycle map (`lifecycle-map`)

- Client: Rimal Roastery (fictional)
- Version: v1, 2027-01-12
- Author: `crm-email-specialist`
- Status: signed off
- Built from: `marketing-strategy` v2, `measurement-plan` v2,
  `access-checklist` v1
- Sign-off: `performance-lead`, 2027-01-14
- Release: Layla (founder), 2027-01-15, level 1; standing release for
  flows F1 to F6, ending 2027-04-15

Example for Layla. Platform: Klaviyo on Shopify. Date of count: first
working day of the engagement.

## 1. Scope

- Model: e-commerce with subscription. Reason: orders happen on site;
  coffee is consumed in about 3 weeks, so the second order is the
  money.
- Goal: AED 400,000 a month in nine months at blended efficiency of at
  least 4 (from `marketing-strategy`). This map serves repeat revenue.
- Today: 9,400 addresses, one welcome email; 18 per cent of revenue
  from subscriptions; 28 per cent of orders are cash on delivery, of
  which 14 per cent are refused at the door; 34 per cent of customers
  reorder within 90 days.

## 2. Sendable list

9,400 on file. Consent proof exists for 6,100 (checkout box or site
form). 3,300 came from a marketplace export and an event list with no
proof: held out of marketing, kept for order messages. Sendable now:
6,100. Active in 12 months by click or order: 3,700.

## 3. Stages

- Subscriber (no order): 2,900. Exit: first order or 60 days.
- First-time buyer: 1,800. Exit: second order or day 60.
- Repeat buyer (2 to 3 orders in 12 months): 900.
- VIP (4 or more orders, or subscriber): 420.
- At-risk (no order for 1.5 times own median gap): 640.
- Lapsed (no order in 12 months): 2,400, of which 900 sendable.

## 4. Flows

| Flow | Trigger | Steps | Goal |
|---|---|---|---|
| F1 Welcome | consented sign-up | 4 over 7 days | first order |
| F2 Basket | checkout, no order 1 h | 3: 1 h, 24 h, 72 h | order |
| F3 Post-purchase | fulfilled | day 0, delivery, day 10 | 2nd order |
| F4 Replenish | day 21 after bag | 2: day 21, day 28 | reorder |
| F5 Review | delivered + 10 days | 1 plus reminder | review |
| F6 Win-back | gap over 1.5x median | 3 over 21 days | order |
| F7 COD confirm | COD order paid pending | WhatsApp, then call | accept |

- F2 message 3 carries AED 15 off over AED 120, expiring 48 hours
  after it is sent. No code in message 1: on the average order
  AED 15 off takes contribution from AED 53.59 to about AED 38.60 (the
  measurement pack's method), and a blanket code trains waiting.
- F4 skipped for subscribers (their own cadence).
- F7: 14 per cent of COD orders are refused at the door, so a confirmation
  before dispatch is worth more than a basket email. WhatsApp utility
  message for COD confirmation, using the phone opt-in at checkout;
  undelivered COD orders exit F5 and F3 upsell.
- Priority: F7 and order updates, then F2, F6, F4, F3, F5, F1. A contact
  sits in one promotional flow at a time.
- Release gate for any flow: first week capped at 100 entrants a day;
  Omar checks the first 10 messages.
- Back-fill: no existing contact enters F2 or F6 on launch day. F6
  enrols the 900 sendable lapsed contacts in batches of 150 a week.

## 5. Segments

- Language: Arabic (about 30 per cent by form language) or English;
  unknown gets English with Arabic block below. Arabic versions built
  right-to-left, not mixed.
- Grind and brew method from the welcome quiz; roast preference.
- Value: top 20 per cent of buyers by 12-month spend (VIP).
- Exclusions in all promos: open delivery complaint, order in the last
  3 days.

## 6. Channels

- Email: all flows. WhatsApp: only F7 and delivery updates, opt-in at
  checkout, separate box. SMS: not used.
- Frequency cap: 3 emails a week per contact, flows included.

## 7. Data and tracking

- Fields: consent per channel, first-touch source, median gap, last
  order date, grind, language. UTM per the measurement pack: source
  `klaviyo`, medium `email`, campaign such as `rim_flow_welcome`,
  content the message position (`e2-cta`).
- Events from Shopify: checkout started, order paid, fulfilled,
  delivered, subscription skipped.

## Open items
| Item | Owner | Due |
|---|---|---|
| COD refusals (14 per cent): F7 confirms; read weekly | Omar | weekly |
| Ramadan forecast about 8 Feb 2027: evening sends | Layla | 2027-01-25 |
| 3,300 unproven: re-permission or transactional? | Layla | 2027-01-20 |
| Review the map | `crm-email-specialist` | 2027-04-15 |

Go-live checklist run on F1 and F2 first; others follow at weekly
intervals.

## Hand-off
| To | What they do next | By |
|---|---|---|
| `copywriter` | Write F1 to F6 messages in English and Arabic | 2027-01-22 |
| `graphic-designer` | Design the email shell and dark-mode logo | 2027-01-22 |
| `marketing-analyst` | Wire Shopify events and the KPI map | 2027-01-20 |
