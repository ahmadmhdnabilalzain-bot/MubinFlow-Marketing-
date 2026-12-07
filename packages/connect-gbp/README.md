# @payroll/marketing-connect-gbp

Google Business Profile's connector for `google-business-profile`.

`createGbpConnector(options)` gives `{ connector, signIn }`.
`connector` is a `MarketingConnector`. It links a client's own
profile, publishes posts and gallery items, removes them, lists the
reviews waiting and replies, and reads the profile's figures. All else
is refused `operation-not-offered`. `signIn` is the server's half of
the client's sign-in with Google.

Google's pages were read on **2026-12-07** (addresses in `src/pages.ts`
and at the top of each section below). Where a page was silent, the
connector refuses and the "Not found" list says so. Nothing was called
live.

## Before anything works (owner's steps)

Read from the Prerequisites, Basic setup, Quota limits and Policies
pages.

1. A Google Cloud project with the Business Profile APIs enabled, and
   an OAuth client (web application) with the return address.
2. **Google's approval of the project.** The Prerequisites page asks
   for a Business Profile that is verified and active for 60 days or
   more, a website for it, and the "Application for Basic API Access"
   form from an email that owns or manages that profile. Approval
   shows as a quota of 300 requests a minute; a quota of 0 means not
   approved. The page gives no review time: **not found**.
3. The scope is `https://www.googleapis.com/auth/business.manage`
   (the older `plus.business.manage` is deprecated).
4. No test environment exists (Basic setup page). `validateOnly` is on
   some calls only; none used here.
5. No cost is stated on the pages read; the overview links a Pricing
   page that was not read: **not found**.
6. The OAuth client's id and secret are sealed by the operator under
   the purpose `platform-app` and given as `app`.

### What the terms and policies say about an agency

(Policies page, read 2026-12-07.) The listings must be ones the user
owns or is authorised to manage. An agency must receive the end
client's authorisation before replying to reviews or questions, and
must not automate or trigger review replies, listing edits or other
actions without the user's prior, specific and express consent. A
change an agency makes to a client's account needs notice to the
client within 48 hours. The client must be given an easy way to stop
using the tool, and seven business days to take the profile back.
Stored content: no more than 30 days, securely, not manipulated or
aggregated; this package keeps no review or post words (only names
and made ids). A third party may not use the project to avoid applying
for its own project: **programmatic use by an agency's clients needs
their own project**. Google may ask for a demo account within seven
days. The tool must not look like Google's own interface, and implies
no partnership or endorsement.

## Sign-in

Pages: Implement OAuth, and Google's web-server OAuth page.
`signIn.address(client, { redirectUri })` gives the Google address
(`access_type=offline`, `prompt=consent`, the one scope, a single-use
`state` good for 10 minutes). `signIn.complete(linkCap, client, {
state, code, accountLabelData, consents, accountId?, locationId?,
expectedTitle? })` checks the state **before any request**, exchanges
the code at `https://oauth2.googleapis.com/token`, then links. The
client secret travels in the form body, as the page shows, never in an
address. No refresh token in the answer is refused with how to get one.
A grant stays until the client revokes it, unless Google sends
`refresh_token_expires_in` (a time-limited grant): that is noted as
`lapsesOn` and `signIn.due(client, days)` reads it.

Unlinking forgets the sealed credential here. It does not revoke the
grant at Google: the revoke address the page shows takes the token in
its query, which this package never does. The client removes access at
`myaccount.google.com/permissions` (the page names it).

## The credential

`Authorization: Bearer <access token>` is the header; there is no word
other than `Bearer`. The refresh token, account and location ids are
sealed together under the purpose `platform-token`; the access token is
made from the refresh token when needed and held in memory only, a
minute short of its life. Every secret seen is scrubbed from every
message (`[secret]`).

## What it does

