# Scopes and access levels

Verified: 2026-12-13

## When to read

Before building any Connect link, and when a client asks "what can
you do on my account?". The content service asks for posting
rights and read-only numbers (LEDGER 4ul); this file says how to ask
for exactly that.

## Map

When you need the areas, read "The five areas". For the posting-only
link, read "Posting only". For analytics before and after, read
"Read-only". For cost of idle accounts, read "Parking".

## The five areas

The flow asks for every scope Zernio supports unless `scopes` lists
the areas used: `posting`, `analytics`, `comments`, `messaging`,
`ads` [S2].

- `posting`: publish, schedule, edit, delete.
- `analytics`: read post and account metrics.
- `comments`: read and reply to comments; also needed for a first
  comment, so a posting-only account skips first comments [S2].
- `messaging`: read and send direct messages.
- `ads`: ad accounts and campaigns; a separate connect on Zernio's
  app [S2].

A `posting`-only account cannot read analytics or the inbox. Adding
an area means connecting again [S2].

## Posting only (the content creation and scheduling service)

- Link: `GET /v1/connect/{platform}?profileId=...&scopes=posting`
  plus `welcome=true` and the agency's brand [S2].
- Consequence 1: no first comment. A link the client wants under a
  post goes in the caption or the link field. Write that in the
  month grid, not as a surprise [S2].
- Consequence 2: no analytics, so no own-hours method (from 40
  posts) and no before-and-after in the period report. So ask for
  `scopes=posting,analytics` at the first connect and drop to
  posting alone only if the client refuses; analytics is read-only
  data and does not widen posting [judgment].
- Consequence 3: no comment or message replies on this service, ever.
  They belong to the ads management service (LEDGER 4uo), whose link
  adds `comments` and `messaging`.
- Rejected platforms: Bluesky, Telegram, Discord, Snapchat and
  WhatsApp refuse `scopes`; their consent screen cannot be reduced
  [S2]. Snapchat connects with its fixed screen; state that to the
  client, since posting-only is not possible there.
- On TikTok, `scopes` trims only analytics, comments and messaging;
  the video scopes always come, because TikTok's Accounts API
  refuses to reconnect without them [S25].
- On Facebook, `pages_manage_metadata` comes with every area but
  analytics, because it subscribes the Page to webhooks [S23].
- Facebook and Instagram Facebook-Login dialogs also request the
  `ads` scopes unless `scopes` trims them; always pass `scopes` so
  the consent screen does not ask for ad rights [S19][S23].
- Check after connecting: the Account health call shows `canPost`
  and `canFetchAnalytics` per account; a scope not asked is absent
  from `permissions` [S2].

## Read-only

`scopes=read` expands to analytics, comments_read and messaging_read
and never posts, replies or sends [S2].

- Use for the ads management service's "insights before we started"
  baseline on an account the agency does not yet manage.
- A write answers `403` `account_read_only`, with
  `details.requiredScope` naming the area [S2][S11].
- Where a platform cannot split read from write (Meta comments and
  inbox, X, TikTok, Reddit, YouTube), the consent screen asks for
  the same scopes as the write area and Zernio refuses the writes
  itself [S2]. Say that to the client: the consent screen may read
  wider than the access the agency uses.
- Scheduled posts already queued on a read-only account fail with a
  reconnect message [S2].
- Google and Microsoft reject `read` with `400` [S2].

## Presets on the client's side

Zernio's own OAuth consent screen (for apps built on Zernio) offers
Recommended, Full access, Read only and Custom; writes to `ads:write`
start at Read [S36]. That screen is for apps that sign in through
Zernio; the agency's client Connect link is the platform's own page
[S2][S36].

## Parking

Past 100 connected accounts an account can be parked: still connected,
not billed. It must be connected 30 days first; after unparking it
cannot be parked for 30 days. While parked no platform call is made.
A call that needs the platform answers `409` `account_parked`.
Unparking is instant and waiting scheduled posts then publish [S2].
The first 100 accounts always bill [S2][S5].

## Failure modes

- Asking for full access "to be safe". It breaks the owner's promise
  of posting rights only and widens what a leaked key can do.
- Connecting an ad account for a scheduling client: it adds a billed
  account and ads rights nobody asked for. A Page, its Instagram and
  a Meta ad account are 3 accounts [S5].
- Promising analytics on a `posting` account.
