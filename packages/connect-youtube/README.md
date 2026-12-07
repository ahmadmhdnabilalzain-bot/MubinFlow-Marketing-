# @payroll/marketing-connect-youtube

YouTube's connector for the platform `youtube`: link a client's own
channel by Google's sign-in, publish films and Shorts (with a cover and
a time), read the channel's days and each video's figures, list and
answer comments, hide a comment, and remove a video. Pages read
2026-12-07 (every address is in `src/pages.ts` with that day).

`createYoutubeConnector(options)` gives `{ connector, signIn }`.
`connector` is a `MarketingConnector`. Campaigns, audiences, boosts,
limits, `readSpend`, `readInvoices` and `handleCallback` refuse
`operation-not-offered`. The package is a copy in shape of
`connect-meta`, not an import of it.

## The key

The access token goes in `Authorization: Bearer <token>`, never in an
address and never in a message (Google's words are scrubbed of it, of the
refresh token, of the application's secret and of the upload address).
The token exchange, renewal and revoke are the one place a secret is sent
in a body (form fields at `oauth2.googleapis.com`), as the OAuth page
shows. With no application's id and secret given (`app`, purpose
`platform-app`) the sign-in refuses `not-linked` and names the missing
secret.

## Sign-in (OAuth 2.0 for web server applications)

`signIn.address` builds the Google address with the scopes, `access_type=
offline`, `include_granted_scopes=true`, `prompt=consent` and a random
`state`. `signIn.complete` checks the single-use `state` (10 minutes),
exchanges the code, then links with both tokens. `signIn.due` and
`signIn.renew` (a new access token now). An access token is renewed by
itself a minute before it ends, and once more if a call is refused as
unauthorised. A refresh token Google refuses (`invalid_grant`) marks the
link `lapsed`. `unlink` revokes the grant at Google first, then forgets
the sealed value (the developer policies ask for revocation at once;
deleting stored authorised data within 7 days is the host's duty).

Scopes asked: `youtube.upload`, `youtube.force-ssl`, `youtube.readonly`,
`yt-analytics.readonly`.

## Publishing

Offered: `long-video` and `short-video`, one file each. Not offered
(`operation-not-offered`, no page read shows the way): text, pictures,
carousels, stories, articles, community posts. A Short is an ordinary
upload; the pages show no field that makes one, and YouTube decides from
the film's length and shape (profile `youtube.short`).

Order of work: fields checked, files read and passed to `check` (a file
that fails is refused before any request; with no `files` option nothing
is sent), then a resumable upload (start, send the bytes, and on a broken
connection or a 500/502/503/504 ask how far it got and send the rest; a
404 starts again), then the cover (`thumbnails.set`; for a Short only
after `processingDetails.processingStatus` is `succeeded`, looked at up
to `polls` times, else the call is repeatable with its key).

Post fields (`platformFields.other`): `title` (else the first line of the
words; at most 100, no `<` `>`), `tags` (comma list, 500 characters in
all), `categoryId`, `coverFile`, `privacyStatus` (`public`, `unlisted`,
`private`), `schedule` (true: `publishAt` is `dueAt`, the video is private
until then; a time not in the future is refused, as it would publish at
once), `notifySubscribers`, and **`madeForKids`, which must be said true or
false**. `platformFields.generatedContentLabel` becomes
`containsSyntheticMedia`. Without a privacy the video is `private`
(YouTube's own default is public; this is the safer choice).
`followers` has no meaning on YouTube and is refused.

Every write takes the worker capability and an idempotency key. The
ledger (`YtOptions.ledger`) keeps the shape of the call, the steps taken
(upload session, video id, cover) and the first outcome. A repeat returns
the first outcome (`replayed: true`) and touches nothing; the key for
another call is `idempotency-conflict`; a call that stopped part-way
resumes from its steps. The platform's own refusals ("YouTube said:") are
final; no answer, a rate limit or a lapsed token may be repeated with the
key. The default ledger is in memory: a host must give a durable one.

## Quota (`src/pages.ts`, quota page, read 2026-12-07)

Per project, per day, reset at midnight Pacific time: 100 uploads
(`videos.insert`, 1 each, its own bucket) and 10,000 units for all else.
`thumbnails.set` 50, `videos.delete` 50, `comments.insert` 50,
`comments.setModerationStatus` 50, every list 1. `estimatePublish` gives
what a piece costs and refuses a table read longer ago than `maxAgeDays`
(90). The channel's own daily upload limit is separate, and no page says
what it is.

## Reading

`readResults` and `read` (`results`): each day from the channel report
(`views`, `estimatedMinutesWatched`, `averageViewDuration`, `likes`,
`comments`, `shares`, `subscribersGained`, `subscribersLost`), the
channel's totals, and the figures of the latest uploads inside the days.
A figure the platform did not give is left out and named in `notRead`,
never 0. At most 90 days in one read (a bound chosen here). `audiences`
and impressions are not built in this release.

## Comments

`listConversations`: top-level comments on the channel's videos that the
channel has not answered (3 pages of 100 threads). `reply` takes only an
id this connector listed. `moderate`: `hide` is `rejected`; `delete` is
refused (only the author can delete) and `report` is refused (no page).

## Limits

A 403 `quotaExceeded`/`dailyLimitExceeded` holds every call until midnight
Pacific time; `rateLimitExceeded` and the like (HTTP 429) hold for the
`Retry-After`, else 60 seconds (`rateWaitSeconds`; the pages give no
figure). Calls are then refused without being sent.

## Live proofs

`MARKETING_YOUTUBE_LIVE=1 MARKETING_YOUTUBE_TOKEN=... MARKETING_YOUTUBE_
OUT=/path/outside/repo pnpm --filter @payroll/marketing-connect-youtube
test`. The write proof (`MARKETING_YOUTUBE_WRITE_LIVE=1`, with
`..._WRITE_CHANNEL`, `..._WRITE_FILM`, `..._WRITE_COVER`) uploads one
private film and removes it: run it only on the owner's word.
