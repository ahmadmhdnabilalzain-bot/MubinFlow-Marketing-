# Playbook: take over an account, and move its ad billing

Verified: 2026-12-13. Trigger: a client arrives from another agency; the
old agency hands over logins in a document, or the ads are paid on its
card. The procedure sits in each role; yours is the decision and the risk.
The Account Manager runs the client contact and the Client Onboarding
agent builds the `access-checklist`; you decide what the agency accepts.

## Steps

1. **Refuse the shared login.** Do not accept a login used by a team.
   It hides who changed what and leaves unknown people inside the
   account. Ask the client to press Connect in the app and say yes
   on the platform's page, and to keep two admins of its own. Done when
   each platform shows the client's connection and its two admins.
2. **Record who owns each asset** in the `access-checklist`: the client
   entity, or the old agency. An asset owned by the old agency is named
   as an exception with a date to move it. Done when every row has an
   owner of record.
3. **Look before touching.** A read-only list of running campaigns:
   daily and lifetime budgets, end dates, the payment method in use.
   Done when the list is dated and the spend per day is in AED.
4. **Move the billing in this order.** (a) The client's own payment
   method is added to the ad account by a client admin and set as
   primary [S72]. (b) Only then is the old agency's card removed; a
   platform keeps a primary method on the account and lets a card go
   only when another is linked [S71]. (c) A cut-off date is written for
   spend already charged to the old card, and who settles it between
   the old agency and the client. (d) The old agency's access is
   removed by the client, after ours is verified. Meta's own screens
   differ; check the platform page on the day [unverified].
5. **Decide the ads running "until the end of the month".** The client
   decides whether they run, pause or end; if we are asked to run
   them in the meantime it is a `request-routing`. We never pay media
   or hold the money; see [media money](
   ../frameworks/media-money-and-transparency.md).
6. **Security after the handover.** The client changes any password
   that was in a shared document, deletes the document, and turns on
   two-factor sign-in. Log the event without the credential.

## Decision points

- Old agency refuses to release an asset it owns: the client opens its
  own, the agency rebuilds; you settle the cost and record it.
- Credentials already in our hands or documents: delete them, tell the
  client the same day, and record that we did not use them.

## Output and next step

An `access-checklist` with owner of record per asset, a dated list of
running campaigns, the billing cut-off date and the client's written
choice on the month-end ads. Next step: the Account Manager sends the
client the request today; you record the decision the same day if spend
runs on a card we cannot see.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Choosing

Verified: 2026-12-14. Billing steps stay as read from the platform
pages on 2026-12-13 [S71][S72]; the choices below are house rules
[judgment]. Name one owner for each decision and record it
[S15503].

- Old agency shares a team login: refuse; ask the client to connect
  and keep two admins.
- Old agency owns an asset (page, pixel, account): ask for transfer
  with a date; if refused, the client opens its own and we rebuild.
- Campaigns end at month end on the old card: client decides run,
  pause or end in writing; running them for us is a new order.
- Client wants us to pay media for convenience: decline; media stays
  with the client ([media money](
  ../frameworks/media-money-and-transparency.md)).
- Credentials already sent in a document: delete, tell the client the
  same day, record that we did not use them.

## Traps

- Removing the old card before the client's card is primary.
- Taking over live campaigns without a dated list of budgets.
- Forgetting the pixel or catalogue the old agency owns.
- Trusting "we have transferred everything" without a screenshot of
  each platform's access list.
- Leaving the old agency's users in the account.
