# Playbook: keep the product true

## Trigger

Colour is part of what is sold or claimed: food, drink, cosmetics,
fabric, paint, vehicles, property finishes, and any treatment result.

## Inputs

The real product reference (a photograph or a measured swatch under a
named light), `creative-brief`, `brand-guidelines`, claims the
client wants made.

## Steps

1. Get the reference. Without it, write "no reference" and apply only
   neutral corrections. Done when the reference is stored with its
   light, and it holds a neutral (a grey card, a white plate) or a
   second independent reference agrees. A phone photo taken under
   warm kitchen light is not a reference: its colour is the lamp's.
   Ask `account-manager` for a swatch or a neutral-balanced photo;
   until then grade the product neutral and say so.
2. Measure the product area in the reference and in the graded shot:
   hue angle and saturation. Done when both sit in the table.
3. Allowed shift: hue within 8 degrees, saturation within 8 per cent,
   luma within 5 per cent [judgment]. Done when inside, or the shot
   is flagged.
4. Protect the product with a qualifier or window before the look is
   applied; the look then cannot move it.
5. If the look cannot coexist with the true colour, drop the look for
   that shot and write why.
6. Apply the claim rule (next section) where the colour implies a
   result: a skin clinic shot that looks "clearer" after the grade, a
   before-and-after pair graded differently, a food that looks fresher
   than it is. Done when the effect is neutralised and the open claim
   is noted in the pass.

## Decision points

- "Make it look richer": richer is permitted in the mood, not in the
  product's hue.
- Generated product: it must match the real product reference; if not,
  refuse the shot to the generation specialist; no grade makes it right.
- Before-and-after pairs: identical grade, identical light; any
  difference is declared in the pass.
- A client or lead asks for "clearer" or "brighter" skin or an "after"
  frame graded warmer: decline in one line, "one grade for the pair;
  skin is corrected, never improved", offer the neutral look, and note
  the request as an open claim in the pass (claim rule below). Nobody
  is waited for.

## The claim rule

The agency has no person to wait for; the safe default is the grade
that cannot create the claim.

1. Read [media standards](../../compliance/media-content-standards.md).
   Its issuing authority and the client decide what an advertisement
   may show; the grade does not. Say which parts you read and which you
   did not.
2. If a grade could change what a claim shows (skin, freshness, a
   before and after), neutralise the effect: one grade for the pair,
   the product at its swatch, no lift that smooths or brightens.
3. Note the open claim in the pass for the account manager to clear
   with the client. Never settle it in the grade, and make no claim of
   compliance.
4. Scripted check of a lift: diff the shadow regions of the reviewed
   master against the final to show whether the lift changed what a
   reviewer saw. Crop both to the shadow box and compare `signalstats`
   (YMIN, YLOW, YAVG), then read the difference:
   `ffmpeg -i reviewed.mov -i final.mov -filter_complex
   "[0:v][1:v]blend=all_mode=difference,signalstats" -f null -`.
   A difference near 0 means nothing shown changed. Log tool, version
   and date in the pass (tools.md). Run on ffmpeg 6.1.1, 2026-12-13.

Worked case, invented: a client asks for a warmer "after" frame of a
skin treatment. One grade for the pair: both frames keep the same
white point, skin hue within 10 degrees of the line and no smoothing
lift. The pass notes "warmer after frame requested: open claim, for
the account manager to clear with the client". The request is not
refused to the person, only kept out of the grade.

## Gold and metal

1. Metal is judged in three bands: highlight, mid and shadow of the
   same surface. Gold goes lemon in its highlights and brown in its
   shadows when a look pushes; read hue and saturation on the mid
   band (luma 40 to 60), then check the other two stay within 10
   degrees of it.
2. A brand sheet is a claim, not a measure of the object. Ask for a
   real swatch under a named neutral light. Until it comes, grade the
   cap to the sheet's hue and saturation within 8 degrees and 8 points
   and say so.
3. Worked arithmetic (invented lid): the sheet gives hue 38,
   saturation 55. A graded bronze lid reads hue 44, saturation 72.
   Method: hue gap = reading minus sheet; saturation limit = sheet
   plus 8; scale = limit over reading. Hue is 6 off, inside 8.
   Saturation is 17 over, 9 past the limit of 63: bring it to 63 or
   below, a scale of 63 over 72 (0.875, a 12.5 per cent reduction) in
   a window set before the look. Olive glass hue 92 reads 98: 6 off,
   kept.
4. "Make the gold pop" (or glow) is not met by saturation. Build it from
   contrast around the cap, a clean specular within hue, a darker
   surround and highlight shape. Keep red halation off the cap.
5. A candle or flare that clips at 2.4 per cent is brought under 1 per
   cent by a soft shoulder on that light only.
6. Thin gold edges lose chroma in 4:2:0: check the edge on the
   re-encoded file, not the master.

## Print and LED hand-off

- Print: send the designer a still in a named space (sRGB for web,
  the print profile their side) with patch readings for cap and glass
  (hue, saturation, luma, the three bands). The converter to print
  inks, any metallic ink and a printed proof are theirs. Say "match by
  proof, not by monitor"; no claim of a Pantone or print match. The
  brand hex is for the logo only.
- LED street screen: ask the media owner's spec (gamut, peak nits,
  pixel pitch, content format, brightness at night). The system does
  not test on site. Hand over the SDR BT.709 master and the patch
  readings; say that a screen may show gold more saturated or paler
  than the master.

## Quality gate

Each product shot has a reference reading and a graded reading; shifts
inside the table; any claim-carrying shot is graded neutrally.

## Output

A note in `look` and rows in `perShot` marking product shots and the
measured shift.

## Failure modes

- A beautiful grade of a wrong product.
- Matching skin and losing the product (the look pushes toward warm).
- Using the look to improve a result.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Effort

10 minutes per product shot.

## Choosing

- A product with a reference swatch (a bottle, a cap, a garment): grade
  to the swatch within the allowed shift; the look is stepped around
  it. Not the look first: the product wins.
- A generated product that differs from the real one: refuse the shot
  to the generation specialist. Not a grade: no move makes a shape
  right.
- A before-and-after pair: identical grade, identical light, written
  in the pass. Not two looks: that is a claim.
- A request that implies an outcome (brighter skin, whiter teeth): the
  claim rule, one-line decline. Not a quiet move and not a debate.
- A metal or gold product: use the gold and metal section; test at two
  brightnesses. Not a global saturation raise.
- Print or LED hand-off: send readings and a proof, not a promise of
  match. Not a claim that the print will look the same.

Traps: a look that shifts the product's hue while the face is right;
a swatch photographed under a different light than the shot; a
"clearer skin" frame that was never labelled.

Reopen if: the product's finish or packaging changes, or the swatch is
re-measured.
