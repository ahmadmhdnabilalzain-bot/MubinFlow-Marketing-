# Playbook: variants, repurposing and same-day grades

Read when one film goes out as 16:9, 9:16 and 1:1, or when an event
or launch must be graded within hours. The rule: one grade, many
exports. The Film Editor reframes and exports; you check that the
grade survives each frame.

## Trigger

A film with more than one ratio; an event clip; a launch day.

## Inputs

Graded master, the list of ratios, the editor's reframes, a stored
`look` with its reference frames.

## Steps (variants)

1. Grade once on the master ratio. Done when the pass is complete.
2. For each ratio the editor sends, sample the same shots at the new
   crop: the face and product patches still sit in band (a 9:16 crop
   may drop the window or the bright sky and change the median).
   Done when each ratio has a three-frame check.
3. Check the safe areas: caption, brand bar and platform icons
   cover no key colour (platform-specs). Ask the editor to move
   them; do not grade around them.
4. If a crop changes the balance (a tight face now fills the frame
   with skin), re-read skin and only trim the shot, noting the trim
   in `perShot`; never a second look.
5. Export checks: tags and peak on each (deliver-for-platforms).

## Steps (same day, a stored look)

1. Load the stored `look` and its CDL; confirm the space and version.
   Done when the first still matches the stored reference frame.
2. Correct each shot to its hero by measure (match-shots), two
   readings at most per shot; skip the optional proofs and keep
   the required ones: skin, product, floor, ceiling, tags.
3. Cap the pass at: 20 minutes for 3 shots, 45 for 10 shots
   [judgment]. Anything slower goes to a list "to fix in the next
   version".
4. Send the master, a still sheet at the same crop, and a note of what
   was skipped. Mark the pass "fast grade, v1".
5. Within 24 hours finish the skipped checks and issue v2 if numbers
   changed.

## Decision points

- Event light changes mid-clip: grade by scene, not the clip; hero per
  scene.
- A client wants it in 30 minutes: do correct and match, apply the
  stored look at strength 0.8 [judgment], and refuse to hand on
  generated or product shots you have not measured.
- Phone clips from many people: match to one hero; send back a clip
  that fails by more than 300 K [judgment].

## Several masters under a deadline

A film for a cinema, a wall and a vertical social cut, due in 14 hours.

- Hours 0 to 1: probe every source, name each input space, ask for
  the missing spec sheets. Done when the spaces are written.
- Hours 1 to 4: convert once into the working space, correct every
  shot, match to the hero. Done when the strict table holds.
- Hours 4 to 6: sky windows, banding cure, skin and cloth checks.
  Done when clipped share is under 1 per cent.
- Hours 6 to 8: one look, one version, three reference frames.
- Hours 8 to 11: render the cinema master and the SDR master from
  the same grade, each with its own transform.
- Hours 11 to 13: crop checks for each cut, titles, flicker; three
  frames per ratio.
- Hours 13 to 14: probe every master last; write the delivery table
  and the skipped list.

Rules: the render and the probe come last; nothing is rendered
before the grade is locked; a cinema master is never made by retagging.

## A batch of clips: the system

Read when dozens of short clips arrive for one night.

1. Probe all of them (tags, transfer, range, size). Done when each has
   a class: generated (display-referred BT.709), phone (some HLG, to
   be converted once), creator export (ask for the original; mark
   "needs source" where none comes).
2. Measure all: median, floor, ceiling, clipped share, flicker (frame
   deviation above 1.5 per cent), skin angle and band. Cost is low.
3. Set the look once as a CDL plus at most one LUT in a named space;
   apply it per clip with a correction per clip. One auto-balance
   preset over all is refused: it pumps flickering clips and erases
   true differences.
4. Series target: median near 42, limit 8 points across scenes. A
   spread of 22 to 61 is explained clip by clip as a decision (a dark
   scene) or a fix.
5. Ceiling at 99 goes to 94 or below. Flicker above 1.5 per cent gets
   one fixed correction; if it persists the clip returns to the
   Generation Specialist with shot, measure and cure.
6. Sample check: at least 10 clips or 15 per cent, whichever is
   more, with every class and every person; view at two phone
   brightnesses. On an uncalibrated screen the measures lead.
7. One 16:9 cut from vertical clips is a crop with a quality loss;
   tell the Film Editor and check each crop.
8. Mark the pass "fast grade, v1" and list what was skipped; finish
   within 24 hours.

Licence routing: the free edition of Resolve lacks Studio features
(for example some noise reduction); name them, do not promise them.
A licence is spent money, so it is the owner's decision: ask once with
the budget in view, and carry on without it.

### Batch report schema

One row per clip: id, class, input space, readings before (median,
floor, ceiling, clipped, flicker, skin angle), readings after, status
(graded, refused, needs source), look version and space, and the note
for any refusal with its owner.

## Quality gate

One grade file for all ratios; three-frame check per ratio; skipped
checks listed with a date.

## Output

A "variants" block in the pass; for a fast grade, the skipped-checks
list.

## Failure modes

- A second grade per platform that drifts from the first.
- Same-day pass with no record of what was skipped.
- A caption plate hiding a brand colour.

## Effort

10 minutes per ratio; same-day as capped above.

## Worked example (fixture)

Sahaab Skin Clinic launch film, 16:9 master and a 9:16 crop. In the
9:16 crop a doctor's face fills the frame: skin luma 61 against a
band of 55 to 70 (shade 3), so it stays; the bright window is
cropped out and the median drops 4 points; no second look. The
caption sits above the platform bar and covers no brand colour.
