# Paid delivery ceilings

Verified: 2026-12-14

What each paid placement shows, not what it accepts. Paid pages list
a recommended size; no paid page read publishes a lower size that is
displayed, so the recommended size is the ceiling unless a line
below says otherwise [judgment]. Test: build the placement preview in
the ad tool at the recommended size and at 75 percent of it; if the
preview shows no difference, a smaller master is safe.

Each line points to the block in the accepts file that holds the
figure. The figure is not repeated here. Use with the rule in
[delivery ceilings](../delivery-ceilings.md).

## Re-read 2026-12-14 [S14490]
The accepted-limit pages behind this file (Meta Ads Guide, Google Ads
asset pages, LinkedIn video page, Snapchat formats) were read again
and match; the delivered-size lines with no platform page stay
[unverified].

## Meta ads ([accepts](meta-ads.md))
- Instagram Feed image: ceiling is the recommended size in the
  Instagram Feed image block [S14].
- Instagram Feed video: ceiling is the size in the Instagram Feed
  video block; length and weight there are caps [S9].
- Instagram Stories: recommended size in the Stories block; the
  stated minimum is the floor [S8].
- Instagram Reels ads: recommended size in the Reels block. This is
  larger than the 1080 x 1920 organic master. When a Reels ad is a
  destination, the master is that size [S12].
- Facebook Feed image and video: recommended size in the two Facebook
  Feed blocks [S11][S13].
- Carousel: recommended size per card in the Carousel block [S10].
- Frame rate, codec, audio: the Reels ad block lists H.264, a fixed
  frame rate, progressive scan and stereo AAC at 128 kbps or more.
  A maximum bit rate for ads is not on the page read [unverified]
  [S12][S13]. The organic API cap is in the Instagram file [S38].
- Cropping: Ads Manager crops or pads a single asset for other
  placements; build a native cut per placement [S6]. This is
  reframing under the rule, not enlarging.
- Safe zone: the margins on the Meta ads file apply to every 9:16
  cut [S12][S15].

## Google ads ([accepts](google-ads.md))
- Performance Max, Demand Gen and responsive display images: the
  ceiling is the recommended pixel size per ratio in each block
  [S16][S17][S18]. The weight cap is 5 MB; images far under it are
  normal [S16].
- Logos: the recommended square and wide sizes in the Performance Max
  block [S16].
- Video: one each of horizontal, vertical and square, each 10
  seconds or more [S16]. A delivered resolution is not published
  [unverified]. Master from the organic video rule [judgment].
- YouTube ad video: the ad formats page lists length rules, not
  pixels [S19]. Use the YouTube organic ceilings [S75][S44]. Length
  by format is in the YouTube block of the accepts file.

## LinkedIn ads ([accepts](linkedin-ads.md))
- Single image: recommended size per ratio in the single image block;
  images under 401 px wide show as a thumbnail [S5].
- Carousel: 1080 x 1080 is recommended and the card is scaled to
  312 x 312 on the page [S57]. The scaling is why 1080 is the ceiling
  and not larger.
- Video: recommended sizes in the video block; frame rate under 30
  fps; AAC audio [S26]. Master from the organic video rule, at 29.97
  fps or lower when LinkedIn is a destination [judgment].
- Document ads: weight and page limits in the document block; page
  size not published [unverified] [S27].
- Conversation ads: banner and image sizes are fixed by the
  Conversation block [S56].

## TikTok and Snapchat ads ([accepts](tiktok-snap-ads.md))
- TikTok: the minimum size is published (540 x 960 vertical) with a
  bit rate floor of 516 kbps; no ceiling is [S35]. Master 1080 x 1920
  as for organic [S78][judgment].
- Snapchat: 720 x 1280 is listed as the requirement; 1080 x 1920 is
  the production size that scales down [S37][judgment]. A paid-only
  piece may be mastered at 720 x 1280.
- Safe zones: 150 px from top and bottom on single image or video
  [S37][unverified for web view and Collection].

## Pinterest ads ([accepts](../organic/pinterest-threads.md))
- Image: PNG or JPEG; recommended ratio and size are in the Pinterest
  ads block [S34]. A delivered size is not published [unverified].
- Video: square or vertical; 6 to 15 seconds recommended [S34].
  Master 1080 x 1920 or 1080 x 1080 per the shape [judgment].

## Display banners ([accepts](display-banners.md))
- The size list is the ceiling: a banner has exactly the dimensions
  of its slot [S20].
- Weight is the real ceiling: 150 KB for an image, 600 KB for the
  HTML5 ZIP [S20]; the industry guide sets lower first-load weights
  per slot [S55]. Use the lower for the slot.
- Do not export a banner at twice the slot size and rely on the
  platform to scale: the weight cap rejects it [S20][judgment].

## Choosing
- Paid social across Meta, TikTok and Snapchat: master 1080 x 1920; ads
  accept it and scale to 720 x 1280 where the page asks.
- Google display and PMax: image sets per ratio, never a single crop.
- LinkedIn video: 720 x 900 (4:5) as the master, a 1080 x 1920 cut for
  other social.

## Traps
- Assuming the accepted maximum is what viewers see.
- Mixing organic and paid ceilings in one table.

## Read log 2026-12-14
Pages cited here were fetched again on 2026-12-14 and the figures checked
against the page text by script, with every mismatch read by hand: [S14490]
[S14] [S9] [S8] [S12] [S11] [S13] [S10] [S38] [S6] [S15] [S16] [S17] [S18]
[S19] [S75] [S44] [S5] [S57] [S26] [S27] [S56] [S35] [S78] [S37] [S34] [S20]
[S55].
Items tagged [judgment] are the pack's own methods; the vendor settings they
rest on are the ones cited in the section above them.
