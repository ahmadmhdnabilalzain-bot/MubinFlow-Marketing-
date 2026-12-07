# @payroll/marketing-connect-tiktok

TikTok's connector for `tiktok`: the client signs in with TikTok,
the connector posts what the client approves and reads the account's
own figures. Written from TikTok's developer pages as they stood on
2026-12-07 (each address is in `src/pages.ts`). No live call was made
in building it.

`createTikTokConnector(options)` gives `{ connector, signIn,
postStatus }`. `connector` is a `MarketingConnector`; `signIn` is the
server's half of the client's sign-in; `postStatus(client, publishId)`
looks at a post's status again.

## What it does

- **Sign in** (`signIn`): `address` gives the Login Kit address
  (`https://www.tiktok.com/v2/auth/authorize/`) with the key, scopes,
  the return address and a single-use `state` (10 minutes);
  `complete` checks the state, exchanges the code at
  `/v2/oauth/token/`, and links. The key and secret are sealed by
  the operator under the purpose `platform-app` and given by
  `app: { holder, keyRef, secretRef, adapter }`; the secret goes in
  the body of the exchange, never in an address, and is scrubbed from
  every message.
- **Tokens**: the access token lasts 2 hours and the refresh token 180
  days, and each refresh gives a new refresh token and ends the old.
  A due session is renewed before a call (two calls at once share one
  renewal), the new session is sealed first, and the link points at it.
  `signIn.due` and `signIn.renew` keep the 180 days from lapsing.
- **link / refresh / unlink**: `link` takes a bare access token (scopes
  then unknown); the sign-in links with the scopes TikTok granted and
  names any missing. `unlink` revokes the grant at TikTok when the
  application is known, then forgets the sealed value.
- **publish**: a film (`short-video`: MP4, MOV or WebM), one photo
  (`image`) or 2 to 35 photos (`carousel`: JPEG or WebP), by direct post
  (`video.publish`) or as a draft in the creator's inbox (`mode:
  "inbox"`, `video.upload`, status `awaiting-holder-confirmation`).
  A film is pulled by TikTok from a short-lived address of the host's
  (`transfer: "pull"`, the default; the address must lie under a
  domain or prefix the app has verified) or sent in chunks
  (`transfer: "upload"`: whole up to 64 MB, else chunks of 32 MB by
  default, the last taking the rest). Photos are pulled only.
- **read / readResults**: the account's totals (followers, following,
  likes, videos) as of the read, and each public video in the span with
  its views, likes, comments and shares. A figure TikTok did not give
  is `null` and named in `notRead`, never 0. Figures by day, audience
  and watch time are not on any page read: `notRead` says so.

## What a post must say

TikTok's sharing guidelines leave the app no default, so a direct post
refuses until the caller has chosen each of these (in
`platformFields.other`, or `platformFields.privacy`): `privacyLevel`
(`PUBLIC_TO_EVERYONE`, `MUTUAL_FOLLOW_FRIENDS`,
`FOLLOWER_OF_CREATOR`, `SELF_ONLY`; checked against the creator's own
options just before the post), `allowComment` (and for a film
`allowDuet`, `allowStitch`), and `musicUsageConfirmed: true`.
Optional: `mode`, `transfer`, `disclosure` (`none`, `own-brand`,
`branded`, `both`; branded cannot be private), `coverMs`,
`coverIndex`, `autoMusic`, `title` (photos, at most 90). The post's
`words` are a film's caption (2200) or a photo post's description
(4000); `generatedContentLabel` sets TikTok's AI label.

## Writing acts once

Every writing call takes the worker capability and an idempotency key.
The ledger (`TikTokOptions.ledger`) keeps, for each key, the shape of
the call, the steps taken (publish id, the sealed upload address,
chunks sent) and the first outcome. A repeat returns the first outcome
(`replayed: true`) and touches nothing; the key for another call is
`idempotency-conflict`; a call that stopped part-way resumes. TikTok's
own refusals are final; no answer, a rate limit, a lapsed token, or a
post still processing may be repeated with the key. The default ledger
is in memory and a restart forgets it: a host must give a durable one.

Before any file is sent, `check` (the delivery profiles' checker,
profile `tiktok.short-film` or `tiktok.photo`) is called and a file
that fails is refused. With no `files` or no `check`, nothing that
needs a file is sent.

`platformPostId` is TikTok's public post id when TikTok has named
one, else the publish id (`postIdPending: true`); TikTok gives no id
until its review of a public post is done, and none for a private one.

## The token

It goes in `Authorization: Bearer <token>` and nowhere else.

## Limits

Read from TikTok's answers: `429` or `rate_limit_exceeded` becomes
`rate-limited` and says when to come back (`Retry-After` if given,
else one minute, the window the limits page counts over); calls to
that endpoint for that client are then refused without being sent.
Figures from the pages: 6 post starts a minute and 20 creator queries a
minute and 30 status looks a minute for each user token; 600 requests a
minute each for user info and video list; about 15 direct posts a day
for each creator, shared by every app.

## Not offered (refused `operation-not-offered`)

Removing a post, comments (list, reply, moderate), stories, text
posts, scheduling, direct messages, call-backs, paid campaigns: no
page read shows how, or it is another product. Each refusal says so.

## Live proof

`MARKETING_TIKTOK_LIVE=1 MARKETING_TIKTOK_TOKEN=... MARKETING_TIKTOK_OUT=
/path/outside/repo pnpm --filter @payroll/marketing-connect-tiktok
test`: links the token and reads 28 days. It posts nothing.
