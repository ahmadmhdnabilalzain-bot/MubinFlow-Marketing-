# Conversion assessment of a new client, from outside (`assessment-conversion`)

- Client: Rimal Roastery
- Version: v1, 2026-12-09
- Author: `cro-specialist`
- Status: signed off
- Built from: `client-brief` v1 and the pages named above
- Sign-off: `performance-lead`, 2026-12-10

All names are fictional.

## What was looked at
- What: Product page, mobile view
- Where: https://rimalroastery.example/products/ethiopia-natural
- How: seen
- When: 2026-12-09

- What: Checkout first step
- Where: https://rimalroastery.example/checkout
- How: seen
- When: 2026-12-09

- What: Orders told at intake
- Where: intake
- How: given
- When: 2026-12-09

## Findings
- Id: f1
- Finding: The buy button sits below three screens of text on a phone.
- Evidence: Seen on Product page, mobile view: the button is on the fourth
  screen.
- Rests on: Product page, mobile view
- Grade: observed
- Weight: high

- Id: f2
- Finding: Checkout asks for an account before the order.
- Evidence: Seen on Checkout first step: a sign-in form appears first.
- Rests on: Checkout first step
- Grade: observed
- Weight: high

- Id: f3
- Finding: Delivery cost shows only at the last step.
- Evidence: Inferred from Checkout first step: no cost shown earlier.
- Grade: inferred
- Weight: medium

## Opportunities
- Id: o1
- Action: Move the buy button up on a phone
- Because: f1
- Effect: It is hidden.
- Effort: small
- Needs: access to the page template
- Can start: after-connection

- Id: o2
- Action: Offer guest checkout
- Because: f2
- Effect: Sign-in blocks orders.
- Effort: medium
- Needs: the shop settings
- Can start: after-connection

- Id: o3
- Action: Show delivery cost on the product page
- Because: f3
- Effect: Cost surprise is a common reason to leave.
- Effort: small
- Needs: delivery terms from the client
- Can start: needs-client

## Not assessed
- What: Where visitors leave
- Why: No analytics were visible.
- Would let it be: Read access to the analytics account.

## What we advise against
- What: Pop-ups on first visit
- Why: They hide the button further on a phone.

## Top three
o1, o2, o3.

## Open items
| Item | Owner | Due |
| Where visitors leave: Read access to the analytics account. | `account-manager` | 2026-12-15 |

## Hand-off
| To | What they do next | By |
| `marketing-strategist` | Take the findings into the research dossier and strategy | 2026-12-11 |
| `account-manager` | Weave it into the agency recommendation | 2026-12-11 |
