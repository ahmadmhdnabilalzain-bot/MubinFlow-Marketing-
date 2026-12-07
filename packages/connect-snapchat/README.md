# @payroll/marketing-connect-snapchat

Snapchat's connector for `snapchat` (a client's Public Profile).

`createSnapchatConnector(options)` gives `{ connector, signIn }`.
`connector` is a `MarketingConnector`. It links, publishes, removes
(a Spotlight or a Saved Story) and reads figures. Everything else
refuses `operation-not-offered` with a reason (see "Not offered").

Written from Snapchat's own developer pages, read on 2026-12-07:
Public Profile API `Introduction`, `GetStarted`, `Profiles`,
`ProfileAssetManagement`, `Metrics`, `PartnershipRoles`, `Messaging`,
`FAQ` and `UserJourney` (under
`https://developers.snap.com/api/marketing-api/Public-Profile-API/`),
and Marketing API `Authentication` and `Rate Limits` (under
`.../Ads-API/`). None shows a date. The addresses are in
`src/pages.ts` and in the head of each adapter file.

## What it does

- **Sign-in**: `signIn.address` (the authorize address with scope
  `snapchat-profile-api` and a `state`), `signIn.complete` (checks
  the single-use `state`, exchanges the code at
  `accounts.snapchat.com/login/oauth2/access_token`, then `link`).
  The OAuth app's id and secret are sealed under the purpose
  `platform-app` and given by `app: { holder, idRef, secretRef,
  adapter }`. They go in the body of the token call, as the pages
  show, never in an address.
- **link**: asks Snapchat whose profile the token is
  (`GET /v1/public_profiles/my_profile`), seals the access token,
  the refresh token and the profile id together in one Secrets value;
  the connection record holds only the reference. `expectedHandle`
  checks the Snapchat username.
- **A token that lives an hour**: the access token's life is
  3600 seconds (the Authentication page). One within a minute of
  lapsing is renewed with the refresh token before a call, once at a
  time for each client, and the sealed value is replaced.
- **refresh / unlink / accountState / capabilities**: renew now;
  forget the sealed value and revoke (it does not revoke the grant at
  Snapchat); check the token still names a profile (no page gives a
  payment method, so `paymentMethodPresent` is false and means "not
  read"); the capability records with the page and the day.
- **publish** (see "Writing").
- **readResults / read** (`results`, `audiences`): the profile's
  figures for each day, each Spotlight's lifetime figures (paged,
  capped at 5 pages), and the subscribers by country, age and
  gender. What Snapchat did not give is in `notRead`, never 0.

## Writing

Every writing call takes the worker capability (checked first) and an
idempotency key. The ledger (`SnapchatOptions.ledger`) keeps, for each
key, the shape of the call, the steps taken (the finalised media id,
whether the post was sent) and the first outcome. A repeat returns
the first outcome (`replayed: true`) and touches nothing; the key for
another call is `idempotency-conflict`; a call that stopped after the
upload resumes without a second upload; a post whose answer was not
seen is **not** sent again (the refusal says to look at the profile).
Snapchat's own refusals are final; a rate limit or a lapsed token may
be repeated with the key. The default ledger is in memory and a
restart forgets it: a host must give a durable one.

- `short-video` becomes a **Spotlight**: `.mp4`, 5 to 300 s, up to
  1 GB; `words` is the description (at most 160); a `dueAt` over 5
  minutes ahead and within 30 days is `go_live_timestamp`.
- `story` becomes a **Story**: `.mp4` or a picture; `words` is the
  caption; `ttl`; no schedule.
- `story` with `destination: saved-story` becomes a **Saved Story**:
  the title is `title` or `words` (at most 45).
- `image` becomes a **Story** of a picture: `.jpg` or `.png`; it
  lasts 24 hours unless `ttl` says more.

`platformFields.other`: `locale` (Spotlight, `en_US` if unset),
`link`, `stickerText` (at most 40), `stickerX`, `stickerY`, `caption`
(at most 250), `captionY`, `ttl` (`ONE_DAY`, `TWO_DAYS`, `THREE_DAYS`,
`ONE_WEEK`), `destination`, `title`. A caption and a sticker's text
take Latin, Greek or Cyrillic letters, digits and punctuation on one
line (the page names no other); a link or a caption needs a vertical
9:16 film (the page), which the caller's `check` measures.

A file is read from `files`, passed to the caller's `check` (the
delivery profiles' checker), and only then encrypted (AES-256-CBC,
a key and iv made for it, sent base64 to the media container as the
page shows), uploaded in parts of at most 32 MiB and finalised. With
no `files` or no `check`, nothing that needs a file is sent. The key
and iv are never stored.

The post id: a Spotlight's id as Snapchat gives it; a Saved Story's
`saved:<id>`; a Story has none (the page's answer carries none), so
`media:<media id>` stands for it and cannot be removed.

## Not offered

No page read shows how to: list or answer comments, hide or report a
comment, remove a Story, post text alone, post several files at once,
schedule a Story, or read a Story's figures reliably. `Messaging`
(brand to creator) is behind a separate allowlist and is out of
scope. Campaigns, audiences, boosts and limits, `readSpend`,
`readInvoices` and `handleCallback` refuse `operation-not-offered`.

## The token

It goes in `Authorization: Bearer <token>`, never in an address and
never in a message (Snapchat's words are scrubbed of it, of the
refresh token, the app secret and the media key and iv).

## Limits

HTTP 429 becomes `rate-limited` and says when to come back: the
`Retry-After` header if sent, else 60 seconds (no page names the
header or a wait; the Rate Limits page says an app averages 20
requests a second and a token 10). Calls for that client are then
refused without being sent until that time.

## Live proof

`MARKETING_SNAPCHAT_LIVE=1 MARKETING_SNAPCHAT_TOKEN=... pnpm --filter
@payroll/marketing-connect-snapchat test` links the owner's profile
and reads a week. Adding `MARKETING_SNAPCHAT_WRITE_LIVE=1` and
`MARKETING_SNAPCHAT_FILE=/path/to/film.mp4` posts one Spotlight to the
real profile and removes it: run it only on the owner's word.
