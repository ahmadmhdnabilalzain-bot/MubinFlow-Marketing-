# Faults of generated footage and what an edit does with each

Verified: 2026-12-14

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

Read to name a fault you see in a generated shot and to decide whether
the edit can hide it, must expose it as a choice, or must ask for the shot
again. The faults are those seen in generated film at the level of the
current rankings [S21]; no model is free of them, and none of the
rankings tests Arabic, a kept product or lettering [S21]. Judge every
shot at full size, frame by frame, at the joins, never from a thumbnail.

## The catalogue

Each item: how it looks, when it shows, the edit's answer.

- **Drift of identity.** A face, a cup, a ring changes shape within 2 to
  4 seconds. Shows in a long shot. Edit: cut before the drift starts; keep
  the shot under the length where the first change appears; never cut
  between two shots whose subject differs.
- **Hands and fingers.** Extra, fused or sliding fingers. Shows when
  the hand holds the frame. Edit: show the hand whenever the shot needs it
  and check its count, joints and contact; only after failed takes keep it
  to 12 frames or cut to a close on the object; ask for the shot again if
  the hand is the story.
- **Words and numbers on screen.** Garbled lettering, wrong Arabic
  shapes. Shows always. Edit: never keep generated lettering; cover with a
  real title or crop it out. The plan never asks a model for words
  on screen.
- **Physics.** Liquids that pour upward, cloth that clips, steam that
  loops. Shows in slow shots. Edit: shorten, speed up 110 to 120 per
  cent, cut on the action before the fault.
- **Flicker and shimmer.** Fine patterns (a thobe's weave, a mosaic, a
  keyboard) crawl. Shows on a phone more than on a monitor. Edit: ask the
  `colourist` for a temporal denoise; hide behind a graphic or a
  scale change; do not hold.
- **Foot slide and floaty movement.** The body glides. Shows in a walk.
  Edit: cut to a close or to the face; hide with a match cut.
- **Eyes and gaze.** Eyes drift off the person, blinks look wrong.
  Shows in close-ups. Edit: cut before the first blink; avoid a hold on
  an eye; a glance away reads as natural.
- **Lip movement.** The mouth does not match the voice. Shows when the
  person speaks to the camera. Edit: cut to a cutaway while the voice
  runs, or ask for the shot again with the speech made in it by Muse Video
  2 or Happy Wan with the recorded voice; else the voice is off screen. No
  lip-sync tool moves a mouth on a finished clip.
- **Crowds and background faces.** Faces melt behind the subject.
  Shows in a wide. Edit: reframe tighter (a crop of up to 125 per cent
  within the pixels), or cut to a close.
- **Looping and repetition.** The clip repeats its own movement. Shows
  past 4 to 6 seconds. Edit: use one pass of the loop only.
- **Banding and blocks.** Gradients step; dark areas block. Shows in sky
  and skin. Edit: ask the `colourist`; never crush the blacks to hide.
- **Start and end artefacts.** The first 4 to 8 frames settle; the last
  12 to 24 frames drift or dissolve. Edit: cut in after the settle and
  out before the drift. [judgment]
- **Wrong cultural detail.** Dress, gestures, rooms and food that are not
  right for the Emirates. Edit: nothing; return the shot to the
  `generation-specialist` through the Creative Director.

## What an edit exposes

These make a fault visible: slow motion, holds, dissolves, long takes,
close-ups of hands and eyes, a wide on a crowd, a freeze, a reverse,
and a loop. Avoid them on the shot that has the fault.

## What an edit hides

A cut before the fault; a match cut across it; a whip; a graphic or
title in front of it (if the title is also meant to be there); a
J-cut that moves the eye to sound; a scale change; a speed-up. Say in the
`rough-cut` what each choice hides.

## Nested rates

Read when a clean rate is given in layers (per clip, per shot-length
band, per venue) and someone wants a hold-length limit from it. [judgment]

1. Write each rate with its denominator: "clean in 9 of 10 clips" is per
   clip; "a fault in 2 of 8 shots over 4 seconds" is per band; a phone
   rate and a screen rate are per venue. A rate with no denominator is
   not used.
2. Build the small table: rows are bands, columns are venues, each cell
   a count of clean over a count made.
3. Multiply down the branches. Rates in layers are conditional, not
   additive: clean in the band times clean in the venue given the band.
   Never add them, and never average a venue split into one number.
