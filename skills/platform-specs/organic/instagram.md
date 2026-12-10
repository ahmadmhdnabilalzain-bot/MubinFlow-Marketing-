# Instagram: feed, carousel, Reels, Stories, profile

Verified: 2026-12-06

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
- Hashtags: the Help Center now says up to 5 tags on a post; a caption
  or comment with more will not post [S126]. This replaces the older
  API ceiling of 30 in [S38]; use 3 to 5, see
  [hashtags](hashtags-and-handles.md).
- Alt text: up to 1,000 characters, on image posts only [S38].
- Up to 3 collaborators on a feed image, Reel or carousel [S38].

## Carousel [S38]
- Up to 20 images, videos or a mix; Reels cannot go in a carousel.
- Caption and location are set on the carousel, not on each item.

## Reels
- App: any ratio from 1.91:1 to 9:16; at least 30 FPS and 720 px
  [S7].
- API: MP4 or MOV, H.264 or HEVC, 23 to 60 FPS, up to 1920 px wide,
  3 seconds to 15 minutes, 300 MB, video bitrate 25 Mbps maximum,
  AAC audio at 128 kbps [S38].
- Use 9:16 at 1080 x 1920 to avoid crop or blank bars [S38].
- Cover: JPEG up to 8 MB; non-9:16 covers are cropped to the middle
  9:16; the grid shows the middle 1:1, so the cover must also read
  as a square [S38].
- Cover size recommended in the app: 420 x 654 (1:1.55) [S7].
- Reels over 3 minutes are not recommended to new audiences
  [unverified]; the long-form rule is stated on a help page this
  session did not read in full.

## Stories [S38]
- Image: JPEG, 8 MB, 9:16 advised.
- Video: MOV or MP4, 3 to 60 seconds, 100 MB, 9:16 advised.
- API cannot publish link, poll or location stickers; mentions work
  without a sticker.
- Stories expire after 24 hours.

## Insights, links and Highlights
- Insights lead with views (plays or displays) and viewers (unique
  accounts); the app keeps a window within the past 90 days [S127].
  Story insights stay for two years and list views, viewers,
  interactions, accounts engaged and profile activity [S129].
- A profile can hold up to five links [S128].
- Highlights stay until removed; anyone who can see your Stories sees
  them [S130].
- Stickers (poll, slider, questions, quiz, countdown, link, product,
  Add Yours and more) are not all available on reels or to everyone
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
