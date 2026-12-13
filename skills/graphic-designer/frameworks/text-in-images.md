# Text in images

## When to use

Use whenever words sit on a graphic: headlines, prices, offers, labels
and captions burned into an image. For the words themselves ask the
Copywriter via the Creative Director; this file covers their setting.

## Rules

1. Burned-in text is invisible to search, screen readers and
   translation. Anything essential also goes in the caption, alt text
   or ad text field. Done when each burned-in line has a text twin.
2. Keep ad image text short: headline and one support line. Platforms
   have limited or dropped their old text-share rules, so the limit now
   is legibility and delivery quality; confirm the placement's current
   policy in `platform-specs` and `compliance` before designing around
   a text share [judgment].
3. Contrast: body-size text needs at least 4.5:1 against what is behind
   it; large text 3:1 (see the colour framework) [S1].
4. Text over photographs needs a stable backing: a solid or gradient
   scrim of 40 to 60% black or the brand dark, a blurred panel, or a
   quiet image zone sampled at multiple points [judgment]. Measure the
   worst point behind the text, not the average.
5. Size by placement, not taste (pixel values on a 1080 px canvas):
   headline 72 to 120 px; support line 40 to 56 px; legal or footnote
   at least 24 px [judgment]. Smaller text goes in the caption.
6. Line length: 12 to 28 Latin characters per headline line, 10 to 22
   Arabic characters per line [judgment]. Break lines at phrases, not at
   the box edge.
7. Line height: Latin headlines 1.05 to 1.15; Latin support text 1.3;
   Arabic line height measured for the family, as the brand guidelines
   give it (see the Arabic typography framework).
8. Never put text across a face, a product label or the area the
   platform overlays cover (zones: `platform-specs`).
9. No text on moving busy backgrounds in animation; hold the text on a
   scrim or a still plate.

## Legal and mandatory text

Disclaimers, licence numbers, terms and "ad" or "sponsored" labels come
from compliance (see `compliance`). Set them at 24 px or more on a
1080 px canvas, in a stable contrast pair, and never inside the
platform overlay zones. Where a regulator requires the text to be
legible, a 24 px line at 360 px preview is 8 px: check it on a real
phone before you call it legible.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Worked mini-example

Sahaab Skin Clinic story ad, 1080 x 1920. Photo of clinic reception,
darkest region top. Headline Arabic "استشارة جلدية في جميرا"
(Dermatology consultation in Jumeirah), 96 px, white on a 50% black
gradient scrim that runs 0 to 560 px from the top. Contrast of white on
the lightest scrim pixel measured 7.2:1. English twin below at 56 px.
Licence line from compliance at 28 px in the bottom safe zone. Done.

## Failure modes

- Text sampled at one pixel on an image that varies; the lightest
  patch under the text fails. Sample a 5-point grid under every text
  block.
- Gradient scrim too weak after export compression bands the sky.
  Add 1 to 2% noise to the gradient before export.
- Text size set in the design tool at 100% but shipped at a reduced
  placement size (for example a 1:1 crop inside a 4:5 feed); check the
  displayed size.

## If results are bad, check first

Does the first-glance read still work when the text is blurred to
grey? If the offer or price only lives in small text, move it to the
focal point.
