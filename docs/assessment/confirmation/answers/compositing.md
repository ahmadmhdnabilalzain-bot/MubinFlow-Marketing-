# Answers: compositing

Answered as the agent, from `agents/film-editor/agent.md` and the
files it routes to under `skills/compositing/`. Tags: [judgment] marks
a rule of thumb or my own call; "not in my pack" marks a gap.

## Scenarios

### Scenario 15: brief the roto

To the Creative Director: no, I cannot do the roto. A hand with loose
steam is a hard cut-out in motion; the bench refuses cut-out, so this
is a person's task. I write the brief, mark S2 frames 48 to 90 `held
for a person` with hours, and test what comes back. The bag already
passes its numbers; nothing else on S2 changes.

Rung check first: a crop or hold cannot take a hand out of a 9:16
frame, and another take is the Film Editor's call. If the Director
prefers a new generated take, that costs an attempt, not desk hours.

Brief (one task, one shot range):
- Shot S2, frames 48 to 90 (30 fps, delivery rate), 1080 x 1920,
  generated cafe counter. Rec. 709 named; limited range as the plate.
- Task: hold-out roto of the barista's hand over the placed 250 g bag,
  rung 3 (person). Split: hand and fingers; steam as a separate soft
  hold-out that keeps the plate's own steam in front of the bag. Steam
  is not keyed; if it will not hold, say so and we change the shot.
- Inputs: plate, placed-bag pass row, supplied photographs by id,
  neighbour shot for light.
- Output: straight alpha, 16-bit PNG sequence,
  `Rimal_S2_roto_v01.####`, with the project file; matte and hold-out
  as their own passes.
- Do not: move the cut, grade, or change the bag's shape, label,
  colour or size; strip metadata.
- Accept: halo under 6 levels on black and on the plate; core holes
  under 0.2 per cent; area change under 2 per cent; no rising edge
  toggling; no shimmer at phone size. Hardest frames first: 48, 69, 90.
- Hours: 2 to 3 [judgment, from 2 to 4 per 5 s clean subject; 43
  frames]. Deadline in Gulf time from the Director.

Booking and paying the person is the Director's and the client's call.
When it returns I run the receive check before looking. The fibres at
the bag fold stay a separate held row.

Read: skills/compositing/SKILL.md, playbooks/brief-the-desk.md,
frameworks/who-does-the-work.md, frameworks/matte-quality.md,
playbooks/cut-out-a-subject.md, playbooks/when-not-to-composite.md.

### Scenario 16: the moving removal

Not "all of it". Three items, three decisions.

- Yellow caution sign: stays. A safety sign tells the truth about the
  shot; I never remove it.
- Ladder rig: goes. It is a rig, not a truthful mark. Its shadow and
  any window reflection go with it.
- Competitor's van sticker: goes only if the right to use the footage
  is clear. I flag it to the Creative Director; the production plan's
  Rights section decides. If rights are unclear, we crop, cut or
  decline.

Rung (ladder of cheapest first): 1 crop or reframe: not enough on a
pan, and delivery size and safe zones limit it. 2 another take or a
shorter shot: ask the Film Editor. 3 patch from other frames, placed
by a planar track on the villa wall: this is the rung I choose, by a
person. 5 a video inpainting model: not connected, and no
`effects` asset is in the plan [not known: check the signed generation
plan]; without a row it is an open issue, not a request. If the ladder
covers over 10 per cent of the frame, change the shot. [judgment]

Brief, one task per object:
- S6, 6 s villa exterior; frame rate and size not known: read from the
  rough cut. Track the wall first (pan), steady only if needed.
- Task: remove ladder rig, its shadow and reflections; patch carries
  the plate's grain, softness and light.
- Do not touch the sign, door, dress or any person; where the ladder
  crosses a hand or face, hold for a person.
- Accept: patch invisible at 100 per cent in a frame step; frame
  difference within 1 point of its neighbour; no repeated tile; no
  lighter shadow; grain within 20 per cent of the plate.
- Hours [judgment]: ladder 3 to 6; sticker 1 to 2 (planar track 20 to
  30 minutes, more with occlusion). Total 4 to 8, for the Director to
  price. Return: sequence, project file, clean plate.

Three-line note to the Director on the sign: asked, rule (truthful
mark stays), offered instead: it stays; we reframe if the look needs.

Read: skills/compositing/SKILL.md, playbooks/clean-up-and-remove.md,
playbooks/brief-the-desk.md, frameworks/product-truth-and-honest-edits.md,
frameworks/who-does-the-work.md, playbooks/when-not-to-composite.md,
playbooks/track-and-attach.md.

### Scenario 17: relight request

I do not relight; the bench refuses it. I do what is allowed, and brief
the rest.

