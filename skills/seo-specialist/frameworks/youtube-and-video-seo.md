# Framework: YouTube and video SEO

Verified: 2026-12-14.

Use when: a client has or wants videos that should be found through
Google results, YouTube search, or both. Not for ad creative, and not for
production: the social team and the film editor make the video; this role
makes it findable. Short-form discovery on other apps belongs to the
social-media-manager.

## Two surfaces, two jobs

A video can be found on Google, on YouTube, or on both. The work differs.

- **Video on the client's own pages.** Google indexes a video only from a
  page that embeds it, and that page must itself be indexed. [S112]
  A video also needs a valid thumbnail at a stable address. [S112]
- **Video hosted on YouTube.** The YouTube watch page is the indexed
  object. Google may index the video on the client's page and on the
  YouTube page, and both can appear in video features. [S112]

Decision rule: if the video exists to sell or explain a thing on a client
page, put it on that page and add a watch page only when the video
deserves its own result. If the video is a channel asset (series, how-to,
founder talk), publish on YouTube and embed it where it helps. Do both
only when the page ranks for the query in its own right. [judgment]

## Own-site video: the technical list

1. Embed with a `<video>`, `<iframe>`, `<embed>` or `<object>` element.
   Do not load the video from a fragment address or only after a click,
   swipe or typing. Check the rendered HTML in URL Inspection. [S112]
2. Give each video its own watch page when it makes business sense. A
   blog post that reviews a video, or a product page with a clip, is not
   a watch page; it can still earn a text result with a video badge.
   [S112]
3. Write a title and description unique to each video. Repeated
   `name`, `description` and `thumbnailUrl` across videos is a defect.
   [S112]
4. Use one thumbnail address per video, the same in the page, the
   markup and the sitemap. Googlebot must reach it: no robots.txt block,
   no login. [S112]
5. Allow Google to fetch the video file itself (the bytes, or the M3U8
   stream) if you want previews and key moments. The host of the page
   and the host of the stream both need the server capacity. [S112]
6. Mark up `VideoObject` and, for key moments, `Clip`. [S113]
7. List the pages in a video sitemap when the site has many videos. [S112]
8. Expire or remove with care: a past `expires` date takes the video out
   of video results even if it is still live. Omit it when the video does
   not expire. [S112]

Detect: the page is indexed but the video is not. Look in
the video indexing report in Search Console [S112], then check the order
above: the page ranks and is indexed first, then the video. [S112]

## Key moments, and the Arabic gap

- `Clip` markup states exact start and end times and a label; Google
  supports it in every language Search serves. [S112]
- `SeekToAction` lets Google find the moments itself, but is supported
  only for English, Spanish, Portuguese, Italian, Chinese, French,
  Japanese, German, Turkish, Korean, Dutch and Russian; Arabic is not
  on the list. [S112]
  [S113]
- For YouTube-hosted video, timestamps in the description do the same
  work in all languages. [S112]

Consequence for an Arabic page: use `Clip` with Arabic labels, or put
timestamps in the YouTube description. Never rely on `SeekToAction` for
Arabic. A key-moments opt-out for a whole video is the `nosnippet` tag;
use it only when the client asks. [S112]

## YouTube: what the platform documents

- **Chapters.** The description lists timestamps with titles; the first
  starts at 00:00, there are at least three in ascending order, and each
  chapter is at least 10 seconds. Manual chapters override automatic
  ones. [S119]
- **Captions.** Upload a file, auto-sync a transcript, or type them.
  Automatic captions exist only in the video's default language. [S120]
  Treat an Arabic auto-caption as a draft: the machine Arabic check and the
  reader panel edits it before it counts as the transcript. [judgment]
- **Titles.** Be accurate; put the key words first because viewers may
  see only part of the title; limit capitals and emoji. Choose a
  searchable title for demand that exists and a curiosity title for
  demand you must create. [S121]
- **Description.** Up to 5,000 characters. The first lines show before
  the "more" fold, so state the topic there. Make each description
  unique and feature one or two main words in title and description.
  [S122]
- **Read the right numbers.** YouTube says to read click-through rate
  on Home and Suggested in the first 24 hours, and only on videos with
  above-average impressions. [S121] Search terms come from the traffic
  source report "How viewers find your video". [S122]

