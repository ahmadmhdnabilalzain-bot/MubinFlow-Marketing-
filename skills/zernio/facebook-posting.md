# Facebook Pages through Zernio

Verified: 2026-12-13

## When to read

When a client's piece goes to a Facebook Page as a post, a carousel,
a Reel or a Story, or when a Facebook post fails.

## Map

For limits, read "Quick limits". For formats, read "Formats". For
the caps and the 368 block, read "Caps".

## Quick limits

- Caption up to 63,206 characters; the feed cuts at about 480 with
  "See more" [S23].
- Up to 10 images, JPEG, PNG or GIF, 4 MB each in practice. One video
  per post, MP4 or MOV, up to 4 GB [S23]. In the app every video is
  shared as a Reel, any length (since September 2025); through the
  Reels API 3 to 90 seconds, a Reel shared as a Page Story 60 [S23]
  (facebook.com/help/1041366099316573). Zernio's 240-minute feed
  figure is [unverified].
- 250 posts a day per Page (Zernio's cap), plus Meta's 30 Reels in
  any rolling 24 hours [S23][S12].

## Formats

- **Feed**: text, link, image, video or multi-image [S23][S24].
- **Link carousel**: set in `facebookSettings` [S24].
- **Reel**: `contentType: "reel"`, one vertical 9:16 video of 3 to 90
  seconds; `title` is separate from the caption; `collaborators`
  invites up to 10 other Pages after publishing, and any rejected
  come back in `failedCollaborators` [S24].
- **Story**: `contentType: "story"`; 24 hours, no caption [S24].
- **Draft**: `facebookSettings.draft: true` puts an unpublished draft
  in Publishing Tools; feed posts and Reels only; it expires after
  about 30 days; `firstComment` is skipped on a draft [S24].
- **First comment**: `firstComment`, feed posts and Reels, not
  Stories [S24]. Needs the `comments` scope [S2].
- **AI label**: `isAiGenerated`, only on feed videos, Reels and video
  Stories; other posts publish without it and with a warning [S24].
- **Geo-restriction**: `geoRestriction.countries`, up to 25 uppercase
  ISO codes; feed posts, videos and Reels, not Stories [S24].
- **Several Pages**: one connected account can post to several Pages
  [S23][S24].

## Decision rules

- Default: a Facebook post is a link or image with the caption's
  first 480 characters carrying the point, because the rest folds
  [S23][judgment].
- Use a draft when the client wants to publish by hand in Publishing
  Tools after a last look; it is not a way to hold a scheduled post
  [S24].
- Use `geoRestriction` only when a legal reason names the countries;
  a UAE client's offer is usually for UAE residents, but restricting
  the post hides it from the diaspora, so ask [judgment].

## Caps

- A Reel past Meta's 30 in 24 hours answers `429` naming Meta's limit
  [S12].
- Facebook's Page anti-spam block (code 368, subcode 1390008) is not
  retried; it often lasts a day or more, so retry hours later [S9].
- Tokens expire often; the `account.disconnected` webhook is the
  early warning [S23].

## Failure modes

- A caption cross-posted at 3,000 or more characters to a lower
  platform; set `customContent` [S33].
- A Reel longer than 90 seconds or not 9:16 [S24].
- An image over 4 MB; Facebook rejects it in practice [S23].
- Treating the Meta Ads connection as a posting connection; it is a
  separate account [S23].
