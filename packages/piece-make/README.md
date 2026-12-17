# piece-make

One `PieceSpec` to a finished, gated file.

```ts
const r = await makePiece(spec, costSheet, refs, seams);
// r.ok: file(s), sha256, the gate result, the spend against the sheet,
//       and a log of every choice.
// !r.ok: the stage it stopped at, the reason, the fix list.
```

`costSheet` is spec-cost's `PieceCost` for the piece; its lines are the
caps. `refs` carries the delivery profile id, the reference dossiers
(beat-gate's `Comparison`), the brand, the first-pass rate the sheet
was made at, the route (`ffmpeg` or `blender`), a look and a work
folder. `seams` holds every outside service: takes, voice, sound,
pictures, the judge and (optionally) the OCR.

## A reel

1. The shot list and takes come from spec-cost; each take goes through
   the `TakeMaker` seam (the live one is media-gen's Media port, off
   unless switched on).
2. Each take is measured (sharpness with finish's edge measure,
   motion, length, size). Faults are refused with a reason; the
   sharpest take that passed is kept.
3. Voice, music and effects are laid; music is ducked under the voice
   (audio-check) and the mix is brought to the network's loudness
   target (inside the profile's tolerance and the gate's window).
4. Text and captions are drawn by motion-html on black and screened
   over a darkened band; a look from finish is applied to each shot.
5. The edit timeline is rendered by Blender or, as the fallback, by
   the FFmpeg engine, exported with the profile's settings, brought to
   the loudness aim, and checked against the profile.
6. The text is read back from frames with the OCR seam.
7. The beat gate runs against the reference dossiers at exactly the
   network's best upload size. A refusal stops delivery and returns
   the fix list.

Spend is asked of the ledger before each call; a call that would go
over its sheet line, or a line already over, stops the piece.

## Carousels and pictures

Slides come from the picture route, text is laid by motion-html, each
slide is fitted (cover crop) to the network's feed size and checked
against the profile.

With `Refs.social` set (sector, client key, brand kit, optional family),
the slides are laid by a code-made template family instead
(`@payroll/marketing-social-templates`): feed post, carousel cover,
inner and closing slides, a three-frame story, English or Arabic. A
slide whose text spills, leaves the margin or sits under a story's
covered bands stops the piece at the `text` stage, naming the slide.
Words are read back from the whole slide, not the old text band.

## Recorded and live

Tests use recorded makers (FFmpeg-made clips with faults planted,
tones, stills, a recorded judge). Free local tools run for real:
FFmpeg, Chromium (motion-html), Tesseract (OCR) and Blender. The OCR
language data is a git-ignored cache; `pnpm --filter
./packages/arabic-check data` fetches it. Blender comes from
`packages/studio/three-d/scripts/install-blender.sh`.
