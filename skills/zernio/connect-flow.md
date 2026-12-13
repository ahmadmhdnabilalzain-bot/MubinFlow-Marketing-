# Connect: the one-click flow, step by step

Verified: 2026-12-13

## When to read

When a client must connect an account, a link fails, or a connection
shows inactive. Scopes and access level are in
[scopes and access](scopes-and-access.md); per-platform steps are in
[connect per platform](connect-per-platform.md).

## Map

When you need the call, read "Start the flow". For a phone, read
"Finish on a phone". For a custom screen, read "Headless". For a
failure, read "If it fails".

## Start the flow

1. Create the client's profile ([account model](account-model.md)).
2. Call `GET /v1/connect/{platform}` with `profileId`, `scopes` and
   `redirect_url`. It returns `authUrl`; send the client's browser
   there [S2]. `redirect_url` is an absolute http(s) address or an
   app scheme such as `myapp://callback` [S2].
3. The client signs in on the platform's own page and approves.
4. The browser returns to `redirect_url` with `connected`,
   `profileId`, `accountId`, `username`, plus `request_id` and
   `stage` for support. Your own parameters survive unless they
   share a name with these [S2].
5. Read notices on success: `missing_permissions` (areas not
   granted), `accountNotice=already_connected`,
   `billingNotice=x_balance_required` [S2].
6. Confirm with the `account.connected` webhook, then read the
   account: it must be active and show the granted `permissions`.

Done when the account is active, `canPost` is true and a test draft
shows in the queue tool (see [errors](errors-and-retries.md) for
account health).

## What the client sees

- The consent screen names Zernio's app, which holds the platform
  approvals, unless a posting connect passes the agency's own OAuth
  app (`oauthAppId`). Ads connects always run on Zernio's app [S2].
  The agency does not hold its own app approval, so the client
  sees Zernio's name. Tell the client this before the link, in one
  line, so the name is not a surprise [judgment].
- With `welcome=true` a Zernio-hosted screen shows the agency's
  `brandName` and `logoUrl` first and forwards after a second; it
  is saved once in the dashboard under White Labeling. Users who
  see whose app it is finish more often [S2]. Default: on, always.
- A custom domain for the screens is possible [S2].

## Finish on a phone

`handoff=true` returns a short link to draw as a QR code. It works
for 30 minutes; the client logs in on the phone, where the platform
app is already signed in. Poll `GET /v1/connect/handoffs/{id}` or
wait for `account.connected`. Status is `waiting`, `opened`,
`connected`, `failed` or `expired` [S2].

- Default: use `handoff=true` when the client is on a computer and
  the platform is Instagram or TikTok, where the phone is signed in.
- Rule: `handoff=true` always shows the welcome screen, so it cannot
  be combined with `welcome=false`, `headless`, `signup` or
  `redirect_url` [S2].

## Headless: the agency draws the picker

`headless=true` sends `step`, `tempToken`, `userProfile` and
`connect_token` to the `redirect_url` instead of Zernio's picker.
Then list the choices and select one (Facebook: list pages, then
`POST /v1/connect/facebook/select-page`). `userProfile` is JSON
encoded twice [S2].

- Default: standard mode. The hosted picker is maintained by Zernio
  and costs the agency no build.
- Depart when: the product's own app screen must show the client's
  pages in its own style; then headless, and test the double decode.
- Trap: treating `tempToken` as long-lived. It is a hand-over token
  between two calls; select at once [judgment].

## Reconnect, move, disconnect

- A reconnect uses `reconnectAccountId`; the account keeps its id
  and history [S2][S25].
- Adding a scope means connecting again [S2].
- A removed account is kept for one hour (`gracePeriodEndsAt`);
  reconnecting inside it restores it, then it is deleted [S17].
- A token that expired or was revoked sets the account inactive and
  fires `account.disconnected` with `disconnectionType`
  `unintentional`; the account keeps its `accountId` until
  reconnected [S17].
- Scheduled posts on an account that is disconnected become
  `cancelled` and fire `post.cancelled` [S9].

## If it fails

- Callback with `error` and `platform` and no `connected`: read the
  `error`, fix on the platform side, restart the flow [S2].
- `missing_permissions` on success: the client unticked an area.
  Reconnect with the scopes needed; do not post on guesses [S2].
- Facebook with no Page, or an Instagram account not linked to a
  Page under Facebook Login: the client links them in Meta's own
  settings first (`instagram_business_account_unresolved`) [S11].
- A `409` `account_parked` on any call: the account is parked
  (see [scopes and access](scopes-and-access.md)) [S11].
- A second client's account appears in the first client's profile:
  the first profile id was reused. Move the account with `PATCH`
  [S3].

## Failure modes

- Sending the link by message to a personal account the client does
  not control. The person who presses Connect must own the account.
- A link left in a chat for days; the handoff link expires in 30
  minutes [S2].
- Skipping the webhook and polling the page; the callback tells you
  the click happened, not that the account works [judgment].
