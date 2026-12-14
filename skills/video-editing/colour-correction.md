# Colour correction

Read when exposure, white balance, matching, skin tones, log footage
or colour tags need work. Correction makes the picture neutral and
consistent; grading (colour-grading.md) makes it stylish. Inputs:
sampled frames, scopes or pixel statistics, technical data with
colour tags ([inputs.md](inputs.md)). Output: grade notes
([artifacts-sound-and-delivery.md](artifacts-sound-and-delivery.md)). Numbers
are starting points. [judgment] Blind model viewers (`viewer-frames`) and the
scopes confirm; no screen is claimed calibrated.

## Order of work

1. Read the tags: primaries, transfer, matrix, range. Done when each
   clip has a named input colour space or `untagged, assumed <x>`.
2. Convert to the working space once, with a managed transform, not by
   eye. Done when log or HDR clips sit in the same space as the
   standard clips.
3. Exposure, then contrast, then white balance, then saturation, in
   that order. Done when the key subject is right on the scopes.
4. Match every shot to the hero shot of its scene.
5. Check skin, neutrals and brand colours.
6. Only then apply a look (colour-grading.md).

## Colour spaces and tags

- HD standard dynamic range (SDR) video is defined in ITU-R BT.709
  [S12]; UHD wide colour in BT.2020 [S13]; high dynamic range (HDR) in
  BT.2100. [S14] Standard-definition footage uses a different matrix
  (BT.601). [S16]
- Platform guidance: for SDR uploads, BT.709 is the recommended colour
  space. [S20]
- A display reference for HD grading is BT.1886. [S15] A controlled
  viewing room is defined in BT.2035. [S18]
- Phone video may be tagged HDR or wide colour. Without a conversion
  it looks flat or neon on an SDR destination. Convert HDR to SDR with
  a tone-mapping step and check the highlights; code-driven renderers
  offer colour-space and tone-map filters. [S24]
- Untagged footage: assume BT.709 for HD and BT.601 for SD, limited
  range, and say so. In 8-bit BT.709 limited range, luma runs 16 to 235
  (219 levels from 16) and chroma 16 to 240 [S12]; a full-range file
  read as limited looks crushed and contrasty, the reverse looks washed
  out.
- Never stack two conversions; one managed transform, then work.

## Log and standard footage

- **Log footage** (flat, low saturation, wide range) needs a technical
  transform to the working space, then a grade. Never judge it
  before the transform; it will always look grey.
- **Standard footage** (already contrasty, 709) needs only small moves;
  heavy lifts of shadows create noise and banding. Limit shadow lifts
  to +15 per cent of the range. [judgment]
- Mixing: do the transform per group, then match; do not put a
  log-with-transform shot beside a camera-processed one unmatched.
- For phone footage with auto exposure and auto white balance, expect
  drift between takes; correct each shot, not the sequence.

## Exposure and contrast on scopes

- Waveform: the brightest important highlight sits under about 90 per
  cent of the range in SDR; true highlights (sky, lights) up to 100.
  Blacks sit at 0 to 5 per cent. Nothing may sit flat at 0 or 100: that
  is clipping and cannot be recovered. [judgment]
- Skin on the waveform: average face luma at 55 to 70 per cent for
  light skin, 25 to 50 per cent for darker skin. Set exposure by the
  face, not the average of the frame. [judgment]
- Contrast: add an S-curve by 5 to 15 per cent only after the black
  and white points are set. A flat result is a missing curve, not
  missing saturation.
- Exposure error up to 1 stop is fixable on good footage; over 2
  stops in the highlights is lost. [judgment]

## White balance

- Find a neutral: a grey card, white wall, shirt, paper. Neutral
  patches must read equal red, green and blue values (within 3 per
  cent) after correction. [judgment]
- Typical daylight is about 5600 K; shade 7000 K; tungsten 3200 K;
  a warm LED 2800 to 3200 K. [judgment]
- Move in kelvin first (warm to cool), then tint (green to magenta).
  Never fix white balance with saturation.
