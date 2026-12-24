# Meta ads: Facebook and Instagram placements

Verified: 2026-12-14

Specs are per placement. When two Meta pages disagree, the Ads Guide
page for that placement wins; re-check it before you buy [S9].
Ads Manager crops and pads a single asset to fit other ratios, so
upload a native version for each placement that matters [S6].

Legacy Advantage+ shopping and app campaigns cannot be created or
duplicated through the Marketing API from v25 (19 May 2026); see
ppc-specialist frameworks/meta-automation-controls.md.

Sizes per placement (1080 x 1920 or 1440 x 2560), copy lengths and the
fit rule: meta-placement-sizes.md. Budget rules, spending limits and API
limits: meta-delivery-limits.md.

## Re-read 2026-12-14 [S14470]
The Ads Guide pages for Instagram Feed video (9:16, 1080 x 1920, 1 second to 60
minutes, 4 GB, primary text 125), Instagram Reels (9:16, 1440 x 2560, up to 15
minutes, 4 GB, primary text 44, minimum width 250 px under 30 seconds and 500
px from 30 seconds) and Facebook Feed image (4:5, 1440 x 1800, 30 MB, headline
27, minimum height 750 px at 4:5, tolerance 3%) match the table below. Conflict
found: the Instagram Feed video Ads Guide page lists "Maximum Number of
Hashtags: 30" while Instagram's Help Center says 5 tags per post [S126]; use 5,
which is what the app accepts. The safe-zone help page, read today, says to
keep all four edges free on 9:16 and the bottom 40 percent free where a
disclaimer sits; the Reels Ads Guide page states the percentages (14, 35 and
6), and the old pixel figures are withdrawn. Ads labelled "Sponsored" now show
an "Ad" label.

## Aspect ratio choices

- Feed placements take 1:1 and 4:5 for images and video. 4:5 is
  recommended for Facebook Feed single images; 1:1 for Instagram Feed
  single images [S6].
- Stories, Status and Reels: 9:16 [S6].
- Carousel images: 1:1 or 4:5, kept consistent; carousel videos: 1:1
  [S6].
- Facebook in-stream reels: 9:16. Reels overlay: 1:1 image [S6].
- Audience Network: 9:16 [S6].
- Review auto-generated crops before publishing; cropping alone does
  not stop delivery to a placement. Use placement opt-outs [S6].

## Instagram Feed image

- Ratio 4:5, 1440 x 1800 px, JPG or PNG [S14].
- Max 30 MB; minimum width 500 px; ratio tolerance 1% [S14].
- Accepted ratio range: 4:5 (400 x 500) to 1.91:1 [S14].
- Primary text 125 characters; headline 40; hashtags: plan for 5 at most [S126].

## Instagram Feed video

- Ratio 9:16, 1080 x 1920 px; MP4, MOV or GIF [S9].
- Length 1 second to 60 minutes; max 4 GB; min width 250 px [S9].
- Primary text 125 characters; hashtags: plan for 5 at most [S126].
- No edit lists or special boxes in the container [S9].

## Instagram Stories ads

- Ratio 9:16; recommended 1080 x 1920, minimum 600 x 1067 [S8].
- Photo: JPG or PNG, max 30 MB; shows 5 seconds by default [S8].
- Video: MP4 or MOV, max 4 GB, up to 60 minutes [S8].
- Codecs: H.264 or VP8 video; AAC or Vorbis audio [S8].
- Catalogue (Advantage+) ads use 1.91:1 instead [S8].
- Stories carousel: up to 3 cards, 1080 x 1920, video up to 15
  seconds [S10].

## Instagram Reels ads

- Ratio 9:16; make 1080 x 1920 px (the page names a larger size, but
  films are never above 1080p); MP4 or MOV [S12].
- Settings: H.264, square pixels, fixed frame rate, progressive
  scan, stereo AAC at 128 kbps or more [S12].
- Length up to 15 minutes; max 4 GB; minimum width 250 px under 30
  seconds, 500 px from 30 seconds [S12].
- Primary text 44 characters [S12].
- Not allowed in a Reels ad: licensed music, face or camera effects,
  GIFs, product tags, and organic Reels published before 15 October
  2021 [S12].

## Facebook Feed image

- Ratio 4:5, 1440 x 1800 px; JPG or PNG; max 30 MB; primary text 50
  to 150 characters; headline 27 characters [S11].
- Minimum width 600 px, minimum height 750 px at 4:5; tolerance 3%
  [S11].
- Primary text 50 to 150 characters; headline 27 characters [S11].

## Facebook Feed video

- Ratio 4:5; make 1080 x 1350 px (films are never above 1080p); MP4,
  MOV or GIF [S13].
