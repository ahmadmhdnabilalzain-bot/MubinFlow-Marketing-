# Phase 1: the client's figures, the rivals' figures, the targets

ROLE: WORKER

Five workers, one part each: your kickoff message says which part
and which branch. `docs/briefs/p-common.md` binds you (how you
work, adapters, checks, rules, report). Report to the lead (the
session named in your kickoff message).

Read first, all parts: `docs/briefs/p-common.md` and what it names;
this brief whole (the parts depend on the names fixed here);
`LEDGER.md` 4ax, 4az, 4ba, 4bc; `docs/research/s3-meta-1.md` to
`-3.md` and `docs/research/s4-sg-*.md` (what was read of the
platforms; read the platforms' own pages again for anything you
build on); then what your part names.

## Why

An agency is judged by one thing: a large, visible improvement in
the client's own figures for what the client spends. Before any
content is made the product must know, in figures, where the
client stands, where the five leaders of its field stand, and what
it is aiming at. Today the product has the documents for this (the
research dossier, the competitor watch, the measurement plan) and
no real figure behind any of them: the only connector is a
demonstration and nothing reads a rival.

## Names and shapes fixed for every part

**Public figures** are what anyone can see of a business's account
on a platform. Two records, in the contract
(`marketing-public-figures.ts`), every field as data:

- `MarketingPublicAccount`: `platform` (a `MarketingPlatform`),
  `handle`, `address`, optional `nameData`, `followers`,
  `following`, `postCount`, `verified`; `readAt`; `source` (one of
  `instagram-business-discovery`, `youtube-data`, `provider`, with
  the provider's name beside it); `notRead` (rows of `what` and
  `why` for each figure the source did not give).
- `MarketingPublicPost`: `platform`, `handle`, `id`, `address`,
  `postedAt`, `kind` (`reel`, `video`, `short`, `image`,
  `carousel`, `story`, `other`), optional `likes`, `comments`,
  `views`, `shares`, `saves`, `seconds`, `captionData`,
  `mediaAddress`; `readAt`; `source`.

A figure that the source does not give is absent and named in
`notRead`; it is never 0 and never estimated.

**The port** `MarketingPublicFigures`
(`packages/marketing/src/marketing/ports/public.ts`, with its "off"
form): `account(client, { platform, handle })` and `posts(client,
{ platform, handle, since, max })`, the second answering `posts`
and `complete` (false when the source cut the list). An adapter
serves the platforms it can and refuses the rest `not-offered`. A
host may put several adapters behind the one port, the first that
offers a platform answering (Instagram: the client's own grant
before a provider).

Parts B, C and D: until part A1 is merged, declare the port and the
two records in one file `src/shape.ts` of your package, exactly as
fixed here; the lead replaces it with the product's own at the
join.

**The client's own figures** come through the existing connector
port (`ports/connector.ts`: `read`, `readResults`, `accountState`)
and the existing tool `platform_read`. Nothing new is invented for
them.

**Measures** are computed in the engine, never by an agent's
arithmetic (`packages/engine/src/marketing/measures*.ts`), each
answering a value, the count it rests on and what it could not
use: engagement of a post by followers (likes, comments, and
shares and saves where given, over followers); by reach where
reach is known; views of a film over followers; posts a week, all
and by kind; the share of each kind; the median and the best of a
set; growth of followers a week from two readings; the gap of a
client's measure to the leaders' median and best.

**Targets**: a record `MarketingGrowthTargets` for a client and a
period: rows of `measure`, `platform`, `baseline` (value, span of
28 or 90 days, the reading it rests on, or "no reading yet"),
`low` and `high` at 30, 60 and 90 days, `paidPart` and
`unpaidPart` where the measure has both, `basis` (words) and
`readBy` (which read, how often). A target is a range with its
basis; standing is judged against `low`.

## Part A1: public figures in the product (`claude/p1-figures`)

Time limit 150 minutes. Files: the two records and the port above;
the memory host's "off" form and a scripted form for tests;
collections for the readings (an account reading for a day, a post
reading); a tool `public_read` (contract, tool host, protocol, the
tool counts, generated agent files); the engine's measures.

1. `public_read` takes a platform, a handle, and either "account"
   or "posts" with `since` and `max`. Callers: the marketing
   strategist, the marketing analyst, the social media manager and
   the PPC specialist. It reads any public business account: the
   rule of the site viewer (only named rivals) does not apply,
   because only fixed provider addresses are called. Each read is
   stored and counted against the task (limits as data: 40
   accounts and 600 posts a task) and written to the audit.
2. The answer is data with the notice that it is what the source
   showed on that day; `notRead` is passed on; nothing is filled.
3. The measures as pure functions with property tests: a post with
   no followers figure gives "not known", never a division by
   nought; a set of fewer than five posts says so beside its
   median.
4. A reader for agents: `public_read` with "measures" answers the
   engine's measures over the stored readings of a handle for a
   span, so that an agent quotes computed figures.
5. Proof: a scripted adapter with two made-up accounts (one rich,
   one that hides likes): an agent's read stores readings, the
   measures come back with their counts, the hidden figure is
   named in `notRead` and left out of the measure.