YouTube publishes no ranking formula. Anything more precise than the
list above (ideal length, tag count, upload day) is folklore until a
test says otherwise. [judgment]

## Arabic and English titles

Arabic and English are separate markets
([multilingual](../playbooks/multilingual-seo.md)); a video is no
exception.

- Research each language's wording separately in YouTube's search box
  and Analytics (the client's team reads them for you). Do not translate
  the English title.
- One video, two languages: set the spoken language as default, add the
  other as subtitles, and write the title and description for the
  default language first. Publish the second-language title through
  YouTube's translation fields (Studio, Subtitles, Add language, then
  Title and description; translated titles can show in search for
  viewers of that language [S17050]) only after an Arabic
  editor has written it. [judgment]
- Worked example (fictional client Daleel Home Care): an English title
  "How to clean a split AC filter at home (5 minutes)" and an Arabic
  title "تنظيف فلتر المكيف السبليت في المنزل" (cleaning a split AC
  filter at home). The Arabic title uses the term customers type, not a
  literal translation of the English.

## Video upload API facts

Thumbnail and caption file caps, upload quotas and API limits for the
video platforms are held in the platform-specs pack, not here: read
[platform specs](../../platform-specs/SKILL.md) (topic: video platform
upload APIs) before an upload plan, and name the figure you used.

## Link with Google data

- A video on the client's own page counts as page content; its watch
  page needs the same indexing health as any page
  ([crawl, render, index](crawl-render-index.md)).
- YouTube views and site clicks are separate reports. Do not add them.
  Report YouTube search impressions and clicks to the site with tagged
  links in the description, so site sessions are attributable
  ([measurement](../../measurement/SKILL.md)).
- AI answers sometimes cite videos; the citation craft is in
  [ai-search](../../ai-search/SKILL.md).

## When the standard move is wrong

- A short product clip on a product page needs no watch page: it adds a
  near-duplicate page. Add the clip to the page and mark it up.
- Do not move a ranking page's video to YouTube only: the page loses a
  feature. Embed the YouTube video and keep the page.
- Do not chase keyword-stuffed descriptions: repeating terms is a
  spam signal and YouTube asks for unique, readable text. [S122]


## Read again, 2026-12-14

- Google's video page: the watch page must be indexed; being indexed
  does not guarantee the video is; the video must be embedded on the
  watch page, not hidden, not behind a paywall Google cannot see, and
  have a valid thumbnail at a stable URL (CDN thumbnails that expire
  can stop indexing); a dedicated watch page per video is needed for
  features such as Key Moments and the Live badge [S14036].
- YouTube Help: title limit 100 characters; description limit 5,000
  characters; chapters break a video into sections with their own
  preview, and corrections go after the chapters [S14037][S14035].

## Advanced methods

1. Thumbnail stability test. Fetch the thumbnail URL on three days; if
   it changes, serve a fixed URL from the client's domain.
2. Watch-page template. One page per video: title, short summary,
   transcript, chapters as text, embedded player above the fold,
   VideoObject markup that matches visible facts.
3. Video sitemap per language folder for large libraries, with the
   thumbnail and watch-page URL for each entry.
4. Query-to-video map. For each money cluster, check if the results
   page shows video; if it does not, a video earns no search benefit.
5. Chapter titles as questions in Arabic and English; the chapter text
   doubles as on-page headings.
6. Retention read. In YouTube Studio read the first 30 seconds' drop;
   it decides the intro rewrite, not the title.

## Choosing

- Brief: how-to for a service page. Embed on the page, add
  transcript and markup; no separate YouTube push needed.
- Brief: a series of brand talks. YouTube first, embedded on a page
  per episode.
- Brief: a clinic with patient videos. Check consent and the
  compliance pack before any publication.
- Brief: product demo that Google shows in video results. A watch page
  per video with markup and a video sitemap.
- Brief: no video for the category. Skip; do not make video for SEO's
  sake.

## Checks before hand-off

- Each video: indexed page, thumbnail at stable address, unique title
  and description, rendered embed visible in URL Inspection.
- Key moments: `Clip` with Arabic labels where the page is Arabic.
- Captions
  read back by the caption tool and automated readers; chapters pass the 00:00,
  three-entry, 10-second rule.
