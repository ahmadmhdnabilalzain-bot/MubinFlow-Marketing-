# Gaps: where the packs were silent, vague, wrong, or led to worse work

Each entry: the file, what happened, what it should say. Numbered by
importance; the first ten are the ones to fix first.

## Gaps in the packs

1. `skills/video-editing/final-check.md` and `inputs.md`: written for
   footage. Items 1, 5, 10, 13, 15, 16, 20 and 25 assume cameras,
   speech or skin; for a drawn, silent piece five items could only be
   `not checked` and tell nothing. It should have a short section
   "drawn or synthesised pieces" that replaces them with checks that
   mean something there (palette values at a pixel, glyph and layout
   checks, cue frames against edit list).
2. `final-check.md` item 3 (frozen frames): a planned hold of a graphic
   fails it and the cure (never let anything stop; ambient motion) is
   in no pack. It should exempt planned holds up to a length, and say
   that motion graphics keep a slow ambient movement.
3. `skills/video-editing/mixing-and-loudness.md`, `loudness-standards.md`,
   `music-editing.md`: all assume speech and licensed music. For a
   silent music-led advert they give no level for the bed, no gap to
   effects, no way to measure stems after a bus, no guidance for
   synthesising sound in code (tempo, structure, cue lists). They should
   have a "music-led, no voice" case and a "synthesised bed" recipe.
   The sonic asset in the brand guidelines ("a two-note crack") has no
   specification either.
4. `video-editing/motion-and-titles.md`, `motion-numbers.md`: a floor of
   44 px for body text and hooks of 64 to 96 px; no advice for type-led
   motion graphics (hero text at 100 px and above), none for legal or
   brand lines in a 15 second slot. This piece broke the 44 px floor
   for the English promise line (40 px) because the line is fixed copy
   of nine words.
5. `video-editing/rhythm-by-format.md` (reading times): the formula for
   bilingual hold gives 2.6 s for a six-word terms line and 3.1 s for
   the nine-word promise line, which cannot fit a 15 second advert
   with a 3 second end card. It should say what to do with mandatory
   lines (move to caption, shorten the line, lengthen the card) and
   give a minimum end-card length for a card with offer, URL and
   promise.
6. Bilingual video rules disagree: `uae-market/languages.md` says two
   separate files for video; `video-editing/arabic-titles.md` gives a
   stacked bilingual card with "at most 4 lines"; the brief asked for
   both languages on screen. There is no rule for a silent video, and no
   language code for the file name (`enar` was invented; the pattern in
   `measurement/naming-conventions.md` takes one). It should rule both.
7. `skills/platform-specs/delivery-ceilings.md` and
   `video-editing/export-and-delivery.md`: "8 Mbps at 30 fps" is not
   said to be a cap, a target or a floor; flat graphics encode at 1.5
   Mbps, so "never above" is satisfied but "at the ceiling" is not
   meaningful. YouTube's closed GOP at half the frame rate and the
   pack's 2 second keyframe interval disagree (2 s was used). A drawn
   master has no "recorded frame rate": the rule for choosing one is
   missing (30 was chosen, as the lowest every destination accepts).
8. `creative-director/examples/rimal-brand-guidelines.md`: the five-day
   line "appears on every ad, unchanged" contradicts a one-day
   claim (Monday to Tuesday). The pack needs a rule for a stronger,
   conditional claim next to a standing promise line (the piece shows
   both and needs a qualifier). It also lists no black-on-orange ratio
   (4.68:1, the most useful pair), cites "white on black" when white is
   not in the palette, and gives 60/30/10 without saying whether it is by
   area or time (measured by area: 39/32/18). No logo files exist for
   any fixture, so the compact mark and the Arabic logotype were drawn
   in code (against the rule not to redraw).
9. Arabic size ratio: guidelines say 6 per cent after an x-height
   overlay; `arabic-titles.md` says 10 to 15; `motion-numbers.md` says 14
   to 15; `typography-arabic-latin.md` says "expect little or no change"
   for the Plex pair. Four numbers, no tool to measure in a code
   renderer. It should say one number for the Plex pair, with a method
   a renderer can run (the overlay was not run here).
10. `compliance/consumer-protection.md` and `promotions-and-competitions.md`:
    no rule whether "free delivery" or a delivery-time promise is a
    promotion needing a permit, and none on substantiating a speed
    claim ("at your door Tuesday") or on a date that ages (a stamp that
    shows a real date makes the advert one week old). The piece avoided
    any offer that costs money because of this, which is a weaker advert
    than the brief wanted.
11. `video-production/programmatic-video.md`: names Remotion and FFmpeg
    but no recipe: browser binary and flags in a container, bundled
    fonts and `FontFace` loading, deterministic renders, ProRes profile
    names ("standard" is 422), Arabic shaping check. Remotion's company
    licence is left to "check before a paid project" and was not
    decided here (see `licences.md`).
12. `final-check.md` item 8 (pops and clicks): cannot separate a click
    from a designed onset by sample steps. Item 24 gives no luminance
    threshold; 0.1 of relative luminance over 25 per cent of the frame
    was used (WCAG's definition), measured on small frames.
13. `platform-specs/organic/instagram.md`: organic safe zones reuse the
    ad margins (14, 35, 6 per cent); the 35 per cent at the bottom
    leaves under 60 per cent of the height for text and makes
    compositions top-heavy. It should say whether illustration may use
    the lower band, and give the Reels grid (1:1) safe area.
14. `creative-director/templates/creative-brief.md`: asks for upstream
    documents (strategy, pillars, dossier) that do not exist in a
    sample; a short form with "fixture facts only" is missing, and the
    success metric needs a baseline the fixture does not hold.

## Decisions taken from my own judgement

- Offer: no discount and no free item; the offer is a weekly order
  deadline (Sunday 10 pm) for Monday's roast, a real service limit. The
  deadline, the Monday roast and Tuesday Dubai delivery are invented
  and logged "needs document" (`02-script.md`).
- 30 fps, 15 frame beats at 120 bpm, hard cuts only.
- One bilingual file, English leading, Arabic stacked above on every
  card, Arabic imperatives in the plural (Rimal's voice example).
- No voice: the piece is silent (music and effects only), so the word
  budget is zero.
- Derived illustration tones (sage, tan, brown) from the palette.
- Palette proportions: leaned to orange and black more than 60/30/10.
- Arabic 10 per cent above Latin on all text; Western digits.
- Hook set at 100 and 110 px, above the pack's 64 to 96 px.
- Stamp text: Latin ring, Arabic day in the straight centre line.
- Ambient motion on holds; stamp ring turning 0.5 degree a frame.
- H.264 capped at 8 Mbps with CRF 17; level 4.2; 2 second GOP;
  loudness -14 LUFS with a -2 dBTP ceiling in the mix to leave room for
  the encoder.
- The committed master is the H.264 file; the ProRes master is a
  regenerable intermediate (the brief caps the master at 8 MB).
- The Arabic strings were written by the same author as the English:
  no native review took place.