- Length 1 second to 241 minutes; max 4 GB; min 120 x 120 px [S13].
  The carousel page says 240 minutes [S10]; both are published, so
  plan any Feed video under 240 minutes.
- Same codec settings as Reels ads [S13].
- With Awareness or reach-type goals, the headline, description and
  button do not show in mobile Feed, so the video must carry the
  message [S13].

## Carousel (all placements)

- Facebook: 2 to 10 cards; 1:1, 4:5 (catalogue only) or 9:16 [S10].
- Facebook minimums: 500 x 500 (1:1); 600 x 750 (4:5); 500 x 888
  (9:16). Recommended 1024, 1080 x 1350, 1080 x 1920 [S10].
- Images max 30 MB; video max 4 GB, up to 240 minutes, 15 seconds
  advised [S10].
- Instagram Feed: 2 to 10 cards, 1:1 or 4:5, 1080 x 1080; video up
  to 2 minutes [S10].
- Facebook copy limits: text 125, headline 40, link description 25
  characters [S10].
- Videos under 30 seconds loop for about 90 seconds [S10].

## Safe zones

- Keep 14% of the top, 35% of the bottom and 6% of each side free of
  text and logos on 9:16 Reels ads [S12].
- For 9:16 across Stories, Reels, Feed and in-stream reels, keep all
  four edges clear; the Ads Manager safe zone guardrail shows the
  yellow-bordered area [S15].
- Read 2026-12-14 on the Ads Guide page for Stories and Reels [S16609]: "at
  least 14% of the top, 35% of the bottom, and 6% on each side"; the
  help page [S16610] adds the guardrail toggle and the 40% rule. The
  pixel version (250 px top, 340 px bottom) is not on either page and
  is withdrawn; on a 1,080 x 1,920 canvas the percentages work out to
  269 px top, 672 px bottom and 65 px each side.
- Instagram Feed 1:1 and 4:5: keep the bottom and sides clear [S15].
- Reels ads with disclaimers: keep the bottom 40% clear [S15].
- Taller screens may zoom the creative or add black bars, so stay
  well inside the zone [S15].

## Text limits and truncation

- Primary text limits above are recommended lengths. Where the page
  gives no cut-off point, the visible length before "See more"
  varies by device and script [judgment].
- Test Arabic: preview on a phone at the limit; right-to-left lines
  wrap earlier when mixed with Latin product names [judgment].

## When the standard move is wrong

- A single 16:9 asset uploaded for all placements gets cropped on
  Stories and Reels; build a 9:16 native version [S6].
- Putting the offer in the footer on an Awareness video fails: the
  footer is hidden on mobile Feed [S13].

Law and platform ad policy: see the
[compliance pack](../../compliance/SKILL.md).
Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Advanced methods
1. **Native cut per placement.** Build one master at 1080 x 1920 and
   derive the 4:5 feed cut by re-framing, not scaling; check that the
   subject and text still sit inside the feed safe area.
2. **Disclaimer plan.** For a Reels ad with a legal line, place it
   above the bottom 40 percent, or move it to the primary text; keep
   the screen clean of a block there [S15].
3. **Placement asset customisation.** Upload different assets per
   placement group (Feed, Stories and Reels) and read cost per result
   by placement before dropping one.
4. **Creative test grid.** Test one variable per cell: hook (first 3
   seconds), format (static or video), language (Arabic or English);
   judge after each cell has about 50 results, not on impressions
   [judgment].

## Choosing
- Retail product, feed-led audience: 4:5 image or carousel at
  1440 x 1800 or 1080 x 1350. Not 16:9; it shrinks in feed.
- Reach and video views: 9:16 Reels and Stories at 1080 x 1920.
  Not a feed-only 4:5 video; it loses the full-screen placements.
- Several products: carousel, 2 to 10 cards, 1:1 or 4:5. Not a
  single image with six product shots.
- Offer with a legal line: static 4:5 with the text in primary text, or
  a Reels ad with the disclaimer above the bottom 40 percent.
- Arabic and English audiences: two ad sets by language, because
  right-to-left text breaks differently from the same file in Latin.

## Traps
- Trusting the Ads Manager auto-crop for Stories; review each preview.
- Text on the lower 35 to 40 percent of a 9:16 frame; the interface
  covers it.
- A 30-hashtag figure on one page used as a plan; the app accepts 5.
- A video with edit lists or special boxes; the container is
  rejected.

## Read log 2026-12-14
Pages cited here were fetched again on 2026-12-14 and the figures checked
against the page text by script, with every mismatch read by hand: [S9] [S6]
[S14470] [S126] [S14] [S8] [S10] [S12] [S11] [S13] [S15].
Items tagged [judgment] are the pack's own methods; the vendor settings they
rest on are the ones cited in the section above them.
