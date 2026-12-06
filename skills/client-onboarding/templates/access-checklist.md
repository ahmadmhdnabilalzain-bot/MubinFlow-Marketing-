# Template: access-checklist

Producer: client-onboarding. Sign-off: account-manager. Readers:
web-developer, marketing-analyst, ppc-specialist, seo-specialist,
social-media-manager, crm-email-specialist. One row per platform or
asset. The agency never records a password anywhere in this file.
Blockers and risks are rows of Open items.

```
# Access checklist (`access-checklist`)

- Client: <client>
- Version: v<n>, <YYYY-MM-DD>
- Author: `client-onboarding`
- Status: draft | in review | changes requested | signed off |
  released | superseded
- Built from: `client-brief` v<n>
- Sign-off: `account-manager`, <YYYY-MM-DD>
- Release: <person>, <YYYY-MM-DD>, level <n> | standing release <name>

## Rules for this client
Who grants access (name, role, backup). Who owns each asset. Whether
the owner logins use multi-factor sign-in. Date by which all access
must be in place for the plan to hold.

## Platform access
One block per platform:
- Platform and asset (page, ad account, property, store, domain).
- Owner of record (client entity; never the agency or an employee).
- Method: partner share, manager link, user invite, delegated owner,
  collaborator request.
- Level requested and why that level is the least that works.
- Agency identifier supplied to the client (ID, email, request code).
- Status: not asked, asked on <date>, granted <date>, blocked.
- Verified by: what you checked after the grant (can see data, can
  create a draft, cannot see billing).

## Assets
One line each: logo files, brand guide, fonts, photo library, product
feed, past reports, customer-list policy (see data protection).
Status, format, quality note, owner.

## Not available
What the client does not have (no analytics, no pixel). Who creates
it and under whose ownership.

## Exceptions
Any password or login offered: record "offered, declined, platform
route used" with the date. Never the credential.

## Offboarding
How and by whom each grant is removed at the end of the contract.

## Open items
| Item | Owner | Due |
| <blocker or missing asset> | <name or agent> | <date> |

## Hand-off
| To | What they do next | By |
| <role that consumes the access> | <first task using it> | <date> |
```
