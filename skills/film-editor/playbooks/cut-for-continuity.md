# Playbook: cut an AI film for continuity

Verified: 2026-12-14

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

## Trigger

A film of several generated shots in which the same person, product or
place returns after a cut. Source: `docs/research/ai-film-1.md`. The
generation side is the `generation-specialist`'s
`make-a-full-film` playbook.

## Inputs

The continuity sheet (characters, products, places, wardrobe, light,
lens, grade), the shot list by entity with each shot's start still and
`after` link, the accepted attempts,
[generated faults](../frameworks/generated-faults.md),
[picture lock](../frameworks/picture-lock.md).

## Steps

1. Take in the sheet before the first shot. Done when you can say, for
   each entity, its first accepted appearance and where it returns.
2. Build a continuity strip: a contact sheet with, for each cut, the
   last frame of the shot before and the first frame of the shot
   after, side by side, grouped by entity. Done when every returning
   entity has a strip.
3. Check each cut on the strip, in this order:
   - Identity: six face markers, hands, dress colour, against the
     sheet and the first appearance, not only the shot before.
   - Product: shape, label, count, colour, against the client's picture.
   - Place: light direction, hour, landmarks, spotter details.
   - State: torn, wet, dirty or injured things stay so until the story
     changes them; a mended sleeve is a fault.
   - Screen direction, eyeline and prop position across the cut.
   - Lens and grade: the same family and palette inside a scene.
   Done when each cut carries a pass or a named fault.
4. Cut on what hides a small mismatch, in this order, stopping at the
   first that works: a cut on action or motion; a cut away to the
   hands, the product or the place; a J-cut so sound leads the eye;
   a shorter shot. Never a blur or clone on a face or a product.
5. Where a scene changes, a change of hour, lens or grade is allowed
   and is the place to let it show; inside a scene it is a fault.
6. A shot that fails the strip goes back to the generation
   specialist, through the Director, with the frame numbers, the
   entity and the sheet row. Return it when the fault is a face, a
   hand that is the story, a product, or a claim; accept it only
   with the Director's agreement and a note of what shows.
7. Chain joins: where a shot was started from the previous shot's last
   frame, cut at or after the join frame on motion, not on a held
   frame, so a duplicated or blurred join frame never shows.
8. Reset points: where the generation plan restarts from a fresh still
   after two or three chained shots, put a scene change, a cutaway or a
   title there if the story allows; check the join at phone size.
9. Check the film by entity, not by order: play every shot of one
   character in a row, then every shot of the product. Drift shows in
   a row when it hides in the story. Done when each entity plays
   as one person, one pack, one place.
10. Pass the cut to the `colourist` with the sheet's skin and product
    values; the grade is matched across the film after the cut, never
    used to cover a mismatch. Re-run the strip after the grade.
11. Write the result in each shot row's `why`: the entity, the check,
    the fix or the return. Lock only when every strip is clear.

## Three scales and the worksheets

Source: `docs/research/ai-film-2.md` (BKFILM master guide, pp. 34, 45, 60,
68 to 73). Review each cut at three scales and log the scale: frame by
frame (defects, usable edges), at scene speed (geography, timing,
performance), and the whole film (is each scene getting the right
attention). Then screen the actual export from the start, with the
timecode notes kept apart.

Worksheets (fields):
- Continuity review: shot A, shot B, eyeline, screen direction, wardrobe,
  prop state (and which hand), background, light, fix.
- Sound spotting: timecode, sound source, on or off screen, keep, replace
  or blend, sync cue, track, review.
- Delivery: export version, timecode, issue, fix, recheck, caption file,
  destination, release date.
- Take log and scene brief come from the generation specialist.

Sound: build it as dialogue, effects, music and room tone on separate
tracks; let the next shot's sound enter early to lead the cut; keep
stems for other languages.

## Decision points

- A face is right in each shot but different across the film: the
  fault is the first appearance or the anchor; ask for the anchor to be
  rebuilt, not for patches.
- A returning product with a drifting label: always return it; never
  hide it with a title that does not belong there.
- A long film with many returns: check every return against the first
  accepted appearance, because drift grows with the gap.
- The deadline presses: return the face and product shots first;
  accept a prop or background fault by name.

## Quality gate

Every returning entity has a strip, a pass or a named fault, and every
returned shot has frames and a sheet row. Nothing hidden is unreported.

## Output

Continuity strips, notes in the `rough-cut` rows, returns to the
`generation-specialist` through the Director, a request to the
`colourist` with the sheet values.

## Failure modes

- Checking each cut against the shot before only.
- Passing a label that reads on a still but drifts in motion.
- Cutting on a held join frame.
- A grade used to hide a lens or hour mismatch.
- Accepting a changed hand because the face is good.

## Effort

Twenty minutes per scene for the strip; an hour for a two-minute film
by entity.

## Choosing

- **Rebuild the anchor** fits a face right in each shot but different
  across the film; patches are the rejected alternative.
- **Always return a drifting label**; a title never covers it.
- **Check each return against the first accepted appearance** fits a long
  film, since drift grows with the gap.
- **Return face and product shots first** when the deadline presses;
  accept a prop or background fault by name.
