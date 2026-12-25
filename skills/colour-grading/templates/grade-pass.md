# Template: grade-pass

One per film, made after the `rough-cut` is signed and beside the
sound pass and any composite pass. It has no signer: the quality
reviewer reads it, and your edit pass uses it; the `video-deliverable` needs
it. It stays inside the agency. Fill every field. Where something does
not apply write "Not applicable:" and why; where it is not yet known
write "Not known:" and how it will be found. Playbook:
[grade a film](../playbooks/grade-a-film.md). Examples follow this
block heading for heading.

```
# Grade pass (`grade-pass`)

- Client: client name
- Version: v<n>, YYYY-MM-DD
- Author: `film-editor`
- Status: draft | in review | changes requested | signed off | superseded
- Built from: `rough-cut` v<n> (signed off, required);
  `generation-plan` v<n> where the film is generated; `production-plan`
  v<n>; `brand-guidelines` v<n>
- Engine: the finishing engine and version; "draft" if it is the draft
  engine, which is for checking only
- Piece id: the id of the piece's record in the product.

## Look
- Name and version: look-name v<n>, with the date and the reason for
  the version.
- Spaces: input space of the footage; working space; delivery space;
  tags the master carries.
- Direction: one line, in the brand's terms and the sector's.
- Numbers: white point offset in kelvin; contrast as a percentage of
  the range; saturation overall and in the hues that matter; tone
  push for shadows and highlights.
- Carrier: the CDL or LUT that carries it, by reference and version;
  strength as a number; skin protection on or off.
- Reference frames: face, product or space, dark shot, by reference.
- Delivery checks: peak, floor, clipped share, probe of tags, phone
  views at two brightnesses.
- Rejected alternatives: at most five, each as chosen, rejected, why,
  evidence, reopen if (`../library/m8/alternatives-rejected.md`).

## Per shot
One list item per shot of the rough cut, in cut order: Shot (the
rough-cut shot id); Scene hero (yes, or the hero's shot id);
Correction (a line of numbers for exposure, balance and saturation,
or "no change"); Carrier (a CDL file reference or the look's LUT, with
the space, "CDL in <space>"); Cures (the generated fault cured, or
"none"). A product shot says "product" and gives the measured shift. A
shot refused to its maker says "refused" and to whom. For a batch of
clips the list is one row per clip id: class, input space, readings
before and after (median, floor, ceiling, clipped share, flicker,
skin angle), status (graded, refused, needs source), look version and
its space, and the reason and owner of each refusal; add the sample
list: ids checked and the two phone brightnesses.

## Skin
One list item per person on screen: Person (shot ids), shade on the
Monk scale, readings (hue angle, level, chroma), the moves, and the
phone check. "Not applicable:" and why when nobody is on screen.

## Consistency
- Sheet: the before-and-after sheet by reference and version, with
  the page of shots in cut order.
- Table: per scene, the strict measures (luma, balance, saturation,
  skin angle) before and after, and the clipped, crushed and flicker
  figures.
- Gaps: each figure outside the tolerance, with the reason.

## Open issues
One list item per fault the grade cannot cure: the shot, the measure and the
person it went to; or "Not applicable:" and why.

## Open items
| Item | Owner | Due |
|------|-------|-----|
Questions, dependencies and risks; owner an agent id or a named person's
role; due YYYY-MM-DD. What was not seen or measured: "not checked".
Taking the graded shots into the final is your own next pass: an item.

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
`quality-reviewer` (reads the grade for the review of the film).
```
A Hand-off row holds no condition; By is a date or left blank.