- Mixed light (window plus warm lamps): balance for the face, let the
  room go warm or cool; a split of 1000 to 1500 K between a subject
  and background is natural. Use a secondary on the offender (a
  green fluorescent cast on a wall) only when the subject is clean.

## Skin tones

- On a vector scope, healthy skin of all tones lines up along one line
  between red and yellow (the skin line, near 123 degrees on a
  standard vector scope). Move hue until the average sample sits on or
  within about 10 degrees of that line. [judgment]
- Do not use one preset for every person: a preset tuned for light
  skin turns darker skin grey or orange. Grade on a skin-tone
  reference per person, as the UAE audience spans many skin tones.
- Saturation of skin 20 to 35 per cent on the scope; a tan is not
  an orange face. [judgment]
- Never lighten or smooth a person's skin beyond correction. Consent
  and likeness rules for edited faces: see video-production
  permits-and-consent.md.

## Matching shots

1. Choose the hero shot of the scene: best light, the main subject.
2. Match luma first (face average), then white balance (a neutral or
   the face), then saturation (average chroma), last contrast.
3. Compare the readings of frames A and B at the same crop. Done when
   the numbers are within: luma 3 per cent, white balance 150 K,
   saturation 5 per cent. [judgment] Whether a flip between the two
   shows a visible jump in motion is `viewer-or-check`.
4. Match across sources (phone and camera) by their frames, not their
   settings.
5. Sync the light direction: a shadow that changes side between shots
   cannot be matched by correction; use a cut-away.

## Failure modes

- Correcting on an uncalibrated screen: trust the scopes for exposure
  and white balance, blind model viewers for taste.
- A flat grey result: log footage graded before the transform.
- Clipped highlights "fixed" with a darker grade: the data is gone;
  reframe or cut away.
- Colour shifts after export: a missing or wrong tag; see
  export-and-delivery.md.
- A product that looks better than it is: for food, health and
  products keep the real colour; a misleading colour is a claim.

## Filter settings read from the vendor, and runs (2026-12-14)

FFmpeg's reference [S14510]; runs on the SMPTE colour bars at 640 x 360,
measured with `signalstats` (FFmpeg 6.1.1). Bars show direction, not
the look of a real shot.

- `eq`: `brightness` -1 to 1 (0), `contrast` -1000 to 1000 (1), `saturation`
  0 to 3 (1), `gamma` 0.1 to 10 (1), `gamma_weight` 0 to 1. Trap:
  `brightness=0.1` is a lift, not an exposure change: the darkest value
  moved from 16 to 41 on the 8-bit scale (+0.1 of full range), so blacks go
  grey. Use gamma for mid exposure and keep blacks where the scope says.
  `contrast=1.2` left the extremes clipped at 16 and 235 and moved mean luma
  only 0.9; on limited-range video, stretch with a levels
  control, not contrast [judgment].
  `saturation=1.3` raised the mean saturation 56.8 to 65.2 (+15 per cent),
  so a 30 per cent setting is not a 30 per cent change.
- `colorbalance`: shadows (`rs gs bs`), mids (`rm gm bm`), highlights
  (`rh gh bh`), each -1 to 1, `pl` to preserve lightness (off). Run here:
  `rs=0.3` raised the darkest value from 16 to 30 as well as tinting; set
  `pl=1` when the tint should not lift the blacks. `rh=0.3` moved V (red
  chroma) average 127.4 to 141.6; highlights respond most. Start at 0.03
  to 0.08; 0.3 is a stage effect.
- Order: fix exposure and white balance first, tint second, check scopes
  after every move (the order above).

## Choosing

- A cast across the whole shot: white balance (temperature and tint), not
  a balance move on one range.
- A cast only in shadows (a warm room, cool shade): `colorbalance` on that
  range with `pl=1`.
- Flat log footage: transform to the display space first, then correct;
  correcting log by eye invites clipped highlights.
- A phone clip next to a camera clip: match both to a reference frame on
  skin and neutral, not to each other's average.
