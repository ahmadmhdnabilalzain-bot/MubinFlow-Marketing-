# Playbook: collect access and assets

Trigger: discovery is complete or the contract is confirmed. Never
wait for the brief; access has the longest lead time.

Inputs: discovery notes on accounts that exist; the
[platform access models](../frameworks/platform-access-models.md).
Output: `access-checklist` using
[the template](../templates/access-checklist.md).

## Steps

1. List every asset the scope needs: ad accounts, analytics, tag
   manager, search console, business profiles, pages, shop, site,
   domain, email platform, CRM, call tracking. Done when each service
   line in scope maps to at least one asset.
2. For each, find the owner of record. Ask for screenshots of the
   settings page, not logins. Done when the owner is a client entity
   or marked "unknown, owner to check".
3. Choose method and least level from the access models. Done when
   each row has a method, a level and a reason.
4. Send one request message per platform, with our identifier and the
   click path from the platform's page. Done when the client has the
   steps in the language they prefer.
5. Offer a 20-minute screen-share session for the client to grant
   everything in one sitting. Done when a date is booked.
6. Chase on day 3 and day 6; escalate to the account manager on day 7.
   Done when each row has a status and date.
7. Verify each grant by acting as the agency user. Done when each row
   records "verified by" with what you could and could not see.
8. Inventory brand assets with the
   [asset inventory](../frameworks/brand-asset-inventory.md). Done
   when each missing asset has an owner and a date.
9. Record exceptions and offboarding steps. Done when every non-
   standard grant is explained.

## When a client offers a password

Decline in one sentence, send the steps, offer the screen-share. See
the script in the access models framework. Never write the credential
in any file, ticket, chat or note. If it was already sent, ask the
client to change it, delete the message and log the event without the
credential.

## Decision points

- No account exists (no analytics, no ads account): the client creates
  it under their own business details; the agency guides. Never create
  the account under agency ownership.
- A previous agency still holds admin: the client removes them, or
  asks them to hand over; record the date.
- Platform needs identity documents for verification: the owner
  supplies them directly to the platform; the agency never holds them.
- Client has one owner login and no backup: request a second admin
  first; it protects the account.

## Quality gate

No row is "granted" without a verification line; no credential appears
anywhere; the strategist and analyst can see which assets are live.

## Failure modes

- Treating a pending invitation as access. Check the status.
- Granting at too high a level "for speed" and never reducing.
- Asking for 15 things at once. Order by dependency: analytics first
  (history cannot be recovered), then ads, then site, then social.

Effort: 2 hours spread over a week; chase time dominates.
