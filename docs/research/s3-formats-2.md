# Stage 3 scout, formats (part 2): X, YouTube, LinkedIn, Snapchat, GBP

Read on 2026-12-06. Status words as in `s3-formats.md`. `LI` is
`https://learn.microsoft.com/en-us/linkedin/marketing/
community-management/shares`. No recommendation is made.

## 4. X

Sources: docs.x.com/x-api/posts/creation-of-a-post and
docs.x.com/x-api/media/introduction (verified).

- Short-form video, long-form video: yes. Chunked upload then
  `media.media_ids`. Default account: 20 minutes, 8 GB; X Premium or
  verified: 125 minutes, 16 GB; minimum 0.5 seconds. The limits
  follow the posting user's account, not the developer plan.
- Carousel: partly. Up to 4 photos, or 1 GIF, or 1 video per post.
- Static image: yes. `tweet_image`, 5 MB, JPG, PNG, GIF, WEBP;
  GIF 15 MB.
- Repost: partly. Quote (`quote_tweet_id`) needs an Enterprise plan;
  a `clip` object shares a clip of another post's video; a repost
  scope is listed. Permission rule for customers' content: not found.
- Text-only: yes. At most 280 characters unless the account has
  Premium; `text` required unless media is given.
- Polls: yes. 2 to 4 options of 1 to 25 characters; 5 to 10080
  minutes. Quizzes: not found.
- Article, long text: partly (Premium accounts exceed 280; the
  exact limit not stated). Stories, shoppable: not found.
- Labels: `made_with_ai` (AI-generated media) and `paid_partnership`
  booleans on post creation.
- Other flags: `reply_settings`, `community_id`, `nullcast`.

## 5. YouTube

Sources: developers.google.com/youtube/v3/docs/videos/insert and
guides/uploading_a_video; support.google.com/youtube/answer/10059070
and /14328491 (verified).

- Short-form video: partly. `videos.insert` takes any `video/*`,
  up to 256 GiB, public, unlisted or private; a Shorts flag was
  not found. Help page: Shorts up to 3 minutes (in the app).
- Long-form video: yes, same call. Quota bucket: 1 unit per call,
  100 uploads a day and 100 a minute per project (default).
  Unverified projects are not forced private.
- Static image: not found (thumbnails page was read; community
  posts through the API: not found, no resource in the reference).
- Carousel, text, polls, stories, shoppable, repost: not found.
- Testimonial: video only; endorsement rules not found.
- AI label: help page "Disclosing use of GenAI content" requires
  disclosing realistic altered or synthetic content (a real person
  saying or doing something they did not, altered real events or
  places, realistic scenes that did not occur, music as the main
  focus), set in YouTube Studio ("AI use" setting). An API field:
  not found. Minor or non-realistic edits need no disclosure.

## 6. LinkedIn pages

Sources: LI/posts-api, images-api, videos-api, documents-api,
multiimage-post-api, poll-post-api (verified).

- Content table for organic posts: text only yes; images yes;
  videos yes; documents yes; article yes; carousels no (sponsored
  only); MultiImage yes; poll yes; celebration yes.
- Short and long video: yes. MP4, 3 seconds to 30 minutes, 75 KB to
  500 MB; captions file and thumbnail supported.
- Carousel: yes. MultiImage 2 to 20 images (`altText` up to 4,086
  characters). Documents (slide-style): PPT, PPTX, DOC, DOCX,
  PDF up to 100 MB and 300 pages.
- Static image: yes. JPG, GIF (up to 250 frames), PNG; under
  36,152,320 pixels.
- Repost: yes. Posts API "reshare" with `reshareContext.parent`
  (and root). Permission needed from the owner: not found.
- Text-only: yes (`commentary`).
- Polls: yes. Question up to 140 characters; 2 to 4 options;
  duration 1, 3, 7 or 14 days. Non-sponsored only.
- Article: yes. No URL scraping; the app sets title, description
  and thumbnail.
- Stories: not found. Shoppable: not found.
- Endorsements, AI label: not found (LinkedIn help page 404).

## 7. Snapchat

Source: developers.snap.com/api/marketing-api/Public-Profile-API/
ProfileAssetManagement and /Introduction (verified).

- Stories: yes. Create a media object (valid 24 hours), upload in
  parts of up to 32 MB (parts 1 to 35), then
  `POST /v1/public_profiles/{id}/stories`. Video MP4, 5 to 300
  seconds (long ones split into several Snaps); any resolution, but
  with a link sticker or captions it must be 9:16 or 16:9. Photos up
  to 4320 by 7680 pixels, any shape (letterboxed to 9:16). One
  caption of 1 to 250 characters, no emoji; one link per post.
- Short and long video: yes, as above. Static image: yes (story).
- Spotlight: the page describes permanent video Snaps; a create
  call was not found, only a read endpoint.
- Carousel, text, polls, repost, articles, shoppable: not found.
- AI label: not found (Snap support page 404).

## 8. Google Business Profile

Source: developers.google.com/my-business/content/posts-data and the
`localPosts` reference (verified).

- Static image: yes. `media[]` with `mediaFormat=PHOTO` and
  `sourceUrl`. Photo size and count limits: not found.
- Text-only: yes. `summary` with topic `STANDARD`.
- Types: Event, Call to action, Offer, Alert (`topicType`). Call
  to action button actions listed on the page include book, order,
  shop; the offer carries coupon code and terms.
- Shoppable: partly (button only). Video, carousel, polls, stories,
  repost: not found. AI label: not found.

## 9. AI-content labelling, summary

- Instagram: `is_ai_generated`. TikTok: `is_aigc`. X:
  `made_with_ai`. YouTube: Studio setting, rule on the help page.
- Facebook, LinkedIn, Snapchat, Business Profile: not found; the
  Meta business help, LinkedIn help and Snap help pages tried
  returned "page not found". Search was out of credits.
