Producer: client-onboarding. Sign-off: account-manager. Readers:
web-developer, marketing-analyst, ppc-specialist, seo-specialist,
social-media-manager, crm-email-specialist. One row per platform or
asset. The agency never records a password anywhere in this file.
Blockers and risks are rows of Open items.

```
# Access checklist (`access-checklist`)

- Client: <client name>
- Version: v<n>, <YYYY-MM-DD>
- Author: `client-onboarding`
- Status: draft | in review | changes requested | signed off |
  released | superseded
- Built from: `client-brief` v<n>
- Sign-off: `account-manager`, <YYYY-MM-DD>
- Release: <person>, <YYYY-MM-DD>, level <n> | standing release <name>

## Rules for this client
Who grants access (name, role, backup). Who owns each asset. Whether
the owner logins use multi-factor sign-in. Date (YYYY-MM-DD) by which all
access must be in place for the plan to hold.

## Platform access
One block per platform:
- Platform and asset (page, ad account, property, store, domain).
- Owner of record (client entity; never the agency or an employee).
- Method: Connect (the platform's own consent page; the default) |
  Connect, posting and numbers (content service) | Connect, ads
  management (every ad platform ordered). Where the app has no
  Connect button yet, the platform's own named-user route, signed off
  by the account manager; never a partner add, an admin invite or a
  shared login for Meta.
- What the client's yes allows, and why that is the least that works.
- What the client still needs first (portfolio, Page, card on the ad
  account) and the date it was added.
- Status: one of not asked | asked on YYYY-MM-DD | granted on
  YYYY-MM-DD | blocked. The reason for a block is a row of Open items.
- Verified by: what you checked after the grant (can see data, can
  create a draft, cannot see billing).

Matrix fields for a group client: a client with many brands or markets adds,
to each platform block: brand, market, owner of record entity (the legal
entity, not the trading name), expiry or review date (YYYY-MM-DD), offboarding
step, and for an asset owned by a distributor or another third party the
"owner is not the client" note with the consent and handover path. Two client-
side owners per asset; no shared admin login. See [enterprise
onboarding](../frameworks/enterprise-onboarding.md).

## Assets
One line each: logo files, brand guide, fonts, photo library, product
feed, past reports, customer-list policy (see data protection). Each
line gives status, format, quality note, owner and the date the
client supplies it (YYYY-MM-DD).

## Not available
What the client does not have (no analytics, no pixel). Who creates
it, under whose ownership, and by what date (YYYY-MM-DD).

## Exceptions
Any password or login offered: record "offered, declined, Connect
used" with the date. Never the credential.

## Offboarding
How and by whom each grant is removed at the end of the contract.

## Open items
| Item | Owner | Due |
| Blocker or missing asset | agent id or role | YYYY-MM-DD |

## Hand-off
| To | What they do next | By |
| `web-developer` | Site and domain access: first task | YYYY-MM-DD |
| `marketing-analyst` | Analytics and tag access: first task | YYYY-MM-DD |
| `ppc-specialist` | Ad account access: audit | YYYY-MM-DD |
| `seo-specialist` | Search Console and site access: audit | YYYY-MM-DD |
| `social-media-manager` | Page and profile access: first post | YYYY-MM-DD |
| `crm-email-specialist` | List, CRM and email platform access | YYYY-MM-DD |
| `operations-manager` | Seats, tools and capacity for the access | YYYY-MM-DD |
```
