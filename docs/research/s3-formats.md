# Stage 3 scout, formats: what each platform lets an app publish

Scope: twelve kinds of content on eight platforms. Read on 2026-12-06
from each platform's developer pages by plain page fetch (the
search-and-scrape service was out of credits again). Facts are
`verified` (page named, read that date), `reported`, or `not found`.
No recommendation is made. Everything is about publishing through
the platform's own interface by a third-party app; nothing here says
whether an app is approved for it (see `s3-meta-1.md`, `s3-others-*`).

## Contents

- This file: the table, "Not found", "Contradictions"
- `s3-formats-1.md`: Instagram, Facebook Pages, TikTok
- `s3-formats-2.md`: X, YouTube, LinkedIn, Snapchat, Business Profile,
  and each platform's AI-content labelling rule

## The table

Cell words: `yes` (page shows an app can publish it), `no` (a page
says it is not supported), `partly` (some form, or with a catch),
`not found` (nothing readable; this is not a claim it is absent).
Columns: IG Instagram, FB Facebook Pages, TT TikTok, X, YT YouTube,
LI LinkedIn pages, SN Snapchat, GBP Google Business Profile.

Instagram, Facebook, TikTok, X:

| Kind | IG | FB | TT | X |
|---|---|---|---|---|
| Short-form video | yes | yes | yes | yes |
| Carousel, multi-image | yes | yes | yes | partly |
| Static image, photo | yes | yes | yes | yes |
| Repost customer content | not found | not found | not found | partly |
| Text-only post | not found | yes | not found | yes |
| Long-form video | partly | yes | partly | yes |
| Infographic (image) | yes | yes | yes | yes |
| Poll, quiz, interactive | no | not found | not found | yes |
| Testimonial (image/video) | yes | yes | yes | yes |
| Article, long text | not found | partly | partly | partly |
| Stories | yes | yes | not found | not found |
| Shoppable content | partly | not found | not found | not found |

YouTube, LinkedIn, Snapchat, Business Profile:

| Kind | YT | LI | SN | GBP |
|---|---|---|---|---|
| Short-form video | partly | yes | yes | not found |
| Carousel, multi-image | not found | yes | not found | not found |
| Static image, photo | not found | yes | yes | yes |
| Repost customer content | not found | yes | not found | not found |
| Text-only post | not found | yes | not found | yes |
| Long-form video | yes | yes | partly | not found |
| Infographic (image) | not found | yes | yes | yes |
| Poll, quiz, interactive | not found | yes | not found | not found |
| Testimonial (image/video) | partly | yes | yes | partly |
| Article, long text | not found | yes | not found | partly |
| Stories | not found | not found | yes | not found |
| Shoppable content | not found | not found | not found | partly |

How to read the cells (detail in the part files):

- Short-form video, YT `partly`: any video uploads; the Shorts
  designation through the API was not found.
- Long-form video, IG `partly`: only Reels (up to 15 minutes) were
  found; TT `partly`: the limit is set per creator; SN `partly`:
  5 to 300 seconds as a story.
- Testimonial: no platform has a separate testimonial format. The
  cell follows image or video publishing; endorsement and
  paid-partnership flags are in the part files. GBP `partly` is a
  photo post only; YT `partly` is video only.
- Carousel, X `partly`: up to 4 photos in one post, not a carousel.
- Reposting: LI reshare of a post is in the Posts API; X repost
  and quote exist, with quote on Enterprise only. A customer's own
  permission step was not stated on any page read.
- Shoppable, IG `partly`: product tags exist but need an approved
  Instagram Shop and App Review; see Contradictions. GBP `partly`:
  a call-to-action button whose action may be "shop"; no catalogue.

## Not found

- Instagram: text-only, repost, quizzes; a "Poll Attachment" item
  appears in the page menu but was not opened.
- Facebook: polls, repost by API, Page product tags, article or
  Instant Articles publishing; the photos page covers photos only.
- TikTok: stories, text-only, articles, carousel as a separate type,
  shopping content (TikTok Shop pages not read); a video size and
  length limit other than the per-creator maximum.
- X: stories, shopping, article publishing; X's AI-label policy page
  (the help page returned no text); poll option limits were read from
  the page's schema only.
- YouTube: posts to the Community tab through the API; any Shorts
  flag; the AI-disclosure field in the API (the help page names a
  Studio setting only); length of a Short through the API.
- LinkedIn: stories (the Posts API content table lists no such type;
  that is not a statement it is gone); AI label page (404); document
  post size beyond 100 MB and 300 pages.
- Snapchat: Spotlight posting (only the read endpoint was seen); AI
  label page (404); photo size limit for a story beyond 4320 by 7680
  pixels.
- Business Profile: video posts; the media upload page (404); text
  length limit; AI label.
- Meta business help, TikTok help and Snap help pages for AI labels
  returned no readable text (see part 2, section 9).

## Contradictions between sources

- Instagram publishing guide says "Shopping tags are not supported"
  (`content-publishing`), while the media reference lists a
  `product_tags` parameter and a product tagging guide (updated
  2026-04-22) with requirements. Both read 2026-12-06.
- Instagram publishing guide gives two daily limits: 100
  API-published posts in 24 hours (rate limit section) and 50 in the
  carousel section; the reference adds 400 containers per 24 hours.
- Facebook scheduling: the Pages posts guide says 10 minutes to 30
  days ahead; the feed reference says 10 minutes to 75 days.
- Facebook photo file types: the stories page lists
  jpeg, bmp, png, gif, tiff, the video-resumable page lists pdf, jpeg,
  jpg, png as upload types (different endpoints; not a conflict).
- TikTok: Direct Post page says 6 requests per minute per token;
  the first round recorded 20 on the creator-info page (different
  endpoints).
