# Captions, links and the first comment

Verified: 2026-12-13

## When to read

When one piece goes to several platforms and the caption, link or
first comment must be fitted to each.

## Map

For limits side by side, read "Limits". For per-platform captions,
read "Fitting one piece". For links, read "Where a link goes".

## Limits

| Platform | Caption or text limit | Source |
|-|-|-|
| Instagram | 2,200; 125 show | [S19] |
| Facebook | 63,206; about 480 show | [S23] |
| TikTok video | 2,200; photo title 90, photo text 4,000 | [S25] |
| LinkedIn | 3,000 | [S27] |
| YouTube | title 100; description 5,000 | [S28] |
| Threads | 500 | [S29] |
| X | 280 free; 25,000 Premium | [S33] |
| Pinterest | title 100; description 800 | [S32] |
| Snapchat | Spotlight 160; Saved Story title 45 | [S30] |
| Google Business | 1,500 | [S31] |

X counts an emoji as 2 and any link as 23 [S33]. Other platforms'
counting of emoji and Arabic is not stated on the pages
[unverified]; run the real caption through the checker with a margin
of 10 per cent [judgment].

## Fitting one piece

- Default: write the caption once for the platform with the most room
  that the client uses, then a short `customContent` for each lower
  platform. A platform with no `customContent` receives the shared
  `content` and fails if it is over its limit [S29][S33].
- Social captions are written in the languages the client chose
  for the order (5bf): language is asked every order and there is no
  default. Each language has its own caption. Send each to its own
  entry, not both stacked, when the platform's limit is short
  [judgment].
- Hashtags: three to five on Instagram (its app help page allows 5 at
  most) and on TikTok (house rule). TikTok photo titles strip them
  [S26]; caption hashtags count toward the limit.
- Mentions: LinkedIn uses `@[address]` syntax in the caption or the
  first comment [S27].

## Where a link goes

- Instagram captions carry no clickable link; put the link in
  `firstComment` or the bio. That needs the `comments` scope, which
  a posting-only connection does not hold [S21][S2]. On a posting-only
  account the link goes in the bio and the caption says "link in
  bio"; write that into the month grid.
- Stories get no link sticker through the API [S20].
- Pinterest's `link` field drives clicks [S32].
- X charges $0.200 for a post with a link against $0.015 without
  [S33]; keep the link out of the post when the offer does not need
  it.
- LinkedIn and Facebook captions carry links.

## The first comment

- `firstComment` works on Instagram feed posts and carousels, on
  Facebook feed posts and Reels, on LinkedIn and Threads; never on
  Stories, and Facebook skips it on a draft [S21][S24][S27][S29].
- Zernio posts it after publishing and it needs the `comments` scope
  [S2]. The agency posts the first comment only as part of the signed
  caption set; replies to others' comments are the ads management
  service's (4uo), never this service's.
- Decision rule: use a first comment for a link and for the bulk of
  hashtags only when the client's account is connected with comments
  rights; otherwise use the caption [judgment].

## Failure modes

- A shared caption over the lowest limit; the shorter platform fails
  at publish time [S29][S33].
- A first comment on an account connected posting-only: skipped
  without error [S2].
- An Arabic caption pasted from a design file with direction marks
  left in; strip them before counting and posting [judgment].
