# Grade pass (`grade-pass`)

- Client: Sahaab Skin Clinic (fictional)
- Version: v1, 2027-04-02
- Author: `film-editor`
- Status: in review
- Built from: `rough-cut` v1 (signed off), `production-plan` v1 (signed
  off), `brand-guidelines` v1
- Engine: DaVinci Resolve Studio where the host passes it (tools.md),
  else film_finish (Blender); sheet rendered in the same engine
- Piece id: c0171

## Look
- Name and version: clinic-neutral v1, 2027-04-01.
- Spaces: input BT.709 SDR, tagged; working and delivery BT.709 SDR;
  master tagged BT.709, limited range.
- Direction: clean, cool-neutral, no glow. The grade must not suggest a
  treatment result; no look is applied to skin beyond correction.
- Numbers: white point -100 K (cool-neutral); contrast +3 per cent;
  saturation -2 per cent overall; no tone push.
- Carrier: CDL per shot only; no LUT. Strength not applicable: no LUT.
- Reference frames: face s2 at 50 per cent; room s1 at 25 per cent; a
  dark shot is not applicable: the film has no dark shot.
- Delivery checks: peak 91 per cent, floor 4 per cent; BT.709 on all
  three tags; phone check at half and full brightness passed on all
  faces.
- Rejected alternatives:
  - Chosen: CDL per shot, no LUT. Rejected: a cool LUT on all shots.
    Why: a look on skin could suggest a treatment result. Evidence:
    the brand guide's no-glow rule; skin angle held on the s2
    reference. Reopen if: the clinic's guide allows a skin look.

## Per shot

- s1: hero yes; exposure -0.1 stop, balance -60 K; CDL in rec709;
  reception, the white wall held at 90 per cent.
- s2: hero yes; gain 1.04, saturation -2 per cent; CDL in rec709;
  doctor and patient, one window each.
- s3: scene hero s2; refused to the `generation-specialist`; no
  carrier; enlarged shot with waxy skin, see consistency.

## Skin
- Dr Reem (s1, s2), MST 5: angle 122 degrees, level 44 per cent,
  chroma 25 per cent; white coat kept at 90 per cent with folds.
  The doctor's face is left on its line; no brightening.
- Patient (s2), MST 3: angle 120 degrees, level 58 per cent, chroma 24
  per cent. The two faces were not brought to one level; each is inside
  its own band.
- Patient hand in s3: not graded; the shot is refused (see below).

## Consistency
- Sheet: `sahaab_c0171_grade-sheet_v1.png`, frames at 25, 50 and 75 per
  cent, same crop, skin and neutral patches shown; page two in cut
  order. The two treatment-room frames in the sheet are graded
  identically to the reception frames: no second grade exists.
- Table, s1 and s2 are two scenes (reception, treatment room), so the
  looser table applies: luma before 52, 49; after 51, 50. Balance
  after 5,300 K and 5,350 K. Saturation within 2 per cent. Clipped 0.2
  and 0.1 per cent; crushed 1 and 3 per cent; flicker 0.3 and 0.5 per
  cent.
- Gaps: none.

## Open issues
- s3 was enlarged from a small source and the patient's skin reads waxy; the
    cure would need smoothing the grade must not add and cannot undo.
    Refused to the `generation-specialist` with the frame, the measure
    (spread of the face sample about half that of s2's) and the reference s2
    face. No grade was applied to s3. A concern to the `creative-director`:
    because the film is a clinic, s3 must not be graded to look clearer than
    s2; `compliance` has the note. This is a hand-off note, not a statement
    that anything is permitted.

## Open items
| Item | Owner | Due |
|------|-------|-----|
| s3 remade at 1080p or 720p | `generation-specialist` | 2027-04-05 |
| Take the graded shots into the final | `film-editor` | 2027-04-05 |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `quality-reviewer` | reads the grade for the film review | 2027-04-05 |
