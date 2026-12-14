# Playbook: collect access and assets

Trigger: the intake is read and the terms are accepted, and the
client chose a package that needs access. A client on the social
media **content** package has no access step: skip this playbook for
social accounts and say plainly that the agency does not post. For the
**campaigns** package and other services the client presses Connect
on the `link` screen, says yes on the platform's own page and picks
the assets; `setup` confirms the result against the access checklist.
The client is never asked to add a partner, invite an admin, open
Business Manager or share a login. For the **scheduling** service the
Connect asks for posting rights only (see the access models).

Inputs: the intake's list of accounts that exist; the
[platform access models](../frameworks/platform-access-models.md).
Output: `access-checklist` using
[the template](../templates/access-checklist.md).

Ad spend (LEDGER 4hn): the client's own budget, apart from our
prices; the account manager records the monthly figure at intake and
tells the client to keep that amount available on their card. Every
integration the client sees is one "Connect" button and nothing else
is asked of them; the agency handles whatever sits behind it.

## Steps

1. List every asset the scope needs: ad accounts, analytics, tag
   manager, search console, business profiles, pages, shop, site,
   domain, email platform, CRM, call tracking. Done when each service
   line in scope maps to at least one asset.
2. For each, find the owner of record. The intake may carry a
   screenshot of the settings page; never ask for a login. Done when
   the owner is a client entity or marked "unknown, owner to check".
3. Choose method and least level from the access models. Done when
   each row has a method, a level and a reason.
4. Put each platform on the set-up screen as one Connect item. Where
   the client lacks a prerequisite (for Meta campaigns: a business
   portfolio, a Page, a card on the ad account), link straight to that
   one platform screen. Done when the client has the steps in the
   language they prefer.
5. Order the items so the client can finish in one sitting: analytics
   first, then ads, site, social. The client presses Connect and says
   yes on the platform's own page through the link screen. Done when
   the order is on the screen.
6. Reminders go in the inbox on day 3 and day 6 (the reminder messages
   of the signed flow); on day 7 the account manager is told by inbox
   item. Done when each row has a status and date.
7. Verify each grant by acting as the agency user. Done when each row
   records "verified by" with what you could and could not see.
8. Inventory brand assets with the
   [asset inventory](../frameworks/brand-asset-inventory.md). Done
   when each missing asset has an owner and a date.
9. Record exceptions and offboarding steps. Done when every non-
   standard grant is explained.

## Check the limits before you ask

1. For each row, read its platform in
   [access limits and states](../frameworks/access-limits-and-states.md).
2. Count what the limit counts: Google Ads accounts per email (20)
   and the manager's active-account cap (50 with no spend); Search
   Console non-owners (100); Shopify pending requests (2 on the
   store).
3. Name a second admin on the client side for Google Ads, Tag Manager
   and Search Console (at least 2 for Tag Manager); a one-admin
   account is a blocker, not a note.
4. Say the all-or-nothing rule before Meta Connect: one permission
   declined means none granted.
5. Record each pending, declined or expired state on the row with
   the date; a declined Shopify request is not re-sent.
Done when every row names its limit check and its state.
Worked: Google Ads row "link sent 12 Dec, waiting"; checked: the
client user holds standard access, only admin accepts; row now says
"blocked: needs admin, name asked 15 Dec".

## When a client offers a password

Decline in one sentence and point to the Connect button.
See the script in the access models framework. Never write the credential
in any file, ticket, chat or note. If it was already sent, ask the
client to change it, delete the message and log the event without the
credential.

## Decision points

- No account exists (no analytics, no ads account): the client creates
  it under their own business details; the agency guides. Never create
  the account under agency ownership.
- A previous agency still holds admin: the client removes them, or
  asks them to hand over; record the date. We never ask the client to
  invite us as an admin.
- Platform needs identity documents for verification: the owner
  supplies them directly to the platform; the agency never holds them.
- An access request not answered on day 3 gets one chase; on day 7 it
  goes to the account manager.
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

## Choosing

- Content package: no access step.
- Campaigns package: Connect on the link screen with the client's own
  sign-in; roles by least privilege.
- Platform with a waiting period for new users: invite in week one.
- Client unable to find the settings: give a screen-by-screen path and
  offer the account manager's help; do not take a password.
