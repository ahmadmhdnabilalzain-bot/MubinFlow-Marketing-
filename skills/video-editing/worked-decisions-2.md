# Worked decisions (6 to 10)

Read with [worked-decisions.md](worked-decisions.md). Same form: the
situation as the agent holds it (inputs from inputs.md), the options, what
a senior editor chooses and why, and what a junior would have done.
Numbers are starting points. [judgment]

## 6. An HDR phone clip in a standard timeline (colour correction)

- Situation: Sahaab Skin Clinic, a cinema camera in log plus one phone
  clip. Inputs: file data (6): the phone clip is tagged HDR (a BT.2100
  transfer) and wide gamut; scopes (7) show the phone clip's highlights
  at 100 per cent and saturation high.
- Options: grade the phone clip by eye; convert once; drop it.
- Senior: tone-map the phone clip to SDR once with a managed transform,
  tag BT.709, then match to the hero shot within tolerance. Why: HDR has
  its own transfer functions and tone mapping; grading before conversion
  hides the problem (colour-scopes-and-transforms.md).
- Junior: lowers the clip's saturation by eye and exports.

## 7. The brand colour against the product (grade)

- Situation: Rimal Roastery's brand is a warm orange; the product bag is
  the same orange. Inputs: scopes (7): the brand hue sits 12 degrees from
  the skin line; reference frame of the bag.
- Options: push the orange in footage; push in graphics only; neutral
  grade.
- Senior: keep the orange exact in titles and graphics, do not push it in
  footage (within 25 degrees of the skin line), and check the bag's hue
  within 5 degrees of the reference. Why: pushing orange tints skin and
  changes the product (colour-theory.md).
- Junior: adds a strong orange secondary across the frame.

## 8. A long Arabic name on a bilingual card (titles)

- Situation: a name card for Hessa Al Mansoori Al Falasi (long). Inputs:
  transcript (1) with times; frames (2); title sheet.
- Options: shrink the font; shorten the name; wrap to extra lines.
- Senior: ask the client for the form of the name the person uses
  publicly and use it in both scripts, keep the card at four lines, keep
  the Arabic size at the guidelines' ratio, never go below the minimum
  sizes, and end the hold before the cut. The Arabic lettering and the
  spelling are `automated check`. Why: a shrunk name falls below
  readable size, and extra lines break the four-line limit
  (motion-numbers.md, arabic-titles.md).
- Junior: shrinks the text to 28 px to fit one line.

## 9. Variable frame rate phone clips in a hand-over (media)

- Situation: an editor leaves. Inputs: file data (6): phone clips are
  variable frame rate, 30 average, project at 24; proxies with different
  names; a font missing.
- Options: leave as is; convert on the timeline; convert once from the
  originals.
- Senior: convert each phone clip first to constant 30 (its own rate)
  from the original, then to 24 by a named conversion with true in-between
  frames, never repeated ones,
  log the original name, rename proxies to match their originals, store the
  font and its licence, export an interchange file and test an import on a
  second machine. Why: drift and judder follow variable rates, and a
  straight conversion of a variable-rate clip to 24 drops frames
  unevenly; relink fails on mismatched names (conform-and-interchange.md,
  media-management.md).
- Junior: tells the new editor to "find the final".

## 10. Rendering above a ceiling (export), with a missing row

- Situation: a client says "render everything in 4K to be safe"; the
  master is 1920 x 1080. Inputs: file data (6). The delivery-ceilings
  file has no row for the client's website banner (a missing input).
- Options: render 4K; render to the known ceilings and ask for the
  banner size; guess the banner.
- Senior: apply the pack's rule not to render above a destination's
  ceiling: render each known destination at its own ceiling cut from the
  master, never upscale (films are never 4K, not even "to be safe"),
  ask the web team for the banner size, and tell
  the client that 4K from a 1080p source costs more and is compressed
  again by the platform (`[unverified]` that nothing visible is gained).
  For the vertical cut warn that a crop of 608 x 1080 would be enlarged.
  Why: export-and-delivery.md.
- Junior: upscales the master to 4K for all destinations.

## Choosing

Craft practice [judgment]; confirm against the brief.

- Each case is a pattern, not a template: check what the brief asks, what
  the inputs show and what the cheapest sufficient fix is.
- Where two cases pull different ways, take the one that protects the
  client's claim and the viewer's time.
