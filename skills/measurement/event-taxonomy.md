# Event taxonomy

Verified: 2026-12-06.

Use when specifying events and parameters for a new site, auditing
existing tracking, or deciding what counts as a conversion. Setup
mechanics are in [tracking stack](tracking-stack.md); browser and server
duplication is in [server-side events](server-side-and-dedup.md).

## Map

- Lines 20-54: rules for every event, including the plan fields.
- Lines 55-90: what counts as a conversion; what value to give a lead.
- Lines 91-124: lead generation events.
- Lines 125-174: e-commerce events.
- Lines 175-193: mapping to ad platforms.
- Lines 194-204: how to audit events.

## Rules for every event

1. Use the analytics vendor's recommended event name where one exists:
   it unlocks standard reports and ad-platform mapping [S60].
2. Custom events are lowercase snake_case, verb first or noun-verb:
   `click_whatsapp`, `booking_confirmed`. Names and parameter names are
   limited to 40 characters and parameter values to 100 on standard
   properties [S82]. Case, spaces and what happens when a limit is
   broken: [event limits](event-limits.md).
3. Fire a conversion event only on proof of the outcome: the server
   response or the thank-you state, never on the button click.
4. One real-world action fires one conversion event. Guard against
   reloads of the thank-you page and double submits with an id (below).
5. Currency is `AED` unless the sale is in another currency; value is a
   number without symbols or thousands separators.
6. No personal data in event parameters. Identifiers for matching are
   sent only through the sanctioned hashed fields, after consent (see
   [consent and privacy](consent-and-privacy.md)).
7. Every event and parameter is in the measurement plan with an owner;
   an event not in the plan is removed at the next audit. Each plan row
   carries these fields [judgment]:
   - trigger: the exact user or system action that fires it;
   - page or component: where it fires, in both languages;
   - consent condition: the consent state that must hold, and what
     happens when it does not (no fire, or cookieless ping);
   - success and failure state: what proof counts as success, and
     what is sent or logged when the outcome fails;
   - owner.
8. Analytics limits on a standard property [S125][S82]: 30 key events
   (mark far fewer); 50 event-scoped custom dimensions and 25
   user-scoped ones [S125]; 25 parameters per event, each parameter
   value up to 100 characters, event and parameter names up to 40 [S82].
   Register a custom parameter as a dimension only when a report needs
   it, because the 50 are shared by every event.

## What counts as a conversion

A **primary conversion** is an outcome the client would pay for. It
feeds bidding and reporting. A **secondary** conversion is a signal on
the way; it is observed, never optimised for [S75].

- Keep primary conversions to one to three per client, in the same
  order as the funnel's main outcome [judgment].
- Lead business: primary = a lead the client can act on (form success,
  tracked call over 60 seconds, WhatsApp conversation started with a
  message). Secondary = form start, click to call, scroll, page views.
- E-commerce: primary = purchase. Secondary = add to cart, begin
  checkout.
- Booking business: primary = confirmed booking. Offline stages
  (attended, treated, signed) are imported later as further conversions
  (see [tracking stack](tracking-stack.md)).
- Do not set page views, scrolls or time on page as primary: bidding
  on them buys cheap, low-intent traffic.
- Counting: leads count once per click or session; sales count every
  time [S67] [S59].

### Giving a lead a value

When leads differ in value, send a value so bidding can prefer the
better ones. Expected value = probability of becoming a customer x
contribution of that customer (see [unit economics](unit-economics.md)).
- Tharwa Advisory: qualified lead to client 22 percent; first-year
  contribution per client AED 30,000 x 0.52 = AED 15,600; expected
  value per qualified lead = 0.22 x 15,600 = AED 3,432.
- Sahaab: booked consultation to patient 0.72 x 0.48 = 34.6 percent;
  12-month contribution AED 4,200 x 0.60 = AED 2,520; expected value =
  0.3456 x 2,520 = AED 871.
- Use one fixed value per lead type until at least 100 closed leads
  exist, then replace it with the observed rate [judgment].
- Without a value, say so: the platform treats all leads as equal.

## Lead generation event set

- `page_view` (automatic).
- `view_service` (custom): service page viewed; parameter `service`.
- `form_start` (custom): first field focused. Secondary. This is the
  name for a form started but not finished; a form finished is
  `generate_lead`.
- `booking_start` (custom): the booking flow opened (a service or slot
  chosen). Secondary. A booking finished is `booking_confirmed`.
- `generate_lead` (recommended): form submitted successfully. Optional
  `value`, `currency`, `lead_source` [S60].
- `click_to_call` (custom): tap on a tel link. Secondary unless call
  length is available.
