# GA4 recommended events by journey stage

Read the Google page on 2026-12-13: Recommended events, in the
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
