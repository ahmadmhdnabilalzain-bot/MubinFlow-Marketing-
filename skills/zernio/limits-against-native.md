# What Zernio cannot do against each platform's own app

Verified: 2026-12-14

## When to read

Before promising a client a format, a sticker, a link or an edit, and
when a client asks why a post looks different from one made by hand.
Each line is something the platform's own app can do that the route
does not, or does differently.

## Map

By platform: Instagram, Facebook, TikTok, LinkedIn, YouTube, Threads,
X, Pinterest, Snapchat, Google Business. Then the route-wide limits.

## Instagram

- No text-only posts; every post needs media [S19].
- Stories: no link sticker, no caption, one media item per entry
  [S20]. The page names only the missing link sticker; music,
  poll, question and countdown Story stickers are not offered anywhere on
  it, so promise none [S20][judgment].
- Catalogue audio, the paid-partnership label and ads scopes need
  Facebook Login; an Instagram Login account cannot use them [S19].
- No edit of a published post; the cover cannot change after
  publishing; the AI label cannot be added later [S9][S21].
- Location is a Facebook Page id with location data, not a search by
  name [S21].
- Published-post readback omits the paid-partnership label [S21].

## Facebook

- No personal-profile posting; a Page only [S23].
- Page Stories show no caption [S24].
- Meta's 30 Reels a day and Zernio's 250 posts a day cap the Page
  [S23].
- Facebook rejects images over 4 MB in practice [S23].

## TikTok

- A Business-app account posts public videos only; a non-public video
  goes through a Creator Inbox draft [S25].
- Content moderation is stricter through the API than in the app
  [S25].
- No edit of a published post; analytics are limited [S9][S25].
- Direct messages are replies only [S25]; the ads management service
  answers them (4uo), not the content service.

## LinkedIn

- No direct messages; comments through the API on organisation pages
  only; a duplicate text is refused even weeks later [S27].

## YouTube

- No chosen Shorts flag; Shorts follow duration and ratio [S28].
- A public scheduled video sits private until YouTube releases it
  [S28].
- Published title and tags change through a separate call; the
  description edits in place [S28].

## Threads, X, Pinterest, Snapchat, Google Business

- Threads: 500 characters; no edit API; no direct messages [S29][S9].
- X: a link post costs $0.200; edits need Premium and one hour [S33]
  [S9].
- Pinterest: no inbox through the API; edits blocked by a closed beta
  [S32].
- Snapchat: one image or video per post; no inbox; no carousel [S30].
- Google Business: no video; per-post insights retired [S31].

## Route-wide

- Zernio publishes through each platform's approved API; it cannot do
  anything that API does not offer, and a platform change can break a
  feature before the docs page changes. Re-read the page behind any
  promise [S1][judgment].
- Analytics are synced about every 90 minutes and cached, so a number
  can differ from the app's live figure [S34][S12].
- A held post (hourly cap, TikTok cap) posts later than its slot [S12]
  [S26].
- Scheduled posts need the account connected; a disconnect cancels
  them [S9].
- Zernio's consent screen names its own app, so a client sees
  Zernio's name, not the agency's [S2].

## Rule for the client message

Say what the route does, not what the platform could do: "we post
reels, carousels and photos at the time you approve; stickers and
link stickers on Stories we add by hand if you ask". Never promise a
format that this file lists as missing.

## Choosing

- Through Zernio or in the native app: through Zernio for feed posts,
  carousels, reels, plain video and text posts the client approved;
  the native app (by the client's own hand) for Stories that need a
  sticker, a link sticker or music, Story poll stickers and live
  features (a caption poll on a feed post is a separate add-on).
- A Story with a link: not through this route; put the link in the
  first comment or the bio and say so before the client expects it.
- A change to a published post: not an edit on Instagram or a cover
  swap; delete and repost only with the client's yes, and say what is
  lost (reach, comments).
- A promise the page does not cover: do not make it; read the
  platform page the same day and note the date in the hand-in.
- Not suited to this route: anything needing a platform feature that
  only the app offers; recommend the client does it, or defer.
