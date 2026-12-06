# Stage 3 scout, formats (part 1): Instagram, Facebook Pages, TikTok

Read on 2026-12-06. `DOC` is `https://developers.facebook.com/docs`;
`TT` is `https://developers.tiktok.com/doc`. Status words as in
`s3-formats.md`. No recommendation is made.

## 1. Instagram professional accounts

Sources: DOC/instagram-platform/content-publishing,
DOC/instagram-platform/instagram-graph-api/reference/ig-user/media,
DOC/instagram-platform/instagram-api-with-facebook-login/
product-tagging (all verified, 2026-12-06).

- Short-form video: verified, yes. `POST /{ig-id}/media` with
  `media_type=REELS`, `video_url`. MOV or MP4, H264 or HEVC, AAC;
  3 seconds to 15 minutes; up to 300 MB; 23 to 60 fps; width up to
  1920; aspect 0.01:1 to 10:1 (9:16 advised); cover JPEG up to 8 MB.
  Reels cannot sit in carousels. Trial reels exist (`trial_params`).
- Carousel: verified, yes. `media_type=CAROUSEL`, `children` up to
  20 images or videos; all cropped to the first item (default 1:1).
- Static image: verified, yes. `image_url`; JPEG only; up to 8 MB;
  aspect 4:5 to 1.91:1; width 320 to 1440; `alt_text` for images.
- Repost a customer's content: not found. The Mentions guide reads
  media where the account is tagged; no publish call for another
  account's media was found. Permission step: not found.
- Text-only: not found (every container needs an image or video).
- Long-form video: partly. Only Reels (up to 15 minutes) found.
- Infographic: an image; same JPEG rule, 8 MB, aspect 4:5 to 1.91:1.
- Polls, quizzes, interactive: no. The media reference says
  publishing story stickers (link, poll, location) is not supported;
  mentioning users without a sticker is.
- Testimonial: no separate format. Paid-partnership label:
  `is_paid_partnership`, `branded_content_sponsor_ids`, up to 2
  sponsors, Facebook Login only, not on close-friends posts.
- Article, long text: not found.
- Stories: verified, yes. `media_type=STORIES`; image JPEG up to
  8 MB; video MP4 or MOV 3 to 60 seconds, up to 100 MB, aspect
  0.1:1 to 10:1 (9:16 advised); expire after 24 hours; user mentions
  allowed (`user_tags`, added 2025-07-09).
- Shoppable: partly. `product_tags` on image and carousel containers.
  Needs an approved Instagram Shop with a catalogue, an admin role on
  the Business Manager that owns the Shop, permissions
  `instagram_shopping_tag_products` and `catalog_management`, and a
  verified business for App Review. Eligibility check:
  `GET /{ig-id}?fields=shopping_product_tag_eligibility`.
- Limits: 100 API-published posts per 24 hours (50 stated for
  carousels, see contradictions); 400 containers per 24 hours;
  containers expire after 24 hours.
- Collaborators: `collaborators` on reel containers (names).
- AI label: `is_ai_generated=true` on the container; for carousels
  on the carousel container only (the page says children error).

## 2. Facebook Pages

Sources: DOC/pages-api/posts, DOC/graph-api/reference/page/feed,
DOC/graph-api/reference/page/photos, DOC/video-api/guides/
reels-publishing, DOC/page-stories-api, DOC/video-api/guides/
publishing (verified, 2026-12-06).

- Short-form video: verified, yes. Reels: `POST /{page}/video_reels`
  (upload to `rupload.facebook.com`, then publish). 3 to 90 seconds;
  aspect 16:9 to 9:16 accepted, 9:16 advised; at least 540 by 960
  pixels, 1080 by 1920 advised; 30 API-published reels per 24 hours.
  Reels can only be published to Pages.
- Carousel, multi-photo: verified, yes. Upload each photo with
  `published=false` (`temporary=true` if scheduled), then
  `POST /{page}/feed` with `attached_media[n]`. Photo count limit:
  not found. Link carousels: `child_attachments`; with
  `multi_share_optimized` in an ad, up to 10 shown 5.
- Static image: verified, yes. `POST /{page}/photos` with `url` or
  a file; up to 10 MB; location metadata stripped.
- Repost: not found. Feed reads "shared posts"; a publish call for
  another page's post was not found.
- Text-only: verified, yes. `POST /{page}/feed`, `message`, optional
  `link`; scheduling `scheduled_publish_time` (see contradictions).
- Long-form video: verified, yes. `POST /{page}/videos` with a file
  handle from the Resumable Upload API. Maximum length and size:
  not found.
- Infographic: image rule above (10 MB).
- Polls, quizzes: not found.
- Testimonial: no separate format. `sponsor_id`,
  `sponsor_relationship` ("Paid Partnership With") on videos.
- Article, long text: partly. Text posts only; Instant Articles not
  found.
- Stories: verified, yes. Page Stories API, task CREATE_CONTENT,
  `pages_manage_posts`. Photo up to 10 MB (jpeg, bmp, png, gif,
  tiff); video 9:16, 3 to 90 seconds, a video story up to 60 seconds,
  .mp4. Media used in a story cannot have been used in an earlier post.
- Shoppable: not found (Page post `call_to_action` for links only).
- AI label: not found on the pages read (see part 2, section 9).

## 3. TikTok

Sources: TT/content-posting-api-reference-direct-post,
TT/content-posting-api-reference-photo-post,
TT/content-posting-api-media-transfer-guide,
TT/content-posting-api-reference-query-creator-info,
TT/content-sharing-guidelines (verified, 2026-12-06).

- Short-form video: verified, yes. Direct Post; MP4, WebM, MOV;
  chunked upload, chunks 5 to 64 MB (last up to 128 MB), up to 1000
  chunks, sent in order; `PULL_FROM_URL` needs a verified domain.
  Length limit per creator: `max_video_post_duration_sec` from the
  creator-info call. 6 requests per minute per token.
- Carousel, photos: verified, yes. `/v2/post/publish/content/init/`,
  `media_type=PHOTO`, up to 35 image URLs on a verified domain,
  cover index; title up to 90, description up to 4000 characters;
  `auto_add_music`. Photo file types and 20 MB: first round,
  `s3-others-2.md`.
- Static image: the photo post with one image.
- Repost: not found.
- Text-only: not found.
- Long-form video: partly; length is each creator's own maximum.
- Polls, quizzes, stories, shoppable: not found.
- Testimonial: no format. Commercial content flags
  `brand_organic_toggle` (labelled "Promotional content") and
  `brand_content_toggle` (labelled "Paid partnership"); branded
  content cannot be private; users must consent to the Music Usage
  Confirmation; the app may not add its own watermark or promotional
  text. Unaudited clients: 5 users per 24 hours and private posts
  only.
- Article, long text: partly (4000-character description on photos).
- AI label: `is_aigc=true` on video and on photo posts; TikTok adds
  the "Creator labeled as AI-generated" tag.
