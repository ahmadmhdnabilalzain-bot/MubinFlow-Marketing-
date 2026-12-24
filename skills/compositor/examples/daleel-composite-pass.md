# Composite pass (`composite-pass`)

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

- Client: Daleel Home Care (fictional)
- Version: v2, 2027-04-21
- Author: `compositor`
- Status: in review
- Built from: `production-plan` v1 (signed off, declares
  piece-needs-compositing for shots S3, S4 and S6), `generation-plan`
  v2 (signed off), `rough-cut` v1 (signed off)

## Shots

- S3 (frames 91 to 180, 3.0 s at 30 fps, vertical 1080 x 1920):
  - Work: replace the outdoor air-conditioning unit's generated
    badge. The generated unit carried a brand mark that is not Daleel's
    and not a product Daleel services; the shot needs a believable
    generic unit, not a named one, so no artwork is placed. Method:
    plain panel texture
    from the supplied service-van photograph of the same unit type,
    tracked on the unit's front face by a planar track (four points),
    with the plate's light and a 1.5 per cent grain pass. No claim
    mark was removed. Route: Blender through the engine for the track, bench
    for the measures. No paid asset. Measures: track slip 1.4 px at frames 91,
    135, 180 and 2.0 px at the worst frame 152 (limit 2); patch edge
    halo 3 levels (limit 6); no text left on the panel.
  - Held for machine check: frames 152 to 160, a hand crosses the
    panel; the thumb over the panel edge is read at 200 per cent by
    the blind viewers (`viewer-frames`).
  - Before: `ref/S3-before-sheet.png` (frames 91, 135, 152, 180).
  - After: `ref/S3-after-sheet.png` (frames 91, 135, 152, 180).
- S4 (frames 181 to 240, 2.0 s):
  - Work: removal of a loose cable on the villa wall behind the
    technician. Rung 3, patch from a still plate frame by a planar
    track on the wall; the wall texture is plaster, so repeats are
    checked. Route: bench. Measures: patch difference 0.7 points
    from its neighbour's (limit 1.0); no repeated tile at 100 per
    cent; plate grain 2.4 per cent, patch 2.3.
  - Held for machine check: None.
  - Before: `ref/S4-before-sheet.png` (frames 181, 210, 240).
  - After: `ref/S4-after-sheet.png` (frames 181, 210, 240).
- S6 (frames 301 to 390, 3.0 s):
  - Work: bring a 720 x 1280 generated clip into the 1080 x 1920 film,
    factor 1.5. The shot is a leading cutaway. Method: plain resize on
    the bench (no upscaler). Measures: round trip similarity against
    the source 0.97 (floor 0.95); luminance jump between frames under
    1.4 per cent (limit 2); text on the van door reads as the source.
  - Held for machine check: face of the technician, frames 301 to
    390, read at full size by the blind viewers (`viewer-frames`).
  - Before: `ref/S6-before-sheet.png` (frames 301, 345, 390).
  - After: `ref/S6-after-sheet.png` (frames 301, 345, 390).

Outcomes:
- Shots in the rough cut: 8.
- Done: 1; Held: 2; Changed shot: 0; Declined: 0; No work: 5. The five
  add up to the shots in the cut.
- Paid tasks: None.

Labels and records:
- Generated or altered content to label: S1 to S8 hold generated
  picture; S6 is resized only.
- Content Credentials: Not known: the bench re-render's manifest is
  not confirmed; `film-editor` finds out at the host's signing step.
- Source of truth for the product: supplied photographs `P-0112` to
  `P-0114` (van and service panel).

## Alternatives rejected

- S3: Chosen: planar track with a van-photograph texture, because the
  panel is flat and the track slipped 2.0 px at worst (limit 2).
  - Rejected 1: regenerate the unit. Why: three runs earlier gave
    another brand mark each time. Tried: yes (3 runs).
  - Rejected 2: place Daleel artwork on the panel. Why: Daleel does not
    make or service that unit; the mark would be a false claim. Tried:
    no.
  - Reopen when: Daleel names a unit brand it services.
- S4: Chosen: still-plate patch, because the wall is plain plaster.
  - Rejected 1: clone from the next frame. Why: the cable crosses the
    seam, so the copy repeats it. Tried: yes (2 frames).
  - Rejected 2: a new take of the wall. Why: the patch passes and a
    take costs a new run. Tried: no.
  - Reopen when: a new take is needed for another reason.
- S6: Chosen: plain resize, because no upscaler is used and the
  1.5 times resize keeps the van-door text the source has.
  - Rejected 1: a video enlargement service. Why: we use no generation
    upscaler (4pa, 5ay). Tried: no.
  - Rejected 2: re-run the generation. Why: the first run took four
    attempts to hold the face. Tried: no.
  - Reopen when: a new take at 1080p passes the face check.

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Blind viewers read S6 face, S3 thumb | `creative-director` | 2027-04-23 |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `film-editor` | Place files for S3, S4, S6 by frame range | 2027-04-22 |
| `creative-director` | Note the blind read on S6 | 2027-04-23 |