- **link**: finds the account and the one location (`accounts.list`,
  then each account's `locations.list`, up to 5 pages each). With more
  than one, `accountId` and `locationId` or `expectedTitle` choose it.
  Refuses a grant without the scope.
- **publish** (worker capability, key, ledger): kinds `text`, `image`,
  `short-video`. Platform fields (`platformFields.other`): `target`
  (`post`, or `gallery`: a film defaults to the gallery), `topic`
  (`standard`, `event`, `offer`), `languageCode`, `ctaType`
  (`BOOK`, `ORDER`, `SHOP`, `LEARN_MORE`, `SIGN_UP`, `CALL`) and
  `ctaUrl`, `eventTitle`, `startDate`, `startTime`, `endDate`,
  `endTime` (an event; also required for an offer), `couponCode`,
  `redeemUrl`, `terms` (an offer), and for the gallery `category`.
  A post due more than a minute ahead sends `scheduledTime`. A photo
  or film is checked (`check`), then given a short-lived public
  address (`files.publicAddress`) that Google fetches (`sourceUrl`).
  A post Google marks `REJECTED` is refused, not called published.
- **removePost**: `DELETE` of a post or gallery name under the linked
  location only.
- **listConversations / reply**: the newest 50 reviews with no reply,
  each as a made UUID; the review's text is returned as data and never
  kept. `reply` takes only an id this connector listed, at most 4096
  bytes. A reply Google marks `REJECTED` is refused with its reason.
  The caller must hold the client's express consent for each reply
  (see policies above); this package cannot check it.
- **readResults / read (`results`, `structure`)**: the Performance
  API's daily series for impressions (desktop and mobile, Maps and
  Search), direction requests, call, website and messaging clicks,
  bookings and menu clicks; the review count and average; the latest
  posts' search views and call-to-action clicks. A value left out of a
  dated figure is zero (the TimeSeries page); a day or a metric Google
  gave nothing for is listed in `notRead`, never zero.
- **capabilities / accountState**: records with page, day and the
  300-a-minute quota; no payment method is read (`false` means none
  was read).

## Limits

300 requests a minute for these interfaces; 10 edits a minute for each
profile, which cannot be raised (Quota limits page). A 429 or
`RESOURCE_EXHAUSTED` becomes `rate-limited`: the pages give no time, so
`Retry-After` is used if Google sends it, else one minute (the quota
window); calls for that client are then refused unsent until then. A
401 is `token-lapsed`; a refresh refused as `invalid_grant` marks the
link `lapsed`. Reply and review replies need a verified location.
Review pages after the first may miss some (Known issues, 2026-06-17).

## Not offered, and why

- Hide, delete or report a review: no page read offers it; the
  `deleteReply` method exists but the port's `moderate` names a
  comment, not a reply.
- Videos in posts, several photos in a post, product posts, alerts,
  recurring posts, post edits: the posts pages say a post media item
  takes only `sourceUrl` and a photo; product posts "cannot be
  created"; alerts "are not always available"; recurrence and `PATCH`
  are not built in this release.
- Uploading bytes (`media:startUpload`): the pages give two spellings of
  the query (`uploadType=media`, `upload_type=media`); only the address
  route is built.
- Questions and answers, messaging, audiences, search keywords,
  spend, invoices, campaigns: not offered.

## Not found on the pages

Review time for the API access form; any cost; limits on the length of
a post summary, event title, coupon code or terms (this package's own
bounds are noted in `src/plan.ts`); the time zone of the daily series;
how far back the daily series go; whether the Performance API's
location id equals the one `locations.list` gives (the page says
"unobfuscated listing id"); whether `Retry-After` is sent.

## Live proof

`MARKETING_GBP_LIVE=1 MARKETING_GBP_CLIENT_ID=...
MARKETING_GBP_CLIENT_SECRET=... MARKETING_GBP_REFRESH=...
MARKETING_GBP_OUT=/path/outside/repo pnpm --filter
@payroll/marketing-connect-gbp test`. It links, reads 28 days
and lists reviews; it publishes nothing.
