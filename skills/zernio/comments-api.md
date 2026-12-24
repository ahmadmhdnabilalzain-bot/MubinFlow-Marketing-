# Comments: reading, replying, and the comment-received event

Verified: 2026-12-14

## When to read

For a client of the ads management service, which owns comment and
DM replies (LEDGER 4uo), when a dashboard must show new comments or
messages, or when a `comment.received` or `message.received`
delivery is missing or doubled. On the content creation and
scheduling service none of this is called: that account carries no
`comments` or `messaging` scope.

## Map

Reading: "Read". Replying: "Reply". The event: "The event". Direct
messages: "Direct messages". Limits: "Rate limits". Mistakes:
"Traps". The pick: "Choosing".

## Owner rule first

The ads management service answers comments and direct messages on
the client's accounts the moment they arrive (LEDGER 4uo), only inside
the details the client confirmed (location,
hours, the reply sheet they approved). A general comment ("great
video") needs no reply. Complaints, refunds, health, legal, prices or
offers the client did not confirm, anger and abuse are not answered:
they go to the client and the account manager. An urgent matter (levels
3 and 4) goes to the client's named person at once, by app alert and
email, repeated every 15 minutes until answered; a person in danger is
asked, in the public reply, to call the emergency number
(`org/settled/README.md`). WhatsApp stays out.
Scopes `comments` and `messaging` must have been granted at connect;
a posting-only account cannot call these routes (see
[scopes and access](scopes-and-access.md)).

## Read

- `GET /v1/inbox/comments` lists one row per post that has comments,
  newest first, across a profile: `id`, `platform`, `accountId`,
  `commentCount` [S14600].
- `GET /v1/inbox/comments/{postId}?accountId=...` returns the thread:
  each comment with `replies`, `from`, `canReply`, `canHide`,
  `isHidden` [S14600].
- `postId` takes the Zernio id or the platform's own id, so posts
  made outside Zernio work [S14600].
- Lists are cached and can lag a new comment by up to 10 minutes;
  the agency's own reply or delete refreshes that post at once
  [S14600].
- `nextCursor` pages correctly only with `sortBy=date` and
  `sortOrder=desc`; any other sort gives an empty or repeated second
  page [S14600].
- An account that fails is named in `meta.failedAccounts` while the
  others still return: read `meta.accountsFailed` on every call and
  treat above 0 as a reconnect task, not an empty inbox [S14600].
- With ads access, Meta ad comments return with `isAd: true`; filter
  with `platform=metaads` [S14600].

## Reply

- `POST /v1/inbox/comments/{postId}` with `accountId` and `message`.
  Add `commentId` to answer one comment; without it the reply is a
  new top-level comment on the post [S14600][S14601].
- Image attachment (`attachmentUrl`, public address) works on
  Facebook, Bluesky, LinkedIn, Threads and X only; elsewhere it is
  a 400. `attachmentType` applies to Facebook, Threads and X
  [S14601].
- LinkedIn only: `mentionAuthor: true` with `commentId` opens the
  reply with an @mention. At most 10 mentions; a name LinkedIn will
  not return gives `linkedin_mention_name_unavailable` [S14601].
- Bluesky needs `parentCid`, `rootUri` and `rootCid` [S14601].
- Send an `Idempotency-Key`. Same key and body replays the first
  answer (`Idempotent-Replayed: true`); same key with a different
  body is 422; a key still running is 409; keys last 24 hours, per
  credential and per exact path [S14601].
- After a 5xx or a timeout, list the post's comments before
  retrying. An empty list proves nothing [S14601].
- Moderation, by platform [S14600]:

| Platform | Hide | Delete | Note |
|-|-|-|-|
| Instagram | yes | any on own posts | private reply |
| Facebook | yes | any on own posts | private reply |
| X | replies in own threads | own | event: see below |
| Threads | top-level replies | own | no like |
| TikTok | yes | own | Business app only |
| YouTube | no | yes | approve, reject, hold |
| LinkedIn | no | any, on pages | mention author |

- Private reply (Instagram, Facebook): one per comment, within 7
  days. A second returns 400 with `privateReplyConsumed: true`; do
  not retry. A 502 with `privateReplyOutcome: "unknown"` may have
  been delivered: check the conversation first [S14600][S14601].

## The event

`comment.received` arrives on the account's webhook [S14602].

- Delivered for Instagram, Facebook, Threads, YouTube, LinkedIn,
  Bluesky, Reddit and TikTok. For X the pages differ (the webhook
  page says no event, the Comments page says only with the X inbox
  on): poll X [S14600][S14602]. TikTok needs the Business app
  connection [S14602].
- Instagram, Facebook, Threads and TikTok are real time; the rest
  are polled: minutes late, hours on a quiet YouTube or LinkedIn
  account [S14600][S14602].
- `id` is the dedupe key (also `X-Zernio-Event-Id`), identical on
  every retry: store it and drop repeats [S14602].
- Fields: `comment.id`, `postId` (null for posts made outside
  Zernio), `platformPostId`, `platform`, `text`, `author`,
  `createdAt`, `isReply`, `parentCommentId`, `post`, `account`
  [S14602].
- `author.isOwnAccount` marks the account's own comment. Meta
  re-delivers the account's own replies as comments: skip them or
  the product answers itself in a loop [S14602].
- `comment.ad` is present only on paid content. Instagram gives
  `ad.id` and `ad.title`; Facebook gives `promotionStatus` and
  `isDarkPost`: use `isDarkPost`, not the status [S14602].
- `instagramProfile` is absent for most first-time commenters; read
  absent as unknown, never "not a follower" [S14602].
- `truncated: true` means text was cut at about 125 KB; fetch the
  comment by id [S14602]. `test: true` is a sample, never real.

## Direct messages

Two events feed the reply desk, both on the account's webhook, both
subscribed at Connect: `comment.received` and `message.received`
[S14602][S14621][S14625]. Zernio names no separate Instagram or
Facebook DM event; `message.received` carries `message.platform`.

- Real time for Instagram and Facebook; Bluesky, Reddit and X are
  polled and can be minutes late [S14622]. TikTok DMs are outside
  the EEA, Switzerland and the UK only, and the person writes first
  [S14622]. LinkedIn, YouTube, Threads and Pinterest have no DM API
  [S14622]. WhatsApp is not answered (the ads management reply sheet).
- Where a platform has no real-time event, poll
  `GET /v1/inbox/conversations` every 5 minutes and read the new
  messages of each thread that changed [S14622][judgment].
- The loop guard: skip a message whose `message.direction` is
  `outgoing` (the account's own send), and any with
  `metadata.standby: true`, which another app owns [S14621].
- `id` is the dedupe key (also `X-Zernio-Event-Id`), identical on
  every retry: store it and drop repeats [S14621]. Comments dedupe
  on the same field [S14602].
- Fields: `message.conversationId`, `message.text`, `message.sender`
  (`id`, `name`, `username`), `message.attachments[]`,
  `message.sentAt`, `account.accountId` [S14621]. A story mention
  arrives as `share` with `originalType: "story_mention"`: a likely
  lead, not a document [S14621].
- Reply: `POST /v1/inbox/conversations/{conversationId}/messages`
  with `accountId` and `message`, an `Idempotency-Key` built from
  the event `id`. Delivery follows as `message.sent`,
  `message.delivered` or `message.failed` [S14622].
- Window: Instagram and Facebook allow a free reply within 24 hours
  of the person's last message. Later, `messageTag: "HUMAN_AGENT"`
  works up to 7 days, for replies a person typed; the agency's
  answer to a late thread goes to the client's team instead
  [S14623].
- Answer within 15 minutes, any hour of the day; the 5-minute poll
  is the slowest route that still meets it [judgment].
- Allowance and price: outbound DMs count, 10,000 a month per team
  free, then $1 per 10,000 ($0.0001 each); X DMs and SMS are billed
  apart. Received messages, comment replies and reactions do not
  count. With no card on file the send past 10,000 fails `403`
  `message_allowance_exceeded` [S14624].

## Rate limits

Calls draw on the workspace request budget in
[rate limits and caps](rate-limits-and-caps.md) (60 a minute to 2
accounts, 600 above), and reads of comments, ad comments and reviews
by key are also capped at 1,800 an hour for the workspace, each group
counted apart (read 2026-12-24) [S14603]. Use webhooks, not polling.

- Comment replies are free; private replies are DMs and count as
  outbound messages [S14600][S14624].
- Instagram's own limit can refuse a private reply with a 429 and
  `privateReplyOutcome: "not_sent"`: retry later [S14601].
- Reddit allows 1,000 requests per 10 minutes per connected user,
  shared by every operation; at 0 a call fails with the seconds to
  wait [S14603]. Read `Retry-After`; it is the clock.
- Rule: poll no faster than every 5 minutes for a client with no
  webhook; one thread read per post with a new count
  [judgment].

## Traps

- Replying to the account's own reply event: a loop. Filter first.
- Two replies after a timeout: use the key and list before retry.
- Reading a stale list as "no new comments" within 10 minutes.
- Treating a TikTok `isHidden: true` as the agency's act; TikTok
  filters hide comments with no reason given [S14600].
- Promising a hide on YouTube or LinkedIn; neither offers one.
- Private reply is a DM: use it only for a comment whose answer the
  reply sheet holds and only where the client named it in writing.
- Answering a message with `direction: outgoing` or `standby`: a
  loop or a taken thread.
- Replying to a complaint, refund, health or legal message.

## Choosing

- Client said no to replies: do not request `comments` or
  `messaging`; posting only.
- Client wants awareness, no replies: scope `comments_read` where
  the platform can split it, and the event as a log line.
- Client approved replies on set topics: the agency answers those
  from the confirmed details, with a key on each call; the rest goes
  to the client's own team.
- Spam on an Instagram or Facebook post: hide, not delete; hide can
  be undone and the author still sees it.
- Question needing a price or booking: the reply points to the
  client's WhatsApp or booking link; a price the client did not
  confirm goes to the client and the account manager.
- High volume or a TikTok-heavy client: webhook, not polling.
- Meta account: both events by webhook; others: poll every 5
  minutes.
