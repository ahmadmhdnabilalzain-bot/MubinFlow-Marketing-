# @payroll/marketing-connect-linkedin

LinkedIn's connector for a Company Page. `createLinkedInConnector(
options)` gives `{ connector, signIn }`; `connector` is a
`MarketingConnector` for the platform `linkedin`. It links, reads,
publishes, removes a post, lists the comments waiting, replies to
them and deletes one. Campaigns, audiences, boosts and limits,
`readSpend`, `readInvoices` and `handleCallback` refuse
`operation-not-offered`.

Written from LinkedIn's own pages, read on 2026-12-07 (the Community
Management pages on Microsoft Learn; each page's own "last updated"
date is between 2025-02-05 and 2026-10-19). The shape is the Meta
package's, copied, not imported.

## The call

Base `https://api.linkedin.com/rest/`. Headers: `Authorization:
Bearer <token>`, `Linkedin-Version: 202611` (the versioning page's
latest; every call must name one, and 202601 sunsets 2027-01-15) and
`X-Restli-Protocol-Version: 2.0.0`. The token is never in an address
or a message: LinkedIn's words are scrubbed of it, of the
application's secret and of the sign-in code. The uploads the pages
say take no token (a film's parts, a thumbnail, captions) are sent
without one; an image and a document upload take it. Every address
LinkedIn gives for an upload must be on `linkedin.com` or the call is
refused.

## What it does

- **link**: takes the member's token, reads the Pages the member has
  the approved ADMINISTRATOR role on (`organizationAcls`), picks one
  (`organizationId` if there are two), reads its name, and, when the
  application's id and secret are held, the scopes the token has
  (`introspectToken`), naming the missing ones. Token, Page and scopes
  are sealed together in one Secrets value.
- **publish** (Posts API; PUBLIC, main feed, as the Page): `text`;
  `image`, `infographic`, `testimonial` with one picture, or 2 to 20
  (multiImage); `carousel` the same, or one PDF/Word/PowerPoint file
  as a document post; `article` (a link with its own title and
  thumbnail: LinkedIn does not read the page); `short-video` and
  `long-video` (4 MB parts, then finalise; optional thumbnail and
  English captions). Words go out as LinkedIn's "little" text: the
  reserved characters are escaped and `#word` becomes a hashtag
  template. Fields (`platformFields.other`): `altText`, `altText1..n`,
  `title`, `description`, `link`, `coverFile`, `captionsFile`,
  `thumbFile`, `disableReshare`.
- **removePost**: `DELETE` on the post's URN.
- **comments**: `listConversations` gives top-level comments the Page
  has not answered on its latest 10 posts (one page each, 30 looked
  at for an answer of the Page's own); `reply` answers as the Page;
  `moderate` with `delete` deletes. Ids are made UUIDs; LinkedIn's own
  are kept in the ledger and never taken from a caller.
- **readResults / read** (`results`, `audiences`): each day's
  impressions, unique impressions, clicks, likes, comments, shares and
  engagement (share statistics); follower gains, paid and organic;
  page views; the follower facets (top 100 each); and each recent
  post's figures. What LinkedIn did not give is in `notRead`, never 0.
- **refresh**: checks the link again. **renew** exchanges a refresh
  token only when one was issued (see below); **unlink** forgets the
  sealed value and revokes the connection (the member revokes the
  grant in LinkedIn's settings).

## Writing

Every writing call takes the worker capability and an idempotency
key. The ledger (`LiOptions.ledger`) keeps, for each key, the shape of
the call, the steps taken (an uploaded picture or document) and the
first outcome. A repeat returns the first outcome (`replayed: true`)
and touches nothing; the key for another call is
`idempotency-conflict`; two calls with one key at once share one run.
LinkedIn's own refusals are final; no answer, 409, 5xx, a rate limit
or a lapsed token may be repeated with the key. The default ledger is
in memory: a host must give a durable one. A film that stopped
part-way starts its upload again (a new asset).

Before any file is sent `check` (the delivery profiles' checker,
called with `kind` `image`, `video` or `document`) must pass it;
without `files` and `check` nothing that needs a file is sent.

## Not offered, and why

- Stories, `interactive`, `shoppable`, `customer-content`: no page
  read shows how.
- A post limited to followers or private (`privacy`): Page posts go
  out PUBLIC here; no page read allows otherwise.
- `generatedContentLabel`: the Posts page shows no such field, so the
  post is refused rather than sent unlabelled.
- Scheduling on LinkedIn's side: the Posts page accepts only
  `PUBLISHED` on creation; the host's own timer calls `publish`.
- Hide and report a comment: the Comments page shows edit and delete
  only. Polls, celebrations, resharing, targeted posts and carousel
  ads are LinkedIn features this unit does not use.
- Direct messages, ads, video analytics, reactions by type.

## Sign-in

`signIn.address` (the authorization address with the scopes and a
`state`), `signIn.complete` (checks the single-use `state`, exchanges
the code, `link`, notes `lapsesOn`), `signIn.due`, `signIn.renew`.
The application's id and secret are sealed under `platform-app` and
given by `app: { holder, idRef, secretRef, adapter }`. The secret goes
in the body of the exchange, where the page puts it. Access tokens
last 60 days; programmatic refresh tokens (a year) are issued only to
approved partners, so without one `renew` says the member signs in
again.

## Limits and access

Rate limits are per application and per member, counted for 24 hours
and reset at 00:00 UTC; a 429 holds the client's calls until then (a
throttled comment, 1 minute). The Development tier of the Community
Management API allows 500 calls a day for the app and 100 for a
member, no batch calls, within 12 months; the Standard tier has no
such limit and is by LinkedIn's review. Scopes: `w_organization_
social`, `r_organization_social`, `rw_organization_admin`,
`w_organization_social_feed`, `r_organization_social_feed`.

## Live proofs

`MARKETING_LINKEDIN_LIVE=1 MARKETING_LINKEDIN_TOKEN=...
MARKETING_LINKEDIN_OUT=/path/outside/repo pnpm --filter
@payroll/marketing-connect-linkedin test`: links and reads 28 days.

`MARKETING_LINKEDIN_WRITE_LIVE=1` with the token,
`MARKETING_LINKEDIN_WRITE_PAGE` and the out folder: publishes one text
post to the named Page and removes it. It shows on a real Page: run
it only on the owner's word.