- `call_connected` (custom): from call tracking, with `duration`; a
  call over a set length (60 seconds as a default [judgment]) is the
  primary call conversion.
- `chat_started` (custom): a website chat opened by the visitor with
  a first message. Secondary. `chat_lead`: the chat captured contact
  details or a booking request. Primary where chat is a lead route.
- `click_whatsapp` (custom): tap on the chat link. A tap is not a
  conversation; the conversation start is imported from the messaging
  data if it can be.
- `booking_confirmed` (custom): booking completed, with `service` and
  `value`.
- `lead_qualified`, `appointment_attended`, `deal_won` (offline): created
  in the CRM and imported with the click id (see
  [tracking stack](tracking-stack.md)).
- `sign_up`, `login` (recommended): for membership sites [S60].
- `search` (recommended): `search_term` required [S60].

Parameters worth sending on every lead event: `service`, `city`,
`language` (`en`, `ar`), `form_id`, `page_type`. Never the person's
name, email or phone in a plain parameter.

## E-commerce event set

Recommended events and their required parameters [S60]:
- `view_item_list`, `select_item`: list and item data.
- `view_item`, `add_to_cart`: `currency`, `value`, `items`.
- `view_cart`, `begin_checkout`: `currency`, `value`, `items`; coupon
  optional.
- `add_shipping_info`, `add_payment_info`: the same, plus shipping tier or
  payment type optional.
- `purchase`: `currency`, `value`, `transaction_id`, `items` required;
  `customer_type`, `coupon`, `shipping`, `tax` optional.
- `refund`: `currency`, `value`, `transaction_id`; `items` for item-level
  refunds.

Each item needs `item_id` or `item_name`; other fields (price,
quantity, brand, category) are optional but needed for item reports
[S60]. `value` should equal the sum of price x quantity, excluding
shipping and tax [S60].

Purchase de-duplication in analytics: a purchase is counted once per
`transaction_id`; never send an empty string, because all empties
collapse into one transaction; use one id per order and never a
constant [S61].

Example data layer push (fictional Rimal Roastery order):
```
dataLayer.push({
  event: "purchase",
  ecommerce: {
    transaction_id: "RR-104233",
    value: 258.00,
    currency: "AED",
    shipping: 18.00,
    items: [{
      item_id: "BEAN-HOUSE-1KG",
      item_name: "House blend 1 kg",
      price: 129.00,
      quantity: 2
    }]
  }
});
```
Check: price 129.00 x quantity 2 = 258.00, so `value` is 258.00. The
AED 18 shipping is a separate field; putting 276.00 in `value` would
overstate revenue. Always compute value from the items.

Cash on delivery: send `purchase` when the order is confirmed and
`refund` when delivery fails, or import the final status. Otherwise
revenue and ROAS are overstated by the failed share.

## Mapping to ad platforms

Map the analytics events to each platform's standard events so that
optimisation works. Standard names (for example Lead, Purchase,
AddToCart, InitiateCheckout, Schedule) are the platform's; Meta's
list, read 2026-12-14 [S16519], holds AddPaymentInfo, AddToCart,
AddToWishlist, CompleteRegistration, Contact, CustomizeProduct, Donate,
FindLocation, InitiateCheckout, Lead, Purchase, Schedule, Search,
StartTrial, SubmitApplication, Subscribe and ViewContent, with PageView
in the base code; confirm other platforms' lists before building.
Rules:
- The browser and server version of one action share the same event name
  and the same event id (see [server-side events](server-side-and-dedup.md)).
- A custom event is acceptable for a custom stage; the platform can
  still count it, but standard events carry more optimisation support
  [judgment]; Meta's page says standard events are predefined for
  logging conversions, optimising for them and building audiences
  [S16519].

## Audit checks

- Fire each event in a test and see it in the analytics debug view
  and each platform's test tool.
- Compare 14 days of events with the order system or CRM (see
  [data-quality checklist](data-quality-checklist.md)).
- Look for events with missing required parameters, empty
  `transaction_id`, value of 0, or currency missing.
- List all key events: more than five usually means micro-events were
  marked and polluted bidding.

## Choosing

- An action Meta lists (Lead, Purchase, Schedule, ViewContent): map to
  the standard name, so optimisation and audiences work [S16519].
- A stage no standard name fits (qualified, attended, quote sent): a
  custom event, kept to a short snake_case name [judgment].
- Two routes for one action: one name and one `event_id` on both.

## Traps

- Mapping a clinic booking to `Purchase`: it inflates value; use
  `Schedule` [S16519].
- Calling a newsletter sign-up `Lead` when sales will not follow it
  up: the platform optimises toward the wrong buyer [judgment].
