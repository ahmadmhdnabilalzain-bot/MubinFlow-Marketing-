# @payroll/marketing-connect-meta

Meta's connector for `instagram` and `facebook`, reading side, and
the public figures adapter for Instagram (business discovery).

`createMetaConnector(options)` gives `{ connector, publicFigures,
signIn }`.
`connector` is a `MarketingConnector`. It reads, publishes, answers
comments and (on a Page) removes a post; and, on the ad account the
client chooses, boosts, makes and lowers campaigns, switches them on
and off, sets limits and reads spend and results (see "Paid side").
Audiences, raising a total, `readInvoices` and `handleCallback` refuse
`operation-not-offered`. `signIn` is the server's half of the
client's sign-in (pages read 2026-12-06; see "Writing" below).
`publicFigures` is the product's own port
(`MarketingPublicFigures`) and answers its two records. A lapsed
grant answers `provider-error` and says to link again; a client with
no Instagram grant answers `not-offered`, so a host goes on.

## What it does

- **link**: takes the token the client granted (Facebook Login),
  reads `me/permissions` and `me/accounts`, finds the Page and the
  Instagram professional account behind it, keeps the connection with
  the permissions that are missing named in its label and in the
  answer (`missing`). Two Pages: say `pageId`. The token, Page token
  and account ids are sealed together in one Secrets value; the
  connection record holds only the reference.
- **refresh**: checks the token again (permissions, Pages) and keeps
  the new state; a lapsed token marks the link `lapsed`. Renewing a
  long-lived user token needs the app's id and secret, which this
  unit does not hold.
- **unlink**: forgets the sealed value and revokes the connection.
  It does not revoke the grant at Meta.
- **readResults / read (`results`, `audiences`)**: Instagram: each
  day's reach, views, accounts engaged, interactions, follows and
  unfollows, profile link taps; the audience (country, city, age,
  gender, hours online); each post's figures. Facebook: the Page's
  days. Names are Meta's current ones with the old beside them
  (`names`); what Meta did not give is in `notRead`, never 0.
- **public figures**: `account` and `posts` of another professional
  account by handle, through the client's own grant. Without a grant
  the answer is `not-offered`, so a host can try another adapter.

## The token

