# Instagram: feed, carousel, Reels, Stories, profile

Verified: 2026-12-14

Map: caption polls and comment prompts, from "Caption add-ons";
Reel covers, from "Reels"; Story rules and the caption, from
"Stories"; API caps, from "API publishing limits".

Two kinds of figure appear here. App limits are what a person can
upload by hand. API limits are what a scheduling tool can publish;
they are tighter or looser, so use the lower of the two when a tool
does the posting.

## Feed image [S38]
- API: JPEG only, 8 MB, ratio between 4:5 and 1.91:1, width 320 to
  1440 px (scaled to fit), sRGB.
- Practical master: 1080 x 1350 (4:5) [judgment]. Square 1:1 and 4:5
  both sit in the allowed range.
- Caption: 2,200 characters, 20 @ tags [S38].
- Hashtags: three vendor pages give two numbers, all read 2026-12-14.
  The Help Center says up to 5 tags on a post and a comment with more
  will not post [S16602]. The Ads Guide caption row and the Graph API
  caption field both say 30 [S16603][S16604]. Settled: 5 is the limit a
  person meets in the app; 30 is a validation ceiling for ads and API
  calls, not a target. Plan for 5 or fewer everywhere; see
  [hashtags](hashtags-and-handles.md).
- Alt text: `alt_text` up to 1,000 characters. API: a single image post
  or an image item in a carousel only; Reels and Stories are not
  supported (field added 24 March 2025) [S37210]. In the app, alt text
  is a feed-image setting; no Instagram page read today offers it on a
  Story, so put the meaning in the picture's visible text and the
  caption of the feed post [judgment]. See the Story caption rule in
  "Stories" [S40400].
- Paid partnership, creator codes and AI labels:
  [creator partnerships](creator-partnerships.md) and
  [AI labels](ai-content-labels.md). API fields: `is_paid_partnership`,
  `branded_content_sponsor_ids` (2 at most), `is_ai_generated` (not on
  carousel children) [S37210].
- Up to 3 collaborators on a feed image, Reel or carousel [S38].

## Caption add-ons: polls and comment prompts [S30000][S30001]
A caption add-on is an interactive element on a post's caption, not
a Story sticker. Two kinds: a poll (2 to 4 options) and a comment
prompt (invites answers in the comments).
- Surfaces: feed photo, carousel and Reel. Not Stories [S30000].
- One add-on per media: a poll and a comment prompt cannot share a
  post [S30000].
- Needs a non-empty caption: the caption is the poll question or
  the prompt [S30000].
- Poll options: 2 to 4, each 1 to 25 characters (emoji count as
  one; spaces at the ends are trimmed); the option object is 200
  characters or fewer as written. Options are ordered: a third
  option is needed before a fourth [S30000].
- Duration: a poll runs 3 days by default; `is_poll_duration_
  extended` set to true leaves it open without an end [S30001].
- On a carousel, set the add-on on the carousel, not on an item
  [S30000].
- Write-once through the API: no call adds, edits or removes an
  add-on after publishing [S30000]. Get the question right first.
- Publishing can succeed while the add-on fails: read
  `caption_add_on_attachment_status` on the publish response
  (`POLL_CREATION_FAILURE` or `PROMPT_CREATION_FAILURE`) and tell
  the client the post has no poll [S30000].
- API only for accounts on Instagram API with Facebook Login [S30000].
- A Story poll is a different thing: the sticker. The API cannot
  place it (see Stories). Polls on Stories are made by hand in the
  app. Never read "no poll stickers" as "no polls at all": a feed
  post, carousel or Reel can carry a caption poll by API; whether
  the app offers it to every account is [unverified].
- The Help Center page for the in-app steps and the number of
  votes shown could not be read today (script-only page); app
  steps are [unverified].

## Carousel [S38][S16604]
- Up to 20 images, videos or a mix; Reels cannot go in a carousel.
  Read 2026-12-14 on the media reference and the publishing guide
  [S16604][S16605].
