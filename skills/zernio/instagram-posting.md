# Instagram through Zernio

Verified: 2026-12-13

## When to read

When a client's piece goes to Instagram as a feed post, carousel,
Reel or Story. Caption limits and the first comment are in
[captions](captions-and-first-comment.md).

## Map

For limits, read "Quick limits". For each format, read its heading.
For options, read "Fields that change the post". For the quota, read
"The 100-post window".

## Quick limits

- Caption 2,200 characters; the first 125 show before "more" [S19].
- Image post: JPEG or PNG, 8 MB. No text-only posts: every post
  needs media [S19].
- Carousel up to 20 items, images and videos mixed, all in the
  ratio of the first item; each video about 90 seconds at most
  [S20][S22].
- Reels: MP4 or MOV up to 300 MB, up to 15 minutes. Story video up
  to 100 MB and 60 seconds [S19].
- 100 posts per rolling 24 hours per account, all types together.
  Read what is left with the publishing-limit call and compare with
  `quotaTotal`; do not hard-code 100 [S19].

## Formats

- **Feed**: one image, no `contentType`. A single video never
  publishes as a feed video; it becomes a Reel [S20].
- **Carousel**: two or more items; alt text per image slide [S20].
- **Reel**: one video, no `contentType`. `shareToFeed` (default
  true) false shows it in the Reels tab only [S20][S21].
- **Story**: `contentType: "story"`. Stories last 24 hours, show no
  caption and get no link sticker through the Graph API [S20]. One
  media item only; give the Story entry its own `customMedia` when
  the request has several [S20].
- Feed and Story in one request: list the account twice, once
  without `contentType` and once with `story` [S20].

## Fields that change the post

All go in `platformSpecificData` on the Instagram entry [S21]:

- `collaborators`: up to 3 usernames of public Business or Creator
  accounts; Instagram and Facebook Page Reels only. Not on Stories.
- `userTags`: images need `x` and `y` between 0 and 1; Reels ignore
  coordinates.
- `trialParams.graduationStrategy`: `MANUAL` or `SS_PERFORMANCE`.
  Trial Reels are shown first to non-followers.
- `thumbOffset` (ms) or `instagramThumbnail` (JPEG or PNG, 1080 x
  1920). The cover cannot be changed after publishing.
- `audioName`: renames the Reel's own audio; set at creation only.
- `audioConfiguration`: catalogue audio; Facebook Login only; not on
  Stories, images or carousels.
- `muteAudio`: strips the audio track for good.
- `isAiGenerated`: the AI label, set at creation; Meta cannot add it
  later.
- `isPaidPartnership`, `brandedContentSponsors` (up to 2): the
  paid-partnership label; Facebook Login only; Stories reject it.
  Instagram does not return the label when reading the post back.
- `commentsEnabled`: false turns comments off right after publishing
  (best effort). Default stays true; set false only if the client
  asked in writing. Replies belong to the ads management service
  (4uo), not this flag.
- `locationId`: the numeric id of a Facebook Page with location data,
  not a place name; Zernio has no location search yet. A bad id
  fails the post at publish time. Stories reject it [S21].
- `firstComment`: needs the `comments` scope; not on Stories [S21].

## Decision rules for a UAE client

- Default format by goal: Reel for reach, carousel for saves, single
  image for an offer card, Story for a 24-hour reminder [judgment].
- Depart from a Story when the client needs a link: the API gives no
  link sticker, so post it by hand or send the link in a caption
  [S20].
- Mark `isAiGenerated` whenever the image or video was made with an
  AI tool; the label is permanent and cannot be added later [S21].
  The wider rule belongs to the compliance pack.

## The 100-post window

Four posts a week per platform is nowhere near 100. The window
matters for catch-up after an outage: do not release twenty late
posts at once; they would also trip Zernio's 25-an-hour cap, which
holds extras and posts them later [S12][judgment].

## Failure modes

- A video of a carousel slide over 90 seconds: generic Meta error
  [S22].
- Single video meant as a feed video; it posts as a Reel [S20].
- Catalogue audio on an Instagram Login account: rejected [S21].
- A location typed as a name: the post fails at publish [S21].
- Expecting an edit; Instagram has no edit API through Zernio [S9].
