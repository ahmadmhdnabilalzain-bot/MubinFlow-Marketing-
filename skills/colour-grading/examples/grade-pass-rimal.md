# Grade pass (`grade-pass`)

- Client: Rimal Roastery (fictional)
- Version: v2, 2027-03-09
- Author: `film-editor`
- Status: in review
- Built from: `rough-cut` v1 (signed off), `generation-plan` v1 (signed
  off, all assets accepted), `production-plan` v1 (signed off),
  `brand-guidelines` v1
- Engine: DaVinci Resolve Studio where the host passes it (tools.md),
  else film_finish (Blender); colour-managed project; the
  before-and-after sheet is a final-engine render, not a draft
- Piece id: c0155

## Look
- Name and version: warm-roast v2, 2027-03-08. v2 lowered the warm push
  from +350 K to +250 K after v1 moved the cup's crema out of its
  reference.
- Spaces: input, display-referred BT.709 (the three assets arrived
  tagged BT.709, 8-bit, limited range); working and delivery, BT.709
  SDR; master tagged BT.709 primaries, transfer and matrix, limited.
- Direction: a warm, soft roast-house evening, with amber and brown
  held and the coffee's colour true (coffee and food direction).
- Numbers: white point +250 K; contrast +8 per cent S-curve; saturation
  +6 per cent on the product only, 0 elsewhere; shadows pushed toward
  brown at 4 per cent, highlights untouched.
- Carrier: `rimal_warm-roast_rec709_to_rec709_v2.cube` (33 points),
  strength 85 per cent, skin protection on (Resolve only); shot CDLs
  first, look second.
- Reference frames: face s3 at 50 per cent; product s2 at 25 per
  cent; dark shot s1 at 75 per cent (stored in the grade folder).
- Delivery checks: peak 92 per cent, floor 3 per cent, clipped share
  0.3 per cent; probe shows BT.709 on all three tags; phone views at
  half and full brightness: face and crema legible in both.
- Rejected alternatives:
  - Chosen: curves lift of the mid, ends held. Rejected: eq brightness
    +0.1. Why: it lifts the floor and pushes white past legal.
    Evidence: black 16 to 41, white 235 to 255 on the test frame; the
    curve kept 16 and 235. Reopen if: delivery is full range.
  - Chosen: warm push +250 K. Rejected: +350 K (v1). Why: crema hue
    left its reference. Evidence: crema 3 degrees off at v2, inside 8
    (see Per shot). Reopen if: the brand guide changes the crema.

## Per shot

- s1: hero yes; exposure +0.2 stop, balance -80 K; CDL in rec709;
  cures: banding in the sky behind the roaster, grain 1.5 per cent.
- s2: hero no, scene hero s1; gain 1.08, balance +120 K; CDL in
  rec709; product: crema hue 3 degrees off reference, inside 8.
- s3: hero no, scene hero s1; gain 0.97, saturation -4 per cent; CDL in rec709;
  cures: face window with a wide feather; waxy skin, see skin.

All three shots take the look LUT after their CDL.

## Skin
- Woman on the rooftop (s3), MST 6: skin angle 121 degrees (line near
  123), level 41 per cent (band for darker skin 25 to 50), chroma 27
  per cent. The dark coat floor held at 5 per cent so its edge stays
  against the dusk; her face was left alone by the look through the
  protection. Waxy skin on her cheeks: fine grain at 1.5 per cent, skin
  saturation -4 per cent, local contrast +4 on the face at a small
  radius; no sharpening. Phone check at half and full brightness
  passed; ashy highlight at full brightness noted and cured by lowering
  the highlight lift by 3 per cent.

## Consistency
- Sheet: `rimal_c0155_grade-sheet_v2.png`, three frames per shot at 25,
  50 and 75 per cent, original left and graded right, same crop, skin
  and neutral patches shown large; page two is the three shots in cut
  order.
- Table, scene one (s1, s2, s3 form one scene): luma before 38, 47, 41;
  after 42, 43, 42. Balance after 5,480 K, 5,560 K, 5,520 K. Saturation
  within 3 per cent. Skin angle 121 degrees in s3 only; no other face.
  Clipped 0.3, 0.1, 0.2 per cent; crushed 2, 1, 4 per cent; flicker
  deviation 0.6, 0.4, 0.9 per cent (all under 1.5).
- Gaps: s1 luma 42 against s2 43 and s3 42: inside 3 per cent. None
  outside the tolerance.

## Open issues
- s1 sky banding is cured to a level a phone does not show at
    full brightness, but a re-encode may bring it back; sent to the
    `generation-specialist` with the frame and a request for a steadier
    gradient if a retake is already needed for another reason. No retake
    asked for this alone.

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Retake if banding shows after re-encode | `film-editor` | 2027-03-11 |
| Take the graded shots into the final | `film-editor` | 2027-03-11 |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `quality-reviewer` | reads the grade for the film review | 2027-03-11 |
