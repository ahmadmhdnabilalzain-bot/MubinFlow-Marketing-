# Email and lifecycle assessment of a new client, from outside (`assessment-lifecycle`)

- Client: Rimal Roastery
- Version: v1, 2026-12-09
- Author: `crm-email-specialist`
- Status: signed off
- Built from: `client-brief` v1 and the pages named above
- Sign-off: `performance-lead`, 2026-12-10

All names are fictional.

## What was looked at
- What: Sign-up form on the home page
- Where: https://rimalroastery.example/
- How: seen
- When: 2026-12-09

- What: Order confirmation wording
- Where: https://rimalroastery.example/orders/example
- How: read
- When: 2026-12-09

- What: Customer list size told at intake
- Where: intake
- How: given
- When: 2026-12-09

## Findings
- Id: f1
- Finding: The sign-up form offers no reason to join.
- Evidence: Seen on Sign-up form on the home page: the label reads
  "Newsletter".
- Rests on: Sign-up form on the home page
- Grade: observed
- Weight: high

- Id: f2
- Finding: The order confirmation has no next step.
- Evidence: Read in Order confirmation wording: it ends with the order
  number.
- Rests on: Order confirmation wording
- Grade: observed
- Weight: medium

- Id: f3
- Finding: A list of past buyers exists but its consent record is unknown.
- Evidence: Customer list size told at intake; consent was not stated.
- Grade: assumed
- Weight: high

## Opportunities
- Id: o1
- Action: Offer a first-order reason on the form
- Because: f1
- Effect: Joining has no value.
- Effort: small
- Needs: a decision on the offer
- Can start: needs-client

- Id: o2
- Action: Add a re-order reminder after the order
- Because: f2
- Effect: Coffee is bought again.
- Effort: medium
- Needs: an email platform connection
- Can start: after-connection

- Id: o3
- Action: Confirm the consent record for the list
- Because: f3
- Effect: Mail needs consent.
- Effort: small
- Needs: the client's records
- Can start: needs-client

## Not assessed
- What: Open and click rates
- Why: No email account was visible.
- Would let it be: Read access to the email platform.

## What we advise against
- What: Mailing the old list before consent is checked
- Why: It can harm the sender and the brand.

## Top three
o1, o2, o3.

## Open items
| Item | Owner | Due |
| Open and click rates: Read access to the email platform. | `account-manager` | 2026-12-15 |

## Hand-off
| To | What they do next | By |
| `marketing-strategist` | Take the findings into the research dossier and strategy | 2026-12-11 |
| `account-manager` | Weave it into the agency recommendation | 2026-12-11 |