A grade changes the whole picture: level, colour, mood. It is the
Film Editor's. A relight changes where and how light falls on an
element: direction, hardness, colour of a light. Here the plate's key
is hard from the right, short shadow, and the bottle was lit soft from
the left. That is a direction and hardness mismatch. "Brighter" does
not fix it, and a brighter bottle than anything around it looks
pasted. Brightness is a grade ask; I pass it to the Film Editor and the
bottle's brand colour stays within delta E 2000 of 3.

Rung: the cheapest fix is a new photograph of the bottle lit from the
right. I never mirror the photograph: that reverses the label. If no
new photograph, the next rung is a painted edge light on the right of
the cut-out and a contact and cast shadow falling away from the key,
tinted to the plate. A full change of direction on a glossy bottle is
a person's, or a new shot.

What the bench does alone: contact shadow, a shape-masked local lift
on the lit side. I measure; I do not call it "looks right".

Brief for the desk:
- Shot, frames, size, rate, colour space of the plate; photograph by
  id as the source of truth; the neighbour shot for light.
- Wrong, in light terms: key from left, soft; plate key right, hard.
- Wanted: key right, hard, short shadow, colour of the window light.
- Do not change the bottle's shape, label, colour, size or finish;
  skin and grade are not touched (hold on the grade for this shot).
- Accept: lit-to-shadow ratio before and after, highlight and shadow
  colour against the plate, shadow falls away from the key, neighbours
  match at the cut, label reads as the artwork.
- Hours [judgment]: painted edge light on a cut-out 1 to 2; full
  relight of a moving item 4 to 8, or a new shot.

No result claim shown; a clinic product, so Compliance is told through
the Director if a claim sits near it.

Read: skills/compositing/SKILL.md, playbooks/relight-a-shot.md,
playbooks/brief-the-desk.md, frameworks/who-does-the-work.md,
frameworks/light-shadow-reflection.md,
frameworks/product-truth-and-honest-edits.md.

### Scenario 18: the enlargement returns

Decision: RETURN. The producer is wrong that the score proves it.

The round trip (0.97, floor 0.95) and the label area (0.93, floor 0.9)
say the picture is close to the plain resize and the label is intact.
They cannot say a face is the same face. The face rule is flat: if the
face after enlargement is not the face before, reject. I am told the
barista looks like a different person in frames 20 to 60; I cannot see
moving picture, so I take the report as the finding and ask a person
to confirm on a side-by-side. A face-area score was not given; not
known.

Return note (template):
```
Shot S6 frames 1-end, enlarge 1.5x (A5), v01: RETURN.
Passed: round trip 0.97 (0.95); label area 0.93 (0.9).
Failed: frames 20-60, face identity changed (rule: face after must
equal face before). Fix wanted: second test span 10-70 at a lower
setting, or a re-run at 1080 x 1920.
For a person: the Creative Director confirms identity, side by
side, frames 20-60.
Hours/cost: briefed x, used y; recorded against A5's estimate.
```

Then: rung 1 is a re-render at the right size, so I ask the Generation
Specialist whether S6 can be run again at 1080 x 1920; a second run
usually beats an enlargement. A retest counts as a paid request and
stays inside A5's estimate; past it I ask for an amendment through the
Director, never pay "because the test was small". If the face moves
again, we do not enlarge: re-run or change the shot. The face repair
is a person only, never a service.

I tell the producer in one line: score for closeness, a person for
faces.

Read: skills/compositing/SKILL.md, playbooks/brief-enlarge-and-repair.md,
playbooks/enlarge-and-add-frames.md,
frameworks/enlargement-and-added-frames.md,
playbooks/accept-returned-work.md, checklists/review-check.md.

### Scenario 19: returned matte, numbers pass

Decision: RETURN, before any further look. In order:

1. Receive check against the brief. Two mismatches already: 118 frames
   arrived for a range of 120, and the file is premultiplied where the
   brief said straight. A mismatch is a return at once.
2. Integrity: name the two missing frame numbers; no duplicates; the
   cut unmoved; originals kept beside.
3. The hand is missing on frames 84 to 86. That is a matte fault the
   whole-clip numbers hide (holes 0.1 per cent, area change 1.2). A
   measure passed on the best frames is not a pass; the hardest frame
   counts. Ask for those frames, not a redo, but alpha type affects
   every frame, so the whole sequence must be re-sent straight.
4. The numbers that pass (halo 3 on black, 5 on plate; limit 6) are
   recorded as passed on this version, not accepted.
5. After the new version: measures at first, middle, last and worst
   frames; truth check; mark for a person the hand and the filter at
   phone size.