- Carousel items take no caption of their own; `alt_text` works on an
  image item; a caption on a child is not supported [S16604].
- Caption and location are set on the carousel, not on each item.

## Reels
- App: any ratio from 1.91:1 to 9:16; at least 30 FPS and 720 px
  [S7][S14400]. Re-read 2026-12-14: unchanged since 2026-12-06.
- API: MP4 or MOV, H.264 or HEVC, 23 to 60 FPS, up to 1920 px wide,
  3 seconds to 15 minutes, 300 MB, video bitrate 25 Mbps maximum,
  AAC audio at 128 kbps [S38].
- Use 9:16 at 1080 x 1920 to avoid crop or blank bars [S38].
- Cover: JPEG up to 8 MB; non-9:16 covers are cropped to the middle
  9:16; the grid shows the middle 1:1, so the cover must also read
  as a square [S38].
- Cover versus frame: `cover_url` (an image) and `thumb_offset`
  (a frame position in milliseconds, default 0, the first frame)
  both set the cover. If both are sent, `cover_url` wins and
  `thumb_offset` is ignored [S30001]. A chosen cover image always
  beats a frame offset; pick one, and set the image when the
  client approved a designed cover.
- Cover size recommended in the app: 420 x 654 (1:1.55) [S7].
- Reels over 3 minutes: no Instagram page read states a reach rule;
  the only hard figure is the 15 minute API ceiling [S14400].
  Treat length as an editing choice, not a platform rule.

## Stories [S38][S14400]
- Image: JPEG, 8 MB, 9:16 advised.
- Video: MOV or MP4, 3 to 60 seconds, 100 MB, 9:16 advised.
- Container rules for Reels and Story video: no edit lists, moov atom
  first, closed GOP, 4:2:0, progressive, audio 48 kHz maximum, 1 or 2
  channels. Aspect ratio the API accepts is wide (0.01:1 to 10:1
  for Reels); the useful ratio is still 9:16 [S14400].
- API cannot publish link, poll or location stickers; mentions work
  without a sticker [S30001]. This is about the Story sticker only;
  caption polls on feed posts, carousels and Reels are covered
  above.
- Caption on a Story: valid by API. Changelog 20 October 2026,
  "Captions on stories published through the Content Publishing API":
  "A caption set when creating a story container now appears on the
  published story as a caption from your app user's account." Applies
  to all versions [S40400]. Send `caption` on the Story container
  (`media_type=STORIES`) [S39401] when a caption is wanted; the shown caption
  comes from the app user's account. The `caption` parameter is "A
  caption for the image, video, or carousel" [S39400]. Words that are
  part of the design still go in the 9:16 file inside the safe zone.
  Reading Stories back returns one caption per Story even when several
  exist [S30002]. Our connector and Zernio send no Story caption
  today [judgment]. `alt_text` is for image posts only: "Reels and
  stories are not supported" [S39400].
- Reels and Story video frame rate by API: "Frame rate: 23-60 FPS."
  [S39400]. For a file outside it, conform it before upload:
  [encoding settings, section 2c](../encoding-settings.md).
- Stories expire after 24 hours.

## Insights, links and Highlights
- Insights lead with views (plays or displays) and viewers (unique
  accounts); the app keeps a window within the past 90 days [S127].
  Story insights stay for two years and list views, viewers,
  interactions, accounts engaged and profile activity [S129].
- A profile can hold up to five links [S128].
- Highlights stay until removed; anyone who can see your Stories sees
  them [S130].
- Stickers on Stories (poll, slider, questions, quiz, countdown, link,
  product, Add Yours and more) are not all available on reels or to everyone
  [S131].

## Safe zones for organic 9:16
- Meta publishes the safe zone for ads only [S12][S15]. For organic
  Reels and Stories reuse the same margins: 14 percent top, 35
  percent bottom, 6 percent sides, then confirm in the preview
  [judgment].

