# GA4 recommended events by journey stage

Read the Google page on 2026-12-13 and again on 2026-12-14
(page footer: last updated 2026-09-16) [S14305]: Recommended events, in the
Analytics developer guide [S60]. The names below are the names that
page lists on that date; read it again before a build, because Google
adds and renames events. A stage with no recommended event is a
custom event (see [event taxonomy](event-taxonomy.md)) or a stated
gap.

Use a recommended name where one fits; Google then maps it to its
standard reports [S60]. Required parameters are in
[event taxonomy](event-taxonomy.md), "E-commerce event set" and
"Lead generation event set".

## By journey stage

| Stage | Recommended events [S60] |
|---|---|
| Find | `search`, `view_item_list`, `select_item` |
| Look | `view_item`, `select_content`, `select_promotion`, `view_promotion` |
| Consider | `add_to_wishlist`, `share`, `view_cart` |
| Basket | `add_to_cart`, `remove_from_cart` |
| Checkout | `begin_checkout`, `add_shipping_info`, `add_payment_info` |
| Buy | `purchase` |
| After the sale | `refund` |
| Account | `sign_up`, `login`, `join_group` |
| Lead (no basket) | `generate_lead` |
| Lead status | `qualify_lead`, `working_lead`, `disqualify_lead` |
| Lead outcome | `close_convert_lead`, `close_unconvert_lead` |

The five lead events after `generate_lead` describe the lead's later
status; they are fed from the CRM, not from the page (see
[tracking stack](tracking-stack.md)). Page [S60] also lists game and
tutorial events (`tutorial_begin`, `tutorial_complete`,
`level_start`, `level_end`, `level_up`, `post_score`, `unlock_achievement`,
`earn_virtual_currency`, `spend_virtual_currency`); a marketing
agency account rarely needs them.

## Stages Google has no event for

Click to call, WhatsApp tap, booking start, booking confirmed, form
start, chat start, a call connected. Name them as custom events and
keep them in the event plan. Do not bend a recommended name to carry a
different meaning: `generate_lead` is a finished form, not a tap
[judgment].

## How to use the list

1. Walk the journey stage by stage, top to bottom.
2. For each stage write the recommended event, else a custom one,
   else "no event: deliberate gap" and the reason.
3. Check each name against the current page [S60] before shipping.

## Parameters that decide whether the event works

Read from the page on 2026-12-14 [S14305]:
- `purchase`: `transaction_id` is required and is what stops a
  duplicate purchase being counted twice; `value` is the sum of price
  times quantity for the items, without shipping or tax; `currency`
  (ISO 4217, for example AED) is required once `value` is set.
  `customer_type` takes `new` or `returning` (default window 540
  days); leave it out when unsure, for example a guest checkout.
- `generate_lead`: `value` and `currency` are optional but the page
  says `value` is typically needed for meaningful reporting when the
  event is a key event. Set a value you can defend (see [unit
  economics](unit-economics.md)), or none.
- `close_convert_lead`: `currency` and `value` optional, together;
  the page's own examples are a signed contract or first payment.
  `close_unconvert_lead` takes `unconvert_lead_reason`.
- `view_item` value does not count toward revenue; only purchase and
  refund do [S14305].
- Each item carries `item_id` and `item_name`, up to 27 custom item
  parameters, `quantity` (1 if unset) and optionally `location_id`
  (a Google Place ID) for a branch or store [S14305].
- The lead events after `generate_lead` are recommended events too,
  so they can be sent with Measurement Protocol from the CRM
  (see [offline events](offline-events-to-ga4.md)).

## Choosing

Pick the event by what the visitor finished, not by what the form
tool calls it [judgment].
- Shop with a basket: the full e-commerce set from `view_item_list`
  to `purchase`; send `purchase` from the server or thank-you page
  once, with `transaction_id`.
- Clinic, property or B2B enquiry: `generate_lead` on the finished
  form or confirmed call; the status events from the CRM; no
  basket events.
- WhatsApp tap or click to call: a custom event (`click_whatsapp`),
  not `generate_lead`; promote to a key event only if the client
  accepts a tap as a conversion.
- Booking tool on another domain: `generate_lead` or `purchase` only
  from your own confirmation page; otherwise a custom event on the
  button and a plan for cross-domain.
- Gaming events: only for an actual game; otherwise ignore the
  group.

## Traps

- Sending `generate_lead` on button click: lead counts are inflated
  by abandoned forms and Ads then optimises for taps.
- No `transaction_id`, or a new one on each reload of the thank-you
  page: duplicate revenue.
- Value in fils or without currency: revenue shows as zero or 100
  times too large.
- Using a recommended name with a different meaning: reports and Ads
  mappings then show wrong numbers.
- Treating the list as fixed: the page was last changed on 16 Sept
  2026; the lead status group is recent. Re-read before each build.
