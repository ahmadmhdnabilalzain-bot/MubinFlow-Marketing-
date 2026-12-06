# Template: access-checklist

Artifact id `access-checklist`. Producer: client-onboarding. Sign-off:
account-manager. One row per platform or asset. The agency never
records a password anywhere in this file.

```
# Access checklist: <client> (v<n>, <date>)

## Rules for this client
Who grants access (name, role, backup). Who owns each asset. Whether
the client has multi-factor sign-in on the owner login. Date by which
all access must be in place for the plan to hold.

## Platform access
One block per platform:
- Platform and asset (page, ad account, property, store, domain).
- Owner of record (client entity; never the agency or an employee).
- Method: partner share, manager link, user invite, delegated owner,
  collaborator request.
- Level requested and why that level is the least that works.
- Agency identifier supplied to the client (ID, email, request code).
- Status: not asked, asked on <date>, granted <date>, blocked.
- Blocker and owner of the blocker.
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
```
