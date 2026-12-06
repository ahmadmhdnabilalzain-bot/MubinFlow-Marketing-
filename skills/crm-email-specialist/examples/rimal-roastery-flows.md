# Example: lifecycle-map for Rimal Roastery

Artifact `lifecycle-map`, version 1, for Layla (founder). Fictional
client. Platform: Klaviyo on Shopify. Date of count: first working day
of the engagement.

## 1. Header

- Model: e-commerce with subscription. Reason: orders happen on site;
  coffee is consumed in about 3 weeks, so the second order is the
  money.
- Goal: AED 400,000 a month in nine months at blended efficiency of at
  least 4 (from `marketing-strategy`). This map serves repeat revenue.
- Today: 9,400 contacts, one welcome email; 18 per cent of revenue from
  subscriptions; 28 per cent of orders are cash on delivery.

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
  after it is sent. No code in message 1 (gross margin 58 per cent
  leaves room, but a blanket code trains waiting).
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
  order date, grind, language. UTM `utm_source=email`,
  `utm_medium=flow`, campaign id per flow.
- Events from Shopify: checkout started, order paid, fulfilled,
  delivered, subscription skipped.

## 8. Risks

- COD returns: costed; F7 reduces them. Detection: weekly return rate.
- Ramadan evening buying: pause F1 to F6 sends between 15:00 and
  18:00 in Ramadan; shift to 21:00 to 23:00. [judgment]
- Unknown 3,300 contacts: Layla to decide whether to re-permission
  (two messages) or keep them transactional only.

## 9. Sign-off

Go-live checklist run on F1 and F2 first; others follow at weekly
intervals. Review date: 90 days.
