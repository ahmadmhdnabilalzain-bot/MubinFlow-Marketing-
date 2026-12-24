# Arabic and the UAE in Blender work

Verified: 2026-12-10 (Blender 5.3).

Read for: any film with Arabic text or a right-to-left layout, and
UAE facts that change how a Blender finish is made. General UAE facts
are in [uae-market](../uae-market/SKILL.md); Arabic language review is
the Arabic editor's job.

Fits: any film with Arabic text or a right-to-left layout, and the UAE facts
that change how a Blender finish is made.

Not for: general UAE facts (uae-market) or Arabic language review, which is
the Arabic editor's job.

## Arabic lettering: do not set it in Blender

- Blender shows right-to-left order in text input boxes, but not for
  3D text objects, text nodes or sequencer text strips [S21].
- The text engine is left to right and has no complex shaping, so
  Arabic is drawn as isolated, unjoined letters in the wrong order
  [S21][S22].
- Therefore: Arabic never goes through a Blender text object, a
  sequencer text strip or a compositor text node. Typing Arabic into
  those and "looking OK" in a preview is the trap; the shaping defect
  shows only on inspection. Pasting a reversed string does not fix
  the joins and breaks diacritics.

## The right pipeline

1. Lay out the Arabic in a tool that shapes it (a browser engine or
   a layout tool with a complex-text engine), at the film's final size
   or 2x, with the brand's Arabic typeface.
2. Export as a transparent PNG sequence, an SVG converted to curves, or
   a movie with alpha (ProRes 4444), per the motion-design
   `transparency-and-delivery.md`.
3. Bring into Blender as a picture or film layer (engine-support.md:
   layers over the film with alpha over).
4. Every on-screen Arabic frame is checked by automated readers: OCR
   read-back, the shaping check and the three-reader panel (the quality
   bar holds the area `not scored` until all pass), then the Arabic gate
   records it with an Opus second check (4me, 4mn). The panel alone passes
   nothing; no step waits for a person.
5. Write the text, a gloss and the font file id in the job note.

Arabic that must have depth (extruded or beveled) is the one exception:
shape it with a shaping engine and build curves, as tested in
three-d-arabic-text.md; the Arabic editor still reviews a cropped
still of the title; code checks its placement.

Done when the layer is a picture, the Arabic editor has passed the still and the
attested-usage check has run on its words, and no Blender text object carries
Arabic.

## Layout and motion in right-to-left films

- In an Arabic-first film the reading direction is right to left: titles
  enter from the right, progress bars fill leftwards, lists read from
  the right. Mirror the layout, not the pictures.
- A bilingual title shows Arabic and English as separate lines with
  separate layers, never in one line; give each its own timing.
- Numerals: ask the client whether Western or Arabic-Indic digits;
  keep one system through the film.
- Do not stretch or letter-space Arabic letters: letter-spacing
  breaks joins.

## Captions and subtitles

Subtitles for Arabic films are burned in as picture layers made
outside Blender, or delivered as a separate subtitle file when the
destination takes one; they are reviewed by the Arabic editor. Place
them in the destination's safe zone (platform-specs).

## UAE facts that change the finish

- **Colour and brand**: gold, deep green and desert tones are common;
  they sit in sRGB, not in saturated wide gamut; check on a phone
  (colour-ocio-aces.md). [judgment]
- **People and modesty**: clothing, gestures and mixed groups follow
  the client's brief and the UAE market guidance; the compositor
  never alters a person's body or dress without the client's
  approval and the person's consent (see compliance).
- **Calendar**: Ramadan, Eid, National Day and the
  summer season change what is shown and when; the film editor asks the
  account manager for the campaign calendar before a final cut.
- **Weather and light**: the desert sun is harsh; plates shot at midday
  have hard shadows; schedule a golden-hour grade, or lift shadows
  in the compositor with care.
- **Dust and haze**: a grade that removes haze in a Dubai skyline
  looks unreal; keep some haze for believability. [judgment]

## Failure modes

- Joined letters appear separate: the text was set in Blender.
- Words in the wrong order: a mixed Arabic and Latin line set in a
  left-to-right engine.
- Title flies in from the wrong side: layout not mirrored.
- Western digits in an Arabic film that was briefed for Arabic-Indic.

## Quality gate

Every Arabic frame is a layer made outside Blender and passed by the
Arabic gate with its Opus second check (4me, 4mn); no step waits for a
person. The job note lists the text, gloss and font id.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Choosing

Deepened 2026-12-14.

- Arabic lettering for a film: shaped outlines or a design-tool
  layer (three-d-arabic-text.md); not Blender's text object.
- A right-to-left film: mirror direction and movement in the
  structure; not a text swap in an English layout.
- Captions: burned from an ASS file in FFmpeg (the ffmpeg pack);
  not a Blender text strip.
- Near alternative: pre-render the Arabic title in a design tool as
  a PNG with alpha and bring it in as a layer.
