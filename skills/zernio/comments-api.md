# Comments: reading, replying, and the comment-received event

Verified: 2026-12-14

## When to read

When a client says yes to comment replies (LEDGER 4gj), when a
dashboard must show new comments, or when a `comment.received`
delivery is missing or doubled. Without the client's yes the
account stays posting-only and none of this is called.

## Map

Reading: "Read". Replying: "Reply". The event: "The event". Limits:
"Rate limits". Mistakes: "Traps". The pick: "Choosing".

## Owner rule first

The agency replies to comments only if the client said yes, and only
inside the details the client confirmed (location, hours, price list
they approved). A general comment ("great video") needs no reply.
The agency never answers DMs, so the private-reply route stays off
unless the client names it in writing. Scope `comments` must have
been granted at connect; a posting-only account cannot call these
routes (see [scopes and access](scopes-and-access.md)).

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
| X | replies in own threads | own | event needs inbox on |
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
  Bluesky, Reddit and TikTok. X does not fire it. TikTok needs the
  Business app connection [S14602].
- Instagram, Facebook, Threads and TikTok are real time; the rest
  are polled, so minutes late [S14600][S14602].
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

## Rate limits

No comment-only limit is published; calls draw on the workspace
request budget in [rate limits and caps](rate-limits-and-caps.md)
(60 a minute to 2 accounts, 600 above) [S14603].

- Comment replies are free; private replies are DMs and count as
  outbound messages [S14600].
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
- Calling private reply because the route exists; it breaks 4gj.

## Choosing

- Client said no to replies: do not request `comments`; posting only.
- Client wants awareness, no replies: scope `comments_read` where
  the platform can split it, and the event as a log line.
- Client approved replies on set topics: the event feeds a queue the
  client's own team clears; the agency replies only from the
  confirmed details, with a key on each call.
- Spam on an Instagram or Facebook post: hide, not delete; hide can
  be undone and the author still sees it.
- Question needing a price or booking: the reply points to the
  client's WhatsApp or booking link; never settle it in comments.
- High volume or a TikTok-heavy client: webhook, not polling.
