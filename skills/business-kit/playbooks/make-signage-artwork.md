# Playbook: make the signage artwork

Verified: 2026-12-14 (FHWA legibility page re-read today).

## Trigger

The kit list has office signage or vehicle graphics. The output is
artwork at scale for a sign maker, never the sign itself.

## Inputs

Signed data sheet, identity files, the sign maker's or vehicle maker's
template, photographs of the site or vehicle, the client's landlord or
authority notes.

## Steps

1. Get the maker's template and spec first: scale, material, cut lines,
   spot colours, file format. Done when each is written down. The
   vehicle maker's template governs the cut lines.
2. Office: reception wall, door plates, wayfinding. Work from a dimensioned
   photograph; note the viewing distance. Take 25 mm of letter
   height per 3 m of reading distance, unless the maker's table says
   otherwise (see [sign arithmetic](../frameworks/sign-arithmetic.md)).
   Done when each sign has a size and a reading distance.
3. Vehicle: sides, rear, bonnet; work on the maker's template. Done when
   every panel is placed and the text sits clear of door handles and
   seams.
4. Arabic and English on a vehicle, where both were chosen: decide which side
   the reader sees first and the direction of travel; both languages must read
   correctly from outside. Phone numbers keep Western digits in both
   languages unless the client says otherwise. Done when a mock-up of
   each side is checked by script and by the automated read (the render
   at distance size read by model readers, [panel](make-the-business-card.md);
   text compared character by character).
5. Wording and trade name on a shop or street sign may need an
   authority's approval before fitting; the rule differs by emirate.
   Mark it `to confirm` and ask the client to check with their landlord
   and authority; never state a rule. Done when the client confirms or
   the item is `not shown`.
6. Artwork file: vector, text outlined after the final shaped Arabic is
   approved, CMYK or named spot colours, scale and material in the cover
   note. Done when the file opens with no missing fonts.
7. Resolution: 1:10 scale at 1,000 dpi equivalent, or the maker's scale
   [judgment]. Done when the effective resolution is listed.
8. Proof: a to-scale mock-up on the photograph, a colour proof from the
   maker where the item is colour-critical. Done when the client has
   approved the mock-up.
9. National emblem, flag, rulers' images and religious text on a sign:
   `compliance` first. Done when its answer is on file.

## Decision points

- Client's landlord limits sign size: record their limit as a constraint
  from the client; do not guess it.
- Foil or vinyl on thin Arabic strokes: thicken, or refuse under 8 pt.
- Illuminated signs: the electrical drawing is the maker's, not ours.

## Quality gate

Maker's template used; text outlined only after the Arabic is final;
approval item marked; mock-up approved; cover note carries scale,
material and colour values.

## Output

Vector artwork files and the cover note in `design-deliverable`.

## Failure modes

- Artwork drawn at the wrong scale; the maker rejects it.
- A sign fitted before the authority approved the wording; the client
  carries the risk, so mark this clearly in the note.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Effort

One to three days depending on panels and sites.

## Choosing

- Maker's template first: every sign and vehicle. Misfit: none; with
  no template the job waits.
- Cut vinyl letters: a name and a number, flat colour, a smooth
  surface. Misfit: a photo or a gradient, which is a print on film.
- Printed film or board: a logo with gradients or fine detail.
  Misfit: thin Arabic strokes under the maker's minimum, which need
  thickening or a cut layer.
- Lit box or channel letters: night trade, a landlord that asks.
  Misfit: a tight budget; the electrical drawing is the maker's and
  adds a permit step.
- Door plate or small plate: engraved or printed on one panel.
  Misfit: a large facade, which needs the large-format sums (see
  sign arithmetic).

## Sourced figures and traps

- A road-sign figure, not used for our sizes (25 mm per 3 m is): about 30 ft
  of reading distance per inch of letter height, up to 40 ft for good vision
  [S78]. That is 1 mm of height per 0.36 m at 30 ft per inch; the sign maker's
  table wins [S78] [unverified].
- Trap: the rule is for road signs read at speed; a shop fascia read
  by a walker can be smaller, but never below the maker's table.
