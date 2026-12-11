# Composite pass (`composite-pass`)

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
    mark was removed. Route: desk tool for the track, bench for the
    measures. No paid asset. Measures: track slip 1.4 px at frames 91,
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
    checked. Route: person. Measures: patch difference 0.7 points
    from its neighbour's (limit 1.0); no repeated tile at 100 per
    cent; plate grain 2.4 per cent, patch 2.3.
  - Held for machine check: None.
  - Before: `ref/S4-before-sheet.png` (frames 181, 210, 240).
  - After: `ref/S4-after-sheet.png` (frames 181, 210, 240).
- S6 (frames 301 to 390, 3.0 s):
  - Work: enlarge a 720 x 1280 generated clip to 1080 x 1920, factor
    1.5. The shot was a leading cutaway, the generation specialist
    judged a re-run not worth its estimate. Method: video enlargement
    service, `effects` asset A7 of generation plan v2, estimate
    3000000 USD micros for the test span and the full run. Test of two
    seconds first: the technician's face was changed in the test
    (jaw line and a moustache edge); the setting was lowered and the
    second test held the face. Measures: structural similarity against
    the plain resize in the face area 0.93 (floor 0.9); luminance jump
    between frames under 1.4 per cent (limit 2); text on the van door
    read correctly: unchanged.
  - Held for machine check: face of the technician, frames 301 to
    390, read at full size by the blind viewers (`viewer-frames`);
    the score cannot say it is the same man.
  - Before: `ref/S6-before-sheet.png` (frames 301, 345, 390).
  - After: `ref/S6-after-sheet.png` (frames 301, 345, 390).

Outcomes:
- Shots in the rough cut: 8.
- Done: 2; Held: 1; Changed shot: 0; Declined: 0; No work: 5. The five
  add up to the shots in the cut.
- Paid tasks: A7, 3000000 USD micros, inside the asset's estimate.

Labels and records:
- Generated or altered content to label: S1 to S8 hold generated
  picture; S6 was enlarged by a model: noted for the Social Media
  Manager.
- Content Credentials: kept; the enlargement service's output was
  checked and the data is present on S6.
- Source of truth for the product: supplied photographs `P-0112` to
  `P-0114` (van and service panel).

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Blind viewers read S6 face, S3 thumb | `creative-director` | 2027-04-23 |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `film-editor` | Place files for S3, S4, S6 by frame range | 2027-04-22 |
| `creative-director` | Release S6 only after the person check | 2027-04-23 |