It goes in `Authorization: Bearer <token>`, never in an address and
never in a message (Meta's words are scrubbed of it). Meta's pages
read in this unit show the token only as an `access_token` query
parameter and do not say the header is accepted; the live proof
shows whether it is.

## Limits

Throttling answers (codes 4, 17, 32, 341, 613, or HTTP 429) become
`rate-limited` and say when to come back: the longest
`estimated_time_to_regain_access` of the `x-business-use-case-usage`
header, else the rolling hour. Calls for that client and platform
are then refused without being sent until that time.

## Live proof

`MARKETING_META_LIVE=1 MARKETING_META_TOKEN=... MARKETING_META_HANDLE=...
MARKETING_META_OUT=/path/outside/repo pnpm --filter
@payroll/marketing-connect-meta test`.

## Writing (read 2026-12-06)

Pages: Instagram `content-publishing` and the `ig-user/media`,
`media_publish`, `content_publishing_limit`, `ig-container` references;
Pages API `posts`, the page `photos`, `feed`, `videos` and `page-post`
references, and video-api `reels-publishing`; Instagram
`comment-moderation` and the comment references; Facebook Login
`manual-flow` and `get-long-lived`. None shows a date.

Every writing call takes the worker capability (checked first) and an
idempotency key. The ledger (`MetaOptions.ledger`) keeps, for each
key, the shape of the call, the steps taken (a container, an upload,
a photo) and the first outcome. A repeat returns the first outcome
(`replayed: true`) and touches nothing; the key for another call is
`idempotency-conflict`; a call that stopped part-way resumes from its
steps; two calls with one key at once share one run, in one process
or in several that share the ledger. Meta's own refusals are final;
a rate limit or a lapsed token may be repeated with the key.

`MetaLedger.claim(client, key, entry, now)` is the one atomic
operation: it stores `entry` and says it is yours, unless an entry
with an outcome is there, or one whose lease (`until`) has not passed
is held by another owner; a lapsed lease is taken over with its steps
kept. A durable ledger must make `claim` one conditional write.
`memoryLedger()` is the default; `storeLedger(store)` keeps the ledger
in the Store's `connector-ledger` collection, with `claim` as one
conditional write (create, or replace at a version), so connectors in
several processes over one Store publish once.

Before a request that cannot safely be sent twice (a Page post or
film, a single picture, a reel's finish, a comment reply, Instagram's
`media_publish`) a `sending` step is noted; Meta's answer clears it.
A repeat that finds it with no answer refuses with the final outcome
"outcome unknown: look at the account" and sends nothing. Uploads
have their own time limit (`uploadTimeoutMs`, 10 minutes).

A post is removed only by an id this connector recorded as published
for that client. A write that needs a file is refused without a
`check`; each file is bounded by platform and kind (`fileLimits`:
Instagram picture 8 MB and film 300 MB, Page picture 10 MB, Page film
1 GB) after it is read and before the checker is called.

The values kept so that no message can carry them are held for each
client and platform, a bounded number, and dropped on unlink.

Instagram (token: the user's): picture, carousel (2 to 20), reel,
story. A picture or a cover is an address Meta fetches (`files.
publicAddress`, 1 hour by default); a film goes up as bytes to the
upload host. The quota is read (`content_publishing_limit`) before a
publication; the container is looked at up to 6 times a minute apart
(`polls`); `media_publish` follows. Not offered: removing a post
(no page says how), text, long films, reporting a comment, direct
messages. Platform fields (`platformFields.other`): `altText`,
`altText1..n`, `coverFile`, `thumbOffsetMs`, `shareToFeed`,
`locationId`, `collaborators` (`a,b`), `tags` (`name:x:y;...`).

Facebook Page (token: the Page's): plain post (`feed`), picture (bytes
in a form), several pictures (each unpublished, then one post), film
(an address), reel (start, bytes to the upload host, finish). Removing
is `DELETE`. Not offered: stories, a film's place and tags, reporting
a comment. Also `title`, `link`.

Before any file is sent, `check` (the delivery profiles' checker) is
called and a file that fails is refused. With no `files` option,
nothing that needs a file is sent.

Comments: `listConversations` gives top-level comments the account has
not answered, on its latest 10 posts, each as a made UUID; `reply` and
`moderate` take only an id this connector listed. Direct messages are
out; the Instagram messaging page lists `instagram_business_manage_
messages` (and `instagram_business_basic`), webhook subscriptions, a
24-hour window and Advanced Access for accounts not owned.

## Sign-in

`signIn.address` (the Login dialog address with the permissions and a
`state`, for a `seat` id and a return address from
`MetaOptions.redirectUris`), `signIn.complete` (the same seat and
`expectedHandle` or `expectedPage` are required; the `state` is
claimed once, then the code is exchanged, then the long-lived token,
then `link`, and `lapsesOn` is noted), `signIn.due` and
`signIn.renew` (exchanges the token again; whether Meta extends it is
read from its answer: `extended`).
The id and secret are sealed under purpose `platform-app` and given
by `app: { holder, idRef, secretRef, adapter }`. The Login pages
(read again 2026-12-07) show both exchanges as GET with the
parameters in the address and show no POST, form or header form, so
that documented form is kept. The secret, the authorisation code and
every token are scrubbed from every message and never logged or
kept.

## Live write proof

`MARKETING_META_WRITE_LIVE=1` with `MARKETING_META_TOKEN`,
`MARKETING_META_WRITE_PAGE`, `MARKETING_META_WRITE_PICTURE` (a JPEG)
and `MARKETING_META_OUT`: publishes one picture to the named Page and
removes it. It shows on a real page: run it only on the owner's word.

## Paid side (read 2026-12-07)

Pages: Marketing API references for the Ad Campaign Group, Ad Set
(`ad-campaign`), Ad (`adgroup`), Ad Creative, Ad Account (fields and
Updating), Ad Account `campaigns`, `adsets`, `ads`, `adcreatives`,
`insights` (dated 2026-08-06, v25.0 examples), `saved_audiences`;
Special Ad Categories; Basic Targeting; Targeting Search (v27.0);
Currencies; Authorization. The other pages show no date. The user's
ad-account list page was not found, so the caller names the account.

**Choosing the account.** `ads.useAccount(worker, client, { adAccount })`
takes `act_` and digits, reads it with the client's linked user token and
keeps the choice in the ledger (a host must give a durable one). Every
paid call is `not-linked` until then. The token travels as
`Authorization: Bearer`, as everywhere in this package.

**A plan.** `createCampaign` takes the contract's spec for `meta-ads`.
Its audiences (from the store, `audience-spec`) are the ad sets; its
creatives are the ads, each an existing Facebook post named in
`platform.settings.posts` (`creativeId: "pageId_postId"`). Settings:
`limit` (the most the caller allows, account currency), a required
`specialAdCategories` (`["NONE"]` or the categories Meta lists),
optional `specialAdCategoryCountries`, `optimizationGoal`,
`billingEvent`. Objectives `awareness`, `traffic`, `engagement` map to
`OUTCOME_*`; the rest are refused (they need a destination or promoted
object the plan does not carry). Bidding `lowest-cost`, `cost-cap`,
`bid-cap`; `manual` is refused. Targeting: country codes, age, and
interests found by exact name through Targeting Search; other places and
languages are refused (the pages read do not show their field).

**Paused always.** Campaign, ad sets, creatives and ads are made
`PAUSED`. `activate` is its own call and key: it switches on the
campaign's ad sets and ads, then the campaign. `pause` pauses the
campaign. `ads.stopAll(worker, client, { idempotencyKey })` pauses every
`ACTIVE` campaign of the account and says what it paused and what failed.
Nothing here raises a budget or a limit: `updateCampaign` only lowers,
`raiseTotal` is refused.

**Limits first.** The caller's `limit` is checked before any request. The
account is then read (currency, `spend_cap`, `amount_spent`, status,
`min_daily_budget`) and a total above what its own limit leaves, an
inactive account or a daily budget below the minimum is refused before a
write. Amounts are the account's own currency; minor units come from the
Currencies page offset (100 for AED; 1 for JPY and ten others; a currency
not in the table is refused). `setAccountLimit` sends the standard unit
(the Updating section) although the read is in minor units (the Fields
section); it reads the account back and puts the old cap back if it
did not land. `ads.readLimit` shows currency, limit, spent, left.

**Special categories.** The caller must state one. For housing,
employment, credit and financial products and services the connector
refuses audiences the Special Ad Categories page bars (interests, ages
other than 18 to 65+, lookalikes and retargeting); it applies this
whatever the countries. It passes the declared category to Meta.
Politics and gambling are passed; their authorisation steps were not
read.

**Boost.** There is no boost call: a boost is a paused campaign, ad set,
creative (`object_story_id`) and ad. The port gives a boost only a post
and two amounts, so the caller adds `meta` (limit, category, countries,
days, objective, goal, billing event). Only Facebook posts; Instagram
posts are refused.

**Spend and results.** `readSpend` and `readResults` for `meta-ads` read
account insights by day at campaign, ad set and ad level. A figure Meta
left out is `"not given"`, never 0; a day without a row is in `notGiven`;
a campaign the store does not know is in `unmapped`. Each row carries its
own `attribution_setting`; no `action_attribution_windows` is asked, so
Meta's default holds, as the page says. The shape of `results` and
`cost_per_result` is not on the pages read, so they pass on as data.

**Refused.** `createAudience`: the `saved_audiences` page says creating
is not possible there and its node page was not found; a customer list
needs the client's consent record, which this unit does not hold, so
what it would take is that record checked, then the hashed upload and
Meta's terms (not read). `raiseTotal`, `readInvoices`: not offered.

**Permissions for the owner's steps.** `ads_management` (and `ads_read`)
on the user token; standard access for the owner's own ad account,
advanced access (app review) to manage other people's; the Marketing API
Access Tier feature for production rate limits; a payment method on the
account; for special categories a business admin accepting the
non-discrimination policy.

**Live paid proof.** `MARKETING_META_ADS_LIVE=1` with
`MARKETING_META_TOKEN`, `MARKETING_META_AD_ACCOUNT` and
`MARKETING_META_OUT`: reads the limit,
reads seven days of spend and pauses what runs. Run it only on the
owner's word.

## The paid side under the same rules

Every paid write goes through the same `once` claim (a key is held by
one call, in one process or several over one ledger). A `sending` step
is noted before each request that can spend or make an object:
creating a campaign, ad set, creative or ad, switching an object on,
setting the account's limit (and putting it back), and lowering a
campaign. A repeat that finds one with no answer refuses with the
final outcome "outcome unknown: look at the account" and sends
nothing. Pausing and stopping everything are safe to repeat, so they
carry no such step. The chosen ad account is kept in the ledger, so
with `storeLedger` every connector over the Store sees it. Ids are
digits, Meta's words and the token are scrubbed as elsewhere, and the
scrubbed set for `meta-ads` is dropped on unlink.
