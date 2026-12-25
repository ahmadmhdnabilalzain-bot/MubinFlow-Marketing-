# Composite pass (`composite-pass`)

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead. Gemini never reads Arabic (a cropped caption excepted).

- Client: Rimal Roastery (fictional)
- Version: v1, 2027-03-09
- Author: `film-editor`
- Status: in review
- Built from: `production-plan` v1 (signed off, declares
  piece-needs-compositing for shots S2 and S5), `generation-plan` v1
  (signed off), `rough-cut` v1 (signed off)

## Shots

- S2 (frames 61 to 150, 3.0 s at 30 fps, vertical 1080 x 1920):
  - Work: placement of the 250 g Ethiopia bag on the counter of the
    generated cafe plate. The plate was generated without a pack; the
    first generation showed a pack with wrong lettering and was
    refused. Method: supplied cut-out (photograph on white sweep,
    view 8 degrees above the plate's camera angle), contact shadow
    blur 5 per cent of pack width at 45 per cent opacity, cast shadow
    offset 0.4 times pack height at 22 per cent, soft because the
    window light is soft, counter reflection 18 per cent fading over
    one pack height, grain match 1.8 per cent, fresh each frame. The
    shadow falls to the right, away from the window at the left. Locked
    camera: no track. Route: Blender through the engine for
    the placement, bench for the measures.
    No paid asset. Measures against targets: edge halo 4 levels
    (limit 6); contact dip present; blacks within 2 per cent of the
    plate (limit 3); neutral cast within 3 levels (limit 4); green
    label patch colour difference 2.1 after the lamp's cast was
    divided out (limit 3); label text read character for character
    against the supplied artwork at 100 per cent: the same.
  - Held for machine check: top fold of the bag, frames 61 to 150:
    the paper fibres at the crimp, read at 200 per cent by the blind
    viewers (`viewer-frames`).
  - Before: `ref/S2-before-sheet.png` (frames 61, 105, 150).
  - After: `ref/S2-after-sheet.png` (frames 61, 105, 150).
- S5 (frames 211 to 270, 2.0 s):
  - Work: removal of a second cup that the generator placed behind the
    first, partly covering the steam. Rung 3 of the ladder: patch from
    frames 241 to 270 where the cup had moved out of the area, placed
    by a planar track on the counter. Route: bench. Measures: the
    patch's frame-to-frame difference 0.6 points from its
    neighbour's (limit 1.0); no repeated texture at 100 per cent;
    grain 2.0 per cent against the plate's 2.1.
  - Held for machine check: None.
  - Before: `ref/S5-before-sheet.png` (frames 211, 240, 270).
  - After: `ref/S5-after-sheet.png` (frames 211, 240, 270).
- S7 (frames 331 to 390, 2.0 s):
  - Work: repair of banding in the blurred back wall of the cafe.
    Method: 0.8 per cent noise added to the wall region before the
    final encode, at 10 bits; no change to the product or the face.
    Route: bench. Measure: banding strip at four times contrast showed
    9 steps across the wall, now none visible; the platform's
    preview re-encode checked.
  - Held for machine check: None.
  - Before: `ref/S7-before-sheet.png` (frames 331, 360, 390).
  - After: `ref/S7-after-sheet.png` (frames 331, 360, 390).

Outcomes:
- Shots in the rough cut: 9.
- Done: 2; Held: 1; Changed shot: 0; Declined: 0; No work: 6. The five
  add up to the shots in the cut.
- Paid tasks: None.

Labels and records:
- Generated or altered content to label: S1 to S9 hold generated
  picture; the Social Media Manager applies the current label of each
  platform before release.
- Content Credentials: Not known: the generated plates carried a
  manifest; the bench re-render of S2, S5 and S7 carries none that is
  confirmed. The edit pass finds out at the host's signing step.
- Source of truth for the product: supplied photographs `P-0041` to
  `P-0045` (250 g Ethiopia bag, five angles).

## Alternatives rejected

- S2: Chosen: the supplied cut-out placed on the bench, because its
  label reads the same as the supplied artwork.
  - Rejected 1: regenerate the bag. Why: the model changed the label
    text on every run. Tried: yes (3 runs).
  - Rejected 2: AI matte and relight. Why: the fold edge is thin paper
    that a model matte eats. Tried: no.
  - Reopen when: the supplied artwork can be placed by a track.
- S5: Chosen: still-plate patch, because frames 241 to 270 show the
  area clear.
  - Rejected 1: AI removal. Why: it invented steam over the cup
    area. Tried: yes (2 frames).
  - Rejected 2: a new take. Why: the patch passes. Tried: no.
  - Reopen when: the patch fails the blind read.
- S7: Chosen: noise before the encode at 10 bits, because the platform
  preview re-encode kept the wall clean.
  - Rejected 1: a blur and grade pass. Why: it moved the wall colour
    off the plate by more than the grade limit. Tried: yes.
  - Rejected 2: regenerate the wall. Why: the generator banded again.
    Tried: no.
  - Reopen when: the platform changes its encode.

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Blind viewers read bag crimp in S2 | `creative-director` | 2027-03-11 |
| Phone-size banding test on S7 | `film-editor` | 2027-03-11 |
| Credentials state of S2, S5, S7 | `film-editor` | 2027-03-11 |
| Place files for S2, S5, S7 by frame range | `film-editor` | 2027-03-10 |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `creative-director` | Note the blind read on S2 | 2027-03-11 |