## Part A2: targets (`claude/p1-targets`)

Time limit 150 minutes. Files: the targets record, its collection,
the engine's projection and standing
(`packages/engine/src/marketing/targets*.ts`), the measurement
plan's contract and the recommendation's tiers where they must
carry targets, the host checks, the packs' templates and examples
these change (`performance-lead`, `marketing-analyst`,
`account-manager`: only what the changed shapes force).

1. **Projection is arithmetic in the engine**, shown with its
   inputs: unpaid reach from posts a week by kind and the median
   reach of the client's own posts of that kind; paid reach from
   the boosting sum and a cost for a thousand people reached;
   profile visits from reach by the client's own ratio. Each input
   names its source: the client's own reading, the leaders'
   median, or a published figure with its address and date kept as
   operator data that goes stale like a price table. An input with
   no source makes the row say "no basis yet", and no number is
   written.
2. **A target row is refused** without a baseline reading or the
   words "no reading yet: the first reading is the baseline";
   without a basis; where `low` is above `high`; or where its
   words promise (the contract's `marketingPromises` rule stands:
   a target is stated as a target).
3. **Standing**: for a row, a day and a reading: ahead, on course
   or behind against a straight line from the baseline to `low`,
   with the shortfall in the measure's own unit.
4. **Where targets live**: the record is the machine's; the
   measurement plan shows the same rows (the host refuses a plan
   whose rows differ from the record); each tier of the agency's
   recommendation carries its own rows, because a larger sum
   reaches further. Say what you changed in each shape.
5. **The earlier rule "no number" is replaced** (`LEDGER.md` 4be):
   find where a contract or a pack bars a number in a result and
   make it bar a guarantee instead. List each place in your report.
6. Proof: a made-up client with 28 days of readings and two tiers:
   the projection gives each tier's rows with the arithmetic; a row
   with no basis is refused; on day 14 a reading below the line is
   "behind" by the stated amount.

## Part B: Meta (`claude/p1-meta`)

Time limit 180 minutes. A new package `packages/connect-meta`
(`@payroll/marketing-connect-meta`): the connector port for the
platforms `instagram` and `facebook`, reading side, and the public
figures port for Instagram.

1. `link` takes a token the client granted, finds the Page and the
   Instagram professional account behind it, checks which
   permissions the token holds and stores the connection with what
   is missing named; `refresh`, `unlink`, `accountState`,
   `capabilities`.
2. `readResults` and `read` (question `results`): the account's
   figures by day for a span (reach, views, profile visits,
   follows, interactions, link taps, as the platform names them
   today), the audience (places, ages, the hours followers are
   online), and each post's figures. A figure the platform has
   withdrawn or renamed is reported under its current name with
   the old one beside it; one it no longer gives is in `notRead`.
3. Public figures for Instagram through the client's own grant
   (the platform's business discovery): account and recent posts
   of another professional account by its handle.
4. Every writing operation refuses `operation-not-offered` in this
   unit, with a test for each.
5. Limits: the platform's rate limits are read from its answers
   and respected; a `rate-limited` answer says when to come back.
6. The live proof (`MARKETING_META_LIVE=1`): link, 28 days of
   results, one business discovery, output outside the repository.

## Part C: Google (`claude/p1-google`)

Time limit 150 minutes. First merge `origin/claude/s4-fl` (the
field library; its `sources.ts` has the interface for a maps
source). A new package `packages/connect-google`.

1. Places: the field library's maps source for a field's map
   category and a city: name, place id, rating, count of ratings,
   price level, status, website, types. Only what the terms let
   be kept is stored (say what they say; the place id may be
   kept).
2. YouTube: the public figures port for `youtube` (a channel by
   handle, its recent films with views, likes, comments, length).
3. PageSpeed: for an address and a view (mobile, desktop): the
   laboratory figures and, where the service has them, the figures
   from real visitors, as data with what was not given.
4. The live proof (`MARKETING_GOOGLE_LIVE=1`): one field and city
   through Places, one channel, one address through PageSpeed.

## Part D: a data provider (`claude/p1-provider`)

Time limit 120 minutes. A new package `packages/public-provider`:
the public figures port for `tiktok`, `facebook` and `instagram`
through one data provider's interface (Apify: an actor run by its
"run and get the items" call). Off unless a token is stored; the
owner's providing the token is his decision to use it.

1. One actor for each platform, named in data with the date its
   page was read, its input, the fields it returns and its price;
   each mapped to the two records, with `source` `provider` and
   the provider's and the actor's names.
2. A run is bounded (accounts, posts, time, cost as options with
   low defaults); a run that would exceed the bound is refused
   before it starts.
3. `mediaAddress` is passed on where the actor gives one; nothing
   is downloaded here.
4. The live proof (`MARKETING_PROVIDER_LIVE=1`): one public
   business account on each platform.

## Out of scope, all parts

Publishing and every writing operation; the documents and packs
except where A2 names them; the page that shows a run;
`HANDOVER.md`, `LEDGER.md`.
