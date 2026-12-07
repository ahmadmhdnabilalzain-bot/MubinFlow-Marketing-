# @payroll/marketing-connect-x

X's connector for the platform `x`. `createXConnector(options)` gives
`{ connector, signIn }`. `connector` is a `MarketingConnector`; `signIn`
is the server's half of the client's sign-in. Every address, field and
limit comes from a page of `docs.x.com` read on 2026-12-07 (`src/pages.ts`
holds the addresses). Where a page did not say, the case is refused or
listed below under "Not found"; nothing is guessed. No live call was made
in building it.

## What it does

- **Sign-in** (Authorization Code Flow with PKCE): `signIn.address`
  gives the authorize address (`https://x.com/i/oauth2/authorize`, S256,
  scopes `tweet.read tweet.write users.read offline.access media.write
  tweet.moderate.write`) and a single-use `state` that lapses in 10
  minutes; the PKCE verifier waits in the ledger. `signIn.complete`
  checks the state, exchanges the code at `POST /2/oauth2/token`
  (X says the code lives 30 seconds), then links. `signIn.due` (minutes)
  and `signIn.renew` handle the 2-hour access token with the single-use
  refresh token; calls at once share one exchange.
- **link**: takes a user access token (and, from sign-in, its refresh
  token), reads `GET /2/users/me`, seals both in one Secrets value.
  X's pages show no call that lists the scopes a token holds, so none
  is checked: X refuses a call a scope does not cover, in its words.
- **publish**: words (up to 280 characters), up to 4 pictures
  (JPEG, PNG, WEBP), one GIF or one MP4 film, as one `POST /2/tweets`.
  Pictures and GIFs go up with `POST /2/media/upload`; a film goes up
  in 5 MB segments (`initialize`, `append`, `finalize`, then
  `STATUS` looks as `check_after_secs` says). Alt text
  (`altText`, `altText1..n`, 1000 characters) goes by
  `POST /2/media/metadata`. Platform fields (`platformFields.other`):
  `replySettings` (`following`, `mentionedUsers`, `subscribers`,
  `verified`), `paidPartnership`, `taggedUserIds` (`id,id`, at most
  10); `generatedContentLabel` sends `made_with_ai`.
- **removePost**: `DELETE /2/tweets/:id`.
- **readResults / read (`results`)**: the account's counts and each
  post's public figures (likes, replies, reposts, quotes, bookmarks,
  impressions) over a span of at most 90 days, paged with X's
  `next_token`, at most 5 pages and a cap on posts. A figure X did not
  give is in `notRead` and `notGiven`, never 0.
- **Replies**: `listConversations` lists replies (recent search,
  `in_reply_to_tweet_id:`) to the account's latest 5 posts that the
  account did not write, each as a made UUID; `reply` posts a reply;
  `moderate` hides one (`PUT /2/tweets/:id/hidden`).

Every writing call takes the worker capability and an idempotency key;
the ledger (`XOptions.ledger`) makes it act once, replays the first
outcome and resumes from the steps taken (each upload, then the post).
The default ledger is in memory; a host must give a durable one.

## Files

Before any file is sent the caller's `check` is run on its bytes with
`kind` `image`, `gif` or `video` (the delivery profiles' `x.image`,
`x.gif`, `x.video`); a file that fails is refused, and with no `check`
or no `files` nothing that needs a file is sent.

## The token

`Authorization: Bearer <token>` in a header, never in an address or a
message (X's words are scrubbed of every token and secret seen). The
application's id and secret (purpose `platform-app`, `app` option) go
as `Authorization: Basic base64(id:secret)` at the token and revoke
addresses only; the connector is for a confidential client.

## Limits read from X's answers

HTTP 429 becomes `rate-limited` and says when to come back: `retry-after`
seconds, else `x-rate-limit-reset` (epoch seconds), else 15 minutes;
calls for that client are then refused without being sent. 401 is
`token-lapsed`. Figures on the page: `POST /2/tweets` 100 per 15 minutes
per user and 10,000 a day per app; `DELETE` 50 per 15 minutes.

## Not offered (refused `operation-not-offered`)

Stories; quote-posts (Enterprise only); polls; scheduled posts (no
field on the create page); audience figures and account figures by day
(no page shows them); deleting or reporting another person's reply;
campaigns, audiences, boosts, spend, invoices, call-backs.

## Not found on the pages read

Characters allowed for a Premium account and how links and emoji are
weighed; scopes needed by each call (a mapping page was not read); how
long an app review takes (none is described); the response example of
the code exchange; the reply to a revoke; any limit on writes per month
for pay-per-use; whether `retweet_count` or `repost_count` is current
(both are read).

## Live proof

`MARKETING_X_LIVE=1 MARKETING_X_TOKEN=... pnpm --filter
@payroll/marketing-connect-x test` links and reads 7 days. It writes
nothing.