## Profile
- Profile photo and highlight cover sizes: the Help Center page read
  gives only the Reel cover (420 x 654) [S7]; the rest is
  [unverified]. Test method: upload 1080 x 1080 with the subject in
  the central 60 percent and check the circle crop; for a highlight
  cover use 9:16 with the icon centred and check the preview.

## Failure modes
- A 16:9 Reel uploads but shows as a thin strip in the 9:16 viewer;
  re-cut vertical [S7].
- Cover text outside the middle 1:1 disappears in the grid [S38].
- A scheduler that sends PNG fails the feed image API; export JPEG
  [S38].

## API publishing limits [S14400]
Read 2026-12-14 on the Graph API reference (page updated 2026-09-28,
version v27.0). Earlier reading 2026-12-06 [S38] gave the same media
limits; these operational limits are new in this file.
- A container expires after 24 hours; publish before then.
- Publishing cap, settled 2026-12-14: the publishing guide states 100
  API-published posts in a moving 24 hours with a carousel counted as
  one, and its own carousel section states 50 [S16605]. The two lines
  sit on one page and disagree; the vendor has not reconciled them.
  Plan on 50 and read `content_publishing_limit` for the live figure.
- An account can create 400 containers in a rolling 24 hours [S16604]. Whether
  carousel child containers count toward it is not stated on the page
  [unverified]; budget as if each child does.
- Page Publishing Authorization and two-factor authentication on the
  linked Page block the request until the person completes them.
- URLs must be plain US ASCII; a media URL with Arabic letters or
  spaces fails, so use ASCII file names on the host [S14400].
- `alt_text` is accepted on image posts only (added 2025-03-24); not
  on Reels or Stories. `user_tags` works on Stories (2025-07-09).
- Music tagging works only with original audio.
- `trial_params` appears on the Reel endpoint; what it does is
  explained on Instagram's trial reels help page, not read here
  [unverified].

## Traps
- A resumable upload returns a `uri` on rupload.facebook.com; the
  bytes go there, not to the media endpoint. A scheduler that posts
  to the wrong host sees a container that never finishes.
- sRGB conversion is silent: a wide-gamut JPEG posts with shifted
  colour. Convert to sRGB before export and compare [S14400].
- Cover text outside the middle 1:1 vanishes in the grid; a feed
  share crops the cover to the middle square [S14400].
- A hashtag count over 5 in a caption blocks the post in the app
  [S126]; a scheduler may not enforce it, so check in the preview.

## Choosing
- Product launch, single hero shot: feed image 4:5 at 1080 x 1350.
  It takes the most vertical space in the feed and is inside the API
  range. Not for a wide banner: 1.91:1 shrinks on phones.
- Story with several points: carousel up to 20 items; the caption is
  shared, so each slide must carry its own text. Not for video-only
  stories, where Reels are the reach format.
- Reach to non-followers: Reel 9:16, 1080 x 1920, up to 3 minutes;
  our films run 30 to 45 seconds, 60 at most [judgment]. Not for support
  content people search for; a carousel
  with alt text lasts longer in saves.
- Time-bound offer: Story, 24 hours, with link sticker added by hand by
  the client's own person, because the API cannot add stickers. If the plan is a
  scheduler, say so in the brief and put the link in the bio instead.
- Arabic and English in one asset: two carousels or two Reels, one
  per language, rather than one caption mixing both; the caption cap
  is characters, but readers see two or three lines [judgment].

## Read log 2026-12-14
Pages cited here were fetched again on 2026-12-14 and the figures checked
against the page text by script, with every mismatch read by hand: [S38] [S7]
[S14400] [S127] [S129] [S130] [S131] [S12] [S15] [S126].
Not readable today (bot check, script-only page or empty): [S128]. Lines
resting only on them keep the earlier dated reading and are [unverified] until
an agent opens the page.
Items tagged [judgment] are the pack's own methods; the vendor settings they
rest on are the ones cited in the section above them.
