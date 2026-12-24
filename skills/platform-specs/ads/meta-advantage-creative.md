# Meta Advantage+ creative: what the system changes

Verified: 2026-12-14

Meta's own page lists the features an advertiser can opt in to; it
gives no output pixel sizes. Base asset sizes are in
[Meta ads](meta-ads.md). Read this file when a client asks what
Meta may do to a finished ad, or when planning assets so that the
automated crops hold.

## Re-read 2026-12-14 [S14483]
Meta's Advantage+ creative page (marketing API documentation) was read
again: the former bundle called standard enhancements is replaced from
Marketing API v22.0 onwards by individual features, each enrolled with
OPT_IN or OPT_OUT. The feature list is unchanged.

## How it is set [S116]

- From Marketing API v22.0 the opt-in bundle called standard
  enhancements is deprecated. Features are set one by one in
  `creative_features_spec`, each `OPT_IN` or `OPT_OUT`.
- There is no account-level feature-settings edge for creative
  enhancements on the pages read 2026-12-14: the feature-settings edge
  holds insights breakdowns only [S39409]. Enrolment is per ad or
  creative: "Opt-in to the feature only applies to the ad or creative
  created in the current request" and is written as
  `"enroll_status": "OPT_IN"` [S39410].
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

## Advanced methods
1. **Opt-in register.** Keep a table per ad: feature, status, reason,
   reviewer and date; compare it with a GET of the live ad each week.
2. **Staged enablement.** Turn on one feature per ad set for at least 14 days,
   read cost per result and a reviewer's check of the output, then
   decide to keep it.
3. **Crop audit.** Preview every placement in Ads Manager for each
   creative and note text clipped by auto-crop.
4. **Approved-file rule.** The approved file is the client's release; a
   generated variant is not approved until the client sees it.

## Choosing
- Large catalogue retail: enable catalogue features (media type
  automation, product extensions) and text swaps.
- Luxury or halal-sensitive goods: nearly all generated features off;
  native files per placement.
- Arabic audience: translation features off until an editor reads
  samples.

## Traps
- Assuming opt-in dropped silently means it was applied.
- Using one aspect ratio and letting the system fill with generated
  content.
- Forgetting that generated assets may need disclosure labels.

## Read log 2026-12-14
Pages cited here were fetched again on 2026-12-14 and the figures checked
against the page text by script, with every mismatch read by hand: [S14483]
[S116].
Items tagged [judgment] are the pack's own methods; the vendor settings they
rest on are the ones cited in the section above them.