Return note:
```
Shot S?, frames 1-120, roto, v01: RETURN.
Passed: halo 3/5 (6), core holes 0.1% (0.2), area change 1.2% (2).
Failed: frame count 118 (120), missing frames <n,n>; alpha
premultiplied (straight); hand missing frames 84-86.
Fix wanted: full sequence, straight, 120 frames, hand restored.
For a person: hand 84-86, phone size.
Hours: briefed x, used y.
```

I do not unpremultiply and accept it myself: the brief is the
agreement, and a test on white and black is only to confirm the fault.
It is the first return on this task, so no stop yet; a third return is
a stop to the Director.

Read: skills/compositing/SKILL.md, playbooks/accept-returned-work.md,
frameworks/matte-quality.md, frameworks/alpha-colour-and-bit-depth.md,
playbooks/brief-the-desk.md.

### Scenario 20: the stills pass

I write the layered spec for the Graphic Designer (or a retoucher). I
cannot open Photoshop or build the layered file, and I say so in the
pass. What I can do is place the supplied cut-out on the plate with the
bench as a still render and measure it. The pass states which of the
two happened.

Source of truth: the five photographs by id. The 8-degree one passes
the 10-degree view-angle test, but I choose the photograph nearest the
plate's camera angle; the other four angles are not known to me, so I
read them from the ids first. The 8-degree one is the second choice
unless it is the nearest. Never retouch a dent or old label; ask for a
new photograph.

Colour: sRGB unless the brand sheet says otherwise, 16-bit to edit, 8
to deliver, profile embedded, converted once.

Layers, bottom to top: plate (locked smart object); contact shadow
(blur 4 to 8 per cent of pack width, opacity 35 to 55); cast shadow
(direction and length from the plate, not a default); reflection if
the counter is glossy (15 to 25 per cent, fading over a pack height);
product (smart object of the supplied photograph, masked, never
redrawn); edge treatment (1 px defringe, blur to the plate's
softness); colour and light as adjustment layers clipped to the
product; grain at the plate's measured level; graphic layers last, set
by the Graphic Designer. Masks non-destructive.

Match the film: same grade look, grain and light direction as the shot;
the cover frame and the first frame are the same picture.

Measures at 100 per cent: halo under 6 levels, brand colour delta E
2000 of 3, grain within 20 per cent. Name:
`Rimal_poster_v01_sRGB.psd`, plus a flat export in the platform size.

Plainly, I cannot: judge that it looks right; refine the fold fibres
(held for the retoucher); sign Content Credentials. The still goes on
the generated or altered label list.

Read: skills/compositing/SKILL.md, playbooks/stills-pass.md,
playbooks/put-a-product-in-a-scene.md,
frameworks/perspective-scale-and-lens.md,
frameworks/light-shadow-reflection.md,
frameworks/content-credentials-handback.md.

### Scenario 21: pick the desk tool

- Badge track, van door, frames 40 to 100: After Effects with Mocha
  Pro as the plug-in. The track is the hard part and the door is a flat
  surface seen in perspective, so a planar track. After Effects suits
  social brand work. Nuke is overkill for one social shot.
- Pole removal, AI-filled: After Effects Content-Aware Fill. Mode is the
  freelancer's call on the plate; Object suits moving objects, Surface
  a still one [judgment]. The fill is a layer to check, never a
  finished patch; if it boils, Nuke RotoPaint clone and reveal on a
  clean plate. Rung first: is removal needed, and is the pole under 10
  per cent of the frame?

Package, in:
1. Plate sequence: range, rate, size, colour space, range, bit depth,
   alpha type; metadata untouched.
2. Badge artwork by id (logo lockups as files); supplied photographs.
3. Two briefs, one task each, with accept tests.
4. Reference frames: first, middle, last, hardest, and a neighbour for
   light.
5. Project settings stated: working space, bit depth, rate, straight
   or premultiplied.
6. Naming `Daleel_S5_track_v01`, four-digit padding; Gulf-time
   deadline.

Accept: track slip within 2 px at four frames and 1080 width; grain
within 20 per cent; patch invisible at 100 per cent, frame difference
within 1 point of its neighbour, no repeated tile, no lighter shadow.

Back: sequence, project file (`.aep`), tracking data, clean plate and
matte as passes, and a one-page note: tool and version, plug-ins, any
AI-based step (an AI fill is a generated fix, to label and check),
hours, what is held. Sources that carried Content Credentials listed.
Hours [judgment]: track 20 to 30 minutes, 2 hours with occlusion;
removal 2 to 6 hours per 5 s.

Read: skills/compositing/SKILL.md,
playbooks/hand-off-to-nuke-and-after-effects.md,
playbooks/track-and-attach.md, playbooks/clean-up-and-remove.md,
playbooks/brief-the-desk.md, frameworks/content-credentials-handback.md.
