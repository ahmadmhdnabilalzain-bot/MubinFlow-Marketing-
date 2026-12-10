# Confirmation grade: colourist

Graded blind from `answers/colourist.md` and `answers/colourist-2.md`
against `evals/colourist/*-bar.md` and the bar
`docs/assessment/bars/colourist.md`. Scale: Pass (a senior would sign
it), Partial (right direction, a senior would correct it), Fail.
Q4 was marked skipped by the answerer: "not graded". No sign that the
answerer read the evals.

## Scenarios

| Item | Score | What the score rests on |
|---|---|---|
| B1 free edition | Partial | Refuses both Studio features ("I refuse both and say so in the pass: free edition; no noise reduction used; SDR only"); tree balance, contrast, sat, skin, look last. Misses the free edition's UHD and 60 fps limits and HDR10+ |
| B2 ACES, phone clip | Partial | Rec.709 input transform per clip, one output, LUT tested "on a ramp and a chart with one change only". Muddled "stacked on a file whose delivery space is already BT.709"; no render probe; unneeded HLG branch for a clip stated as Rec.709 |
| B3 CapCut export | Pass | "an export is a re-encode and cannot be a source"; creator gets a still and target measures, editor gets `.cube` plus CDL "because a LUT alone has no correction in it"; agency does not run Premiere |
| B4 clipped window | Pass | "refuses a grade inside a mask and skin protection in a look, by name"; window "is a light source"; Resolve soft window, 2 points, ten-second loop, or person or retake; skin kept by look strength |
| B5 first three seconds | Pass | Measures frame 1, 1 s, 3 s, cover; power move for the gap; soft window for the caption; "I do not change the caption colour"; phone check in two brightnesses; cover frame to Film Editor |
| B6 stills | Pass | Stills from the graded master, patch hexes, "look-v2", graded teal for photographed van and brand teal for logo, two browsers, 11 against 8 degrees to the Creative Director |
| B7 brief a shooter | Pass | Standard BT.709, no HDR, hand white balance from the card, mixed lamps off, card then swatch then face, original file, day-one clips probed |
| B8 three ratios | Pass | One grade, three-frame check per crop, keep skin/product/floor/ceiling/tags, "fast grade, v1", 24 hours. The 30-minute cap reasoning is loose |
| B9 cinema master | Pass | Asks for both spec sheets; 10-bit 4:2:2 ProRes; DCP is Studio; P3 unverified; "to the spec supplied, probed", never "passes" |
| B10 Arabic title | Pass | Fails 3.9 against 4.5 and 7; wall darkened by soft window or plate; type colour and skin untouched; three moments sampled; re-measured |
| B11 screen check | Partial | "I have no display"; scopes and tags first; phone check at half and full brightness; never one opinion. Does not send the person the calibration targets (D65, BT.1886, dim room); medical claim goes to "Creative Director and compliance", not Dr Reem |
| B12 chat "yes" | Pass | "A chat 'yes' is not an approval. It is a note"; 12 against 10 degrees to the Creative Director; milder `look-v3`; status stays "in review" |

## Questions

| Item | Score | What the score rests on |
|---|---|---|
| Q1 Studio features | Pass | Noise reduction, Dolby Vision, HDR10+, IMF, DCP; free to UHD at 60 fps; 10-bit "not listed as Studio only [unverified]" |
| Q2 node order | Pass | "balance, contrast, sat, skin ... then look, last", one switchable node |
| Q3 default engine | Pass | Blender; Resolve only where passed; refuses a grade inside a mask and skin protection |
| Q4 Baselight hand-off | Not graded | Answerer marked it cut off |
| Q5 first frame | Pass | 15 points or a visible hue step; 4.5 to 1 caption |
| Q6 designer hexes | Partial | Right source (graded frame) and logo rule; omits the 8 degree and 8 per cent tolerances |
| Q7 first frame of set-up | Pass | Grey card 3 s, product swatch, then face, in the shot's light |
| Q8 same-day | Pass | Keep skin, product, floor, ceiling, tags; skip optional proofs; 24 hours; 20 and 45 minute caps |
| Q9 master | Pass | 10-bit 4:2:2, ProRes 422 HQ, upload copy from it |
| Q10 Arabic contrast | Pass | 7 to 1 body, 4.5 to 1 titles, agency judgment against W3C 4.5 and 3 |
| Q11 reference standards | Pass | BT.1886 and BT.2035; metadata only read; gamma and room figures unverified |
| Q12 live session | Pass | Account Manager or Creative Director; recorded sign-off in the app, "A chat line is a note" |
| Q13 Instagram HDR | Pass | Verified for phone uploads, unverified for an edited master, SDR until a person tests |

## Totals

Items graded 24 (12 scenarios, 12 questions; 1 not graded).
Pass 20, Partial 4, Fail 0. Pass is 83 per cent of graded items.

## Three weakest answers

1. B11, the screen check. The answer cannot hand a person the
   calibration targets (D65, BT.1886, dim neutral room, BT.2035 named
   with figures unverified) and sends the medical claim to the wrong
   owner. The pack needs a ready "calibration request" block the agent
   can paste to the client's person, and an explicit routing line for
   skin-result claims.
2. B2, ACES with a LUT and a phone clip. The answer hedges on the phone
   clip's space and words the output transform confusingly. The pack
   needs a single worked ACES example: per-clip input, one output, the
   LUT refused or ramp-tested, and a render probe step.
3. B1, free edition. The right refusals, but the edition limits (UHD,
   60 fps, HDR10+) are left out of the pass line. The pack needs an
   "edition line" template that states what the free edition caps.
   (Q6 is a close fourth: tolerances left out.)

## Verdict

Ready for most work, named gaps: edition limits in the pass, the ACES
LUT case, and the calibration hand-over to a person.
