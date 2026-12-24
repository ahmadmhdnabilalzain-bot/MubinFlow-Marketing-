# Scopes and transforms
 Read when matching a pair of shots from readings, converting log or HDR
footage, setting legal range, or fixing banding and shadow noise. The order of
work and tolerances are in colour-correction.md. Inputs: frames, scope readings
(input 7), file data with colour tags (input 6). Looking at moving picture on a
calibrated screen is `viewer-or-check`. Numbers are starting points. [judgment]

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

## Matching a pair from readings: procedure

Take shot A (the hero) and shot B. Read each at the same subject area.

1. **Waveform luma**: read the average of the face (or key surface),
   the black floor and the white ceiling. Gain B by the ratio needed
   to bring its face average within 3 per cent of A's; lift or lower
   its blacks so floors agree within 2 per cent.
2. **RGB parade**: compare the three channels' heights at the neutral
   area. If B's red sits 6 per cent above A's blue (warm cast), cool
   B by the equivalent kelvin shift (about 150 K per 3 per cent).
   Done when R, G and B of a neutral differ by under 3 per cent.
3. **Vectorscope**: read the skin cluster's angle and distance from
   centre. Rotate B's hue until its angle is within 10 degrees of A's
   and the skin line; then match saturation so the distances differ by
   under 5 per cent.
4. **Re-read both** after the three moves; a move in one step shifts
   another. Done when all readings agree and a flip of the two frames
   shows no visible jump (looking at the still frames; motion is
   `viewer-or-check`).

Worked pair: A face 62 per cent, B face 50 per cent. Raise B's gain
by 1.24 (62 / 50), check blacks, then B's parade shows red +5 per cent;
cool about 250 K (5 per cent at about 150 K per 3 per cent); skin
angle 14 degrees off the line, rotate 8 degrees.

## Camera log to display

- A technical transform (the manufacturer's log-to-display, or a colour-
  managed transform) maps a log clip to the working space. It is not a
  look. Apply it first, identically to every clip of one camera.
- Exposure moves go before the transform in log (an offset) or after it
  in linear light (a gain in stops); do them in one place only
  (artifacts-look-and-titles.md).
- A creative look comes last, after matching, applied as a separate
  step (colour-grading.md).
- Do not stack a camera's built-in picture profile and a second
  transform; read the clip's tags first.

## HDR phone clips in a standard timeline

- HDR video is defined in ITU-R BT.2100 with two transfer functions,
  HLG and PQ. [S14] Phones often record HLG or a wide-gamut format.
- In an SDR (BT.709) timeline, map HDR to SDR with a tone-mapping
  step and then check: highlights not clipped flat, skin on the skin
  line, saturation not neon. Code-driven renderers expose tone-map and
  colour-space filters. [S24]
- If the destination is HDR-capable and the whole piece is HDR, keep it
  HDR with the right tags; otherwise convert once. Never mix an
  unconverted HDR clip with SDR clips.

## Legal range and gamut for broadcast

- In 8-bit BT.709 video, luma uses levels 16 to 235 (219 levels from
  16) and chroma 16 to 240. [S12] Broadcast checks flag values outside
  these; keep peaks inside by a safety margin of 2 per cent.
  [judgment]
- Wide-gamut (BT.2020) material mapped to BT.709 must be gamut-limited
  so reds and deep blues are not clipped. [S13][S12]
- A full-range file tagged as limited (or the reverse) shows crushed or
  washed-out images; compare the range tag with the waveform floor and
  ceiling.

## 8-bit, 10-bit, banding and shadow noise

- An 8-bit file has 256 levels per channel; strong grades stretch them
  and gradients band. Work in 10-bit or higher where the source allows;
  export the delivery in 8-bit only at the end. [judgment]
- Banding fix: reduce the contrast curve at the band, add 1 to 2 per
  cent grain, export at a higher bit rate.
- Shadow noise: do not lift shadows by more than +15 per cent of
  range; use a temporal noise reduction pass before the lift; or
  crush the lowest 3 per cent. [judgment]
- Denoise on the original, not the proxy (media-management.md).

## Failure modes

- Matching by eye on an uncalibrated laptop: use the readings.
- A correction applied before the transform: the result is wrong.
- Reading scopes of a compressed frame grab: use the source frame or a
  lossless still.

## Tone mapping and range, read from the vendor (2026-12-14)

FFmpeg's `tonemap` filter [S14510] works only on linear light in single
precision, so the documented chain is `zscale=transfer=linear,tonemap=...,
zscale=transfer=bt709,format=yuv420p`. `zscale` and `tonemap` are present
in FFmpeg 6.1.1 here; this section was not run on HDR footage (no HDR
source on hand), so the algorithm advice is the vendor's wording.

- `none`: only desaturates overbright pixels (default).
- `clip`: hard-clips; exact colour for in-range values, distorted above.
- `linear`: stretches the whole gamut by a linear factor.
- `gamma`: fits a logarithmic transfer between the tone curves.
- `reinhard`: keeps overall brightness; flattens detail and degrades colour.
- `hable`: keeps shadow and highlight detail; darkens everything a little.
- `mobius`: smooth roll-off, keeps colour for in-range material.
Decision rule from the vendor's own comparison: `mobius` when colour
accuracy matters (skin, brand colour), `hable` when detail matters more
than brightness accuracy (a bright window behind a face), `reinhard` only
when overall brightness must hold, `clip` only when almost nothing is
out of range. Parameters: `param` is the algorithm's own knob (`mobius`
transition point default 0.3, higher keeps colour more exact but loses
bright detail; `reinhard` 0.5; `gamma` exponent 1.8; `hable` ignores it);
`desat` default 2.0 turns super-highlights to white and works only if
the frame has a colour tag (0 disables); `peak` is the source's peak
brightness: read it from the file's metadata, never guess.

## Choosing

- HDR phone clip into an SDR social edit: tone map once, at the start,
  with `mobius` for people and products; then grade in SDR.
- Mixed SDR and HDR in one timeline: convert the HDR to SDR before the
  cut; never grade across a range change.
- A colour-critical brand colour in the shot: `mobius`, then check the
  brand patch on the vectorscope; `hable` would darken it.
- A deliverable that must stay HDR: no tone mapping; follow the
  platform's HDR upload rules and keep the metadata.
