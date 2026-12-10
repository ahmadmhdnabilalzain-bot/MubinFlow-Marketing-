# Meta Advantage+ creative: what the system changes

Verified: 2026-12-10

Meta's own page lists the features an advertiser can opt in to; it
gives no output pixel sizes. Base asset sizes are in
[Meta ads](meta-ads.md). Read this file when a client asks what
Meta may do to a finished ad, or when planning assets so that the
automated crops hold.

## How it is set [S116]

- From Marketing API v22.0 the opt-in bundle called standard
  enhancements is deprecated. Features are set one by one in
  `creative_features_spec`, each `OPT_IN` or `OPT_OUT`.
- An opt-in the ad cannot use is dropped silently; read the ad back
  with a GET to see what applies.
- Ads Manager labels differ from field names; the table lists both.

## Features that change the picture or video [S116]

- `adapt_to_placement` ("Image touch-ups"): fits images to the
  placements predicted to work best. Default opt-in; 4:5 and 9:16
  placements are on by default. Controls: `aspect_ratio_config` and
  `image_crop_style`.
- `image_touchups` / `video_auto_crop` ("Visual touch-ups"): crops and
  expands to fit more placements.
- `image_uncrop` ("Expand image") and `video_uncrop`: AI fills the
  area beyond your frame to reach other ratios. Generated.
- `image_background_gen`: new backgrounds for eligible product
  images. Generated.
- `image_animation`: turns a still into a short animated clip.
  Generated, image ads only.
- `image_brightness_and_contrast`, `video_filtering` (including SDR
  to HDR): colour adjustments.
- `image_templates` and `add_text_overlay`: overlays with your text
  or catalogue data ("Add overlays", "Add dynamic overlays").
- `creative_stickers`: AI call-to-action stickers.
- `pac_relaxation` ("Flex media"): shows the media you chose for one
  ratio across all placements.
- `media_type_automation`: shows catalogue video beside images.
- `product_extensions`: catalogue items beside your media.

## Features that change the words [S116]

- `text_optimizations`: swaps your supplied options into primary
  text, headline and description.
- `text_translation`, `image_text_translation`, `translate_voiceover`:
  translate copy, text in the image, and the spoken audio into other
  languages, with a voice that sounds like the original.
- `enhance_cta`, `description_automation`, `inline_comment`
  ("Relevant comments"), `reveal_details_over_time`.

## Rules for UAE work [judgment]

- Turn off every translation feature until an Arabic editor has read
  a sample of the output. Translated text inside images and
  generated voice-over are the highest risk.
- Turn off generated background and uncrop for regulated or
  halal-sensitive goods and for any product shown with a person;
  generated fill can invent detail the client has not approved.
- Supply native 9:16, 4:5 and 1:1 files so crops are not needed; keep
  text and logos inside the safe zone in [Meta ads](meta-ads.md).
- Record the opt-in list per ad in the hand-off note; compare the
  live ad against the approved file weekly.
- Label generated assets where the law or platform asks; see
  [compliance](../../compliance/SKILL.md).

## When the standard move is wrong

- Leaving defaults on for a luxury client: the system may crop a
  product, add stickers or brighten a dark brand palette [S116].
- Reading "AI generated" as approved by Meta for a claim: policy still
  applies to the final ad [judgment].