3b. When the bands are lengths they are nested, not additive.
   A clip clean at a longer length is clean at every shorter one, so
   the bands are not layers and are never added. Build the cumulative
   table from the longest band down, split by venue. The limit is the
   longest band whose cumulative clean share meets the aim, per model
   version. Done when each venue has its own limit and its model version.
4. Show the venue split as a second table, not a blended number.
5. Only then set a hold-length limit, as a trigger for a check (frame
   by frame at the joins), not a ban; see
   [claims and samples](../playbooks/review-claims-and-samples.md) Part B.
6. The test plan reads the video note (a Gemini Flash note plus
   measured figures, 4or, 4ox); no frames go to Claude and no human
   viewers are asked.

Worked case (invented): clips of 2 to 4 seconds are clean in 18 of 20
on phone and 19 of 20 on a screen; clips over 4 seconds are clean in 9
of 15 on phone and 12 of 15 on a screen. Two tables, one per venue and
band. For a 6-second phone shot: 9 of 15 is 0.6 per clip, not the mean
of the two venues. Trigger: any phone shot over 4 seconds gets the
frame check; the screen rate is reported beside it, not merged.

Worked case for step 3b (invented, model version v2, aim 90 per cent
clean, 40 clips a venue). Clean through the length, longest band first:

| Hold | Phone | Screen |
|---|---|---|
| through 8 s | 24 of 40, 60% | 31 of 40, 77.5% |
| through 6 s | 32 of 40, 80% | 36 of 40, 90% |
| through 4 s | 37 of 40, 92.5% | 39 of 40, 97.5% |

Phone limit: 4 s (the longest band at or above 90 per cent). Screen
limit: 6 s. Adding the phone counts, 37 + 32 + 24 = 93 of 120, gives
77.5 per cent, which describes no length at all. State the limits as
triggers for the frame check, for model v2 only; a new model version
starts a new table.

## Texture across a merge

A generated clip carries baked noise and sharpening. When it joins real
footage: denoise the generated clip lightly, then lay one grain over
the whole merge, the real and the generated together. Do not add grain
to both clips: two grains stack, show at the join and read as a
filter. Done when the join shows no change of texture at full size.
The grain is the `colourist`'s pass; ask for it in the `grade-pass`
request, naming one grain over the merge.

## Evidence for a disputed fault

When a client or reviewer disputes a fault (a flicker, a melt, a drift),
prove it with automated evidence only, in this order:

1. The join or frame numbers, at the film's own rate.
2. Stills at the frame before, on and after.
3. The measured number from the suite's probe (`edit_look`), with the
   file named.
4. The video note for those frames, with the frame ids.
5. The note's date.

"Viewer" in the final film audit means this automated viewer. No human
reader is asked; state the residual risk in a line.

## Real or synthetic

A viewer model reading a cut cannot judge whether footage is real or
synthetic; see gemini synthid.md. Take the origin from the asset record.

Real lettering or design over a generated shot: for every real element
in frame (lettering, a logo, a product design, a person's artwork) write
a rights row: owner, use, territory, dates, media. Do it even when the
question is about a claim, a cost or a cover. Worked case (invented): a
real shop sign for Dukkan Al Nakheel set over a generated street. The
sign is real lettering, not generated: rights row for real lettering
(owner: the shop; use: this film; territory: UAE; dates: the campaign;
media: social, paid). With no row, replace the sign with a title the
agency owns. The film is not "fully generated" either (see [claims and
samples](../playbooks/review-claims-and-samples.md)).

## Return it or cut it

Return the shot (ask for it again) when: the fault is in the first 36
frames and in every attempt; the product is wrong; the fault touches a
claim (a result, a person's identity); or the shot cannot reach its
planned length at all. Otherwise cut. A return costs the plan's
attempt (1 or 2 per asset) and the money reserved for the piece.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Traps

- Judging from a thumbnail and finding the fault in the grid still.
- Hiding a fault with speed and then freezing the shot as the cover.
- Treating a rate of clean shots from one model as a rule for another.
- Fixing an Arabic-lettering fault in the edit when it was drawn wrong;
  it is returned, not covered.

## Choosing

- **Cut around it** fits a fault in the first or last frames; the shot
  is used by its fault-free window.
- **Hide it** (speed, a graphic, a close, a dust carry) fits a small
  fault the viewer will not look for; it does not fit a face or a hand.
- **Expose it as a choice** fits a stylised film where the fault reads
  as the look; it needs the director's sign-off.
- **Return it** fits a fault in the middle of the only usable window,
  a morph of a product, or wrong lettering.
- **Replace the shot at equal length** fits a late fault; see
  [picture lock](picture-lock.md).
