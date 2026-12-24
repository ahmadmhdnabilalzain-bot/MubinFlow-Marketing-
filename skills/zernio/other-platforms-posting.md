# LinkedIn, YouTube, Threads, X, Pinterest, Snapchat, Google Business

Verified: 2026-12-13

## When to read

When a client's piece goes to any platform not covered by
[Instagram](instagram-posting.md), [Facebook](facebook-posting.md)
or [TikTok](tiktok-posting.md). Each section is the rules that make a
post fail or land badly.

## Map

Order: LinkedIn, YouTube, Threads, X, Pinterest, Snapchat, Google
Business. Last: "Which platforms the service offers by default".

## LinkedIn

- Caption 3,000 characters; up to 20 images, or one video, or one
  document (PDF, PPT, PPTX, DOC, DOCX); never mixed. Also polls and
  reposts [S27].
- Video: a member post takes 15 minutes, a Page video 10 (LinkedIn's
  older page), 5 GB (linkedin.com/help/linkedin/answer/a7174587 and
  a1311816, read 2026-12-23). Zernio states 10 and 30 [S27]; keep
  ours under 10.
- LinkedIn rejects duplicate content with `422`, even when the
  earlier post is weeks old. Never re-post the same text; change it
  [S27].
- Mentions: put the profile or company address inside `@[...]` in
  `content`, `customContent` or `firstComment` [S27].
- Edit published text only; there are no direct messages through the
  API; comments work on organisation pages only [S27].

## YouTube

- Title 100 characters, description 5,000, tags 100 each and 500
  combined, in the top-level `tags` array [S28].
- A scheduled public video is uploaded early as private and released
  by YouTube at the time [S28]. Check the channel at the slot, not
  the upload moment.
- Shorts are detected from duration and aspect ratio; no flag [S28].
- Thumbnail JPEG, PNG or GIF up to 50 MB; edit published description
  only, title and tags by a separate call [S28].
- Unverified channels: 15 minutes; verified: 12 hours [S28].
- Analytics quota can answer `503` with `Retry-After`; see
  [analytics](analytics.md) [S12].

## Threads

- 500 characters. A caption copied from LinkedIn, Facebook or
  Instagram fails with "Param text must be at most 500 characters
  long"; send a shorter `customContent` [S29].
- Up to 20 images in a carousel (Zernio's 10 with a video is
  [unverified]); one video MP4 up to 1 GB and 5 minutes; text,
  image, video, carousel
  and thread sequences [S29].
- 250 API posts per 24 hours; a restricted Instagram account cannot
  publish to Threads [S29].

## X

- 280 characters free, 25,000 with Premium; a link counts 23
  characters, an emoji 2; X rejects text it already has [S33].
- Threads through `threadItems` [S33].
- Cost: $0.015 a post, $0.200 with a link, from the prepaid balance;
  at a $0 balance a post returns `402` `insufficient_balance` with a
  `funding_url` [S5][S33].
- Daily cap 50 posts [S12].

## Pinterest

- Title 100, description 800, one image or one video per pin. Send
  `boardId` on every post or the pin lands on whichever board
  Pinterest returns first; with no board the post fails [S32].
- The `link` field is what drives traffic; a pin keeps surfacing for
  3 to 6 months, so title and description matter more than the hour
  [S32]. Daily cap 25 [S12].

## Snapchat

- Needs a Public Profile. Post types Story, Saved Story, Spotlight.
  One image or video per post, 9:16, MP4 5 to 60 seconds up to
  500 MB; Spotlight description 160 characters, Saved Story title
  45 [S30].
- No inbox; analytics are views, unique viewers and shares [S30].

## Google Business Profile

- Verified location required. Caption 1,500 characters through this
  tool (Google's help page states no limit; test the preview); one
  image
  JPEG or PNG up to 5 MB, at least 400 x 300 px; no video. Post types
  text, text plus image, text plus call-to-action, event and offer
  [S31].
- A post stays visible about 7 days before Google archives it, so
  post at least weekly. Per-post insights were retired by Google;
  only location-level analytics remain [S31][S34].

## Which platforms the service offers by default

The content service posts where the client can feed content for
90 days (the social media manager's platform strategy playbook).
For a UAE SME the default set is Instagram, TikTok and Facebook,
adding LinkedIn for B2B, YouTube for long video and Google Business
for a place people visit [judgment]. X, Pinterest and Snapchat are
added only on a client's request, because of the extra account cost
and the X pass-through [S5][S33].

## Failure modes

- One caption sent to every platform; the lowest limit decides
  whether the shorter platforms fail [S29][S33].
- A LinkedIn text posted twice [S27].
- A pin with no `boardId` [S32].
- A Google Business post left for a month; it is archived at about
  7 days [S31].
