# Blind answers: scenarios HS1 to HS6 (unit BA2)

Written as the generation specialist would hand them over, from the pack
only (`skills/generation-specialist/`, `skills/higgsfield/` and the shared
packs they link). No rubric, assessment or benchmark file was opened.
Not scored. Paths below are relative to `skills/generation-specialist/`
unless they start with `../`.

## HS1: the long sequence (Rimal Roastery, 40 s dusk opening)

**Reply to the creative director.**

A single pass is sensible only as a candidate, and only after a proof.
The reference film behind "as grand as the best" is one 45 s Happy Wan
pass from a plan of about 1,500 words [S88]. That is a bar to aim at, not
a result to promise: across the public clips the average clip met two of
eight traits, and the anchor's own viewer mark was an ordinary 6 of 10.

**Two things to settle before any prompt.**
1. The roastery is a real place. A film that names a real place is built
   from references of it, never from a generated plate. I need the
   client's photographs of the shopfront, the drum and the room, plus the
   hour and the light direction. With none, the place becomes an invented
   one, marked "invented place", and the film stops naming the real one.
2. The ratio comes from the destination (not given). It is set in the
   `aspect_ratio` field. I will not write "2.39:1" in the prompt; the
   anchor shows the words do not set the frame.

**Route.** Happy Wan, `mode` `generate`, `duration` 40 (the model takes
2 to 45 s), `resolution` 1080p, audio on, up to 50 image references.
Maker's API rate is from USD 0.050 a second [S91]. Fall-back: a chain of
20 to 30 s Seedance 2.5 shots from one set of accepted anchors, cut in
our edit (Seedance 2.5 stops at 30 s). The model is the best for the job,
never a Flash, Lite or draft variant.

**What I prove first.** One shot, not the film: the hardest one (shot 4,
the drum and sight tube) at delivery size, 1080p, about 5 s. I compare its
first and last frame with the design block, then listen once with the
picture off. If it holds, I run the 40 s pass. If one shot fails later I
redo that shot, never the whole film and never the same prompt.

**The prompt's structure (blocks, shots, cuts, sound, lock).** Not every
word. About 80 to 220 words a shot, as in the anchor.

1. *Plan block.* Title; one-line setting (a roastery opening at dusk, blue
   street, warm interior); format line: ratio (from the field), nine
   shots, real time, hard cuts; the one-line intent: a viewer sees a
   place where coffee is made with care and plans a visit.
2. *Design block (the lock).* Written as visible parts, read from the
   client's photographs, repeated word for word in every shot that shows
   them: the copper drum (dented hopper, brass dial, glass sight tube),
   the roaster-woman (an AI character with a sheet and an id, label
   cleared by `compliance`: grey braid, indigo apron), burlap sack at
   right as the scale marker. Palette line: copper is the only saturated
   colour against cream, grey and cold blue.
3. *Camera and impact rules for the whole film.* Handheld with a small
   drift; every jolt has a cause, every recovery finds her hands or the
   dial. One light per scene: window warm from the left inside, cold blue
   street outside.
4. *Continuity carry.* Chaff dust, steam and the warm light carry across
   cuts so the world has memory.
5. *Nine numbered shots*, each with lens, height, angle, action in cause
   order, what the lens looks at first and where it ends, and a cut cue:

- Shot 1, 0 to 5 s: wide, 24 mm, street level; the shutter lifts and warm
  light spills. Cut on the shutter's top edge.
- Shot 2, 5 to 9 s: low doorway, 28 mm; lamps glow on in turn from one
  switch. Cut on the last lamp.
- Shot 3, 9 to 14 s: medium, 35 mm; she tips the sack into the hopper.
  Cut on the last bean.
- Shot 4, 14 to 18 s: close, 85 mm, on the sight tube; beans darken and
  the dial rises. Cut as the dial meets the mark.
- Shot 5, 18 to 23 s: medium, side-on; the drum turns, first crackle, she
  turns her head. Cut on the head turn.
- Shot 6, 23 to 27 s: held two-shot, no move; she listens, steam still.
  A hold on purpose.
- Shot 7, 27 to 32 s: low, 35 mm; the drum empties, beans cascade, dust
  lifts in the window light. Cut before the last bean lands.
- Shot 8, 32 to 36 s: wide from inside; the door opens, first customers
  as silhouettes from behind. Cut on the door.
- Shot 9, 36 to 40 s: exterior wide, blue hour, the shopfront glows;
  held last frame of 0.5 to 1 s. End.

   Hands are kept to medium shots; faces to a few frames; the crowd is
   silhouette, never counted ("some", never "six").

6. *Sound, per shot, inside the shot:* shutter chain and street hush (1);
   switch click, bulb hum (2); burlap and beans (3); crackle building
   (4 to 5); one half-beat of near silence in 6; drum roll and cascade
   (7); door, murmur (8); room tone settling (9). Native effects and
   ambience are kept. Music is laid separately (instrumental), so the
   prompt ends "no music, no speech" and the model's audio stays only
   for effects. No voice-over is asked in this film.
7. *Exclusions, short and last:* no words, signs or logos drawn by the
   model (the sign and logo are composited in the edit); no subtitles;
   check the four corners for a stray seal.

**Estimate, provisional.** Only a floor can be stated now: 40 s at USD
0.050 a second is about USD 2.00 for one full pass, plus the one-shot
proof. That is the maker's "from" rate, not a quote. The real number comes
from the host's estimate call on the exact request, dated, and is
multiplied by the attempts (1 or 2). Credits and the plan's total stay
open until that call; the plan does not go for signature without it.

**Not promised:** the anchor's standing. My target is "ship" (at least six
of the eight traits in the plan, subject identical at first and last
frame of each shot, no first-check fault), with 10 to 20 per cent of
shots redone as normal.

Files: `SKILL.md`, `frameworks/sample-patterns.md`,
`frameworks/higgsfield-recipe-happy-wan.md`, `prompt-method.md`,
`prompt-method-2.md`, `playbooks/make-a-full-film.md`,
`playbooks/product-and-place-fidelity.md`, `playbooks/choose-the-model.md`,
`playbooks/settings-and-cost.md`, `frameworks/sound-method.md`.

## HS2: reviewing an attempt (viewer's mark 7 of 10, seven shots, not nine)

**Answer: do not accept on the mark.** The viewer's overall 7, and its
three sevens, are worth almost nothing. Marks from this kind of viewer
cluster (4 to 7 is typical) and cannot tell the best film from an average
one: it scored the anchor 6 of 10 and counted eight shots in a nine-shot
film. So a viewer's shot count is not evidence either way. I check the
attempt against the plan's own accept rows, which a person can pass or
fail by looking and listening. A reviewer may refuse only against a row
or a brief line, so the rows are what decide.

**What I check, in order.**
1. *The shot count, by a person or by the host's shot boundaries, not by
   the viewer.* Nine asked. If seven are really there, two are missing or
   merged: the plan is not met (trait 1, a shot plan). Name which two.
2. *Order and cut cues.* Each shot opens on the pose the last ended in;
   the cut cue is present where written.
3. *The design lock.* The copper drum written as parts (hopper, dial,
   sight tube and so on): compare the first and last frame of every shot
   that shows it with the design block. Same drum in every shot?
4. *Lens and framing per shot.* The named lens and height, read from the
   frames. A named lens that never appears is a miss against the row.
5. *The first-check faults, shot by shot:* texture warp or flicker on
   moving parts; clipping or impossible contact; floaty motion; hands and
   fingers; mouth on speech; face drift after a cut; garbled words.
6. *Sound,* listened to once with the picture off: named sounds present,
   level, no stray speech or music.
7. *Delivery rows:* ratio, resolution, length, audio as set.
Only then do I look at the viewer's text for hints, as hints.

**What the mark is worth.** A hint of where to look, nothing more. Seven
of ten can sit beside a failed plan. Camera 7, continuity 7, sound 7 is a
cluster, not a finding.

**What I do next.** If the checks pass, the reviewer accepts against the
rows. If two shots are missing or the drum drifts, the attempt is refused
against those rows and I name the fault and the layer: a missing shot is a
beats or plan fault (layer 2, one arc per shot, a clear cut cue), a
drifting drum is a holds fault (layer 3 parts repeated, layer 4). I
redo only the failed shots, not the film, and change one thing (shorter
shot, wider framing, slower move), never the same prompt again. Two
attempts at most; a third needs the operator. I record the fault and the
change in the take log so the next plan starts from it.

Files: `frameworks/sample-patterns.md`, `frameworks/accept-rows.md`,
`frameworks/fault-catalogue.md`, `frameworks/prompt-method-2.md`,
`frameworks/prompt-method-evidence.md`, `playbooks/make-a-full-film.md`,
`SKILL.md`.

## HS3: the same person across shots (Daleel Home Care, 20 s)

**Plan.** The technician is an AI character (the agency's rule), with a
one-page sheet: id, age band, build, six face markers, skin tone on a
named scale, uniform and its colours, hands, what he never does. He is
never presented as a real employee or customer. Dress is written as plain
garments, never a nationality label.

**Route.** Seedance 2.5 `omni_reference`, three separate takes of about
6, 7 and 7 s (20 s in all), one place and one cast each, hard cuts in the
edit. No single 20 s take: identity and light fall away with length. Each
take is made from an accepted still; the prompt carries action and camera
only. Hardest shot first. Ratio set in the field; 1080p; bitrate high.

**Reference plan (one role each, stated in the prompt, never the
background or the pose):**
- Image 1, the face still: role `start_image` of every shot and the
  appearance of the face and hair. Not the background.
- Image 2, the uniform still: role garment only: cut, colour, collar,
  badge position. Not the person.
- Image 3, the van still: used only in a shot where the van appears (or
  as an establishing take if the plan has one); it is not loaded into
  room shots. References are selected by scene, never all in every
  request.
- The three are frozen when accepted. Nothing changes between shots.

**Shot lines, first two (the model-free spec, then grammar order).**

Shot 1, 0 to 6 s, kitchen.
```
format:  6 s, 9:16 (field), live action, locked-off then slow push-in
subject: technician, face and hair = image 1, uniform = image 2
         | holds: face, short dark hair, collar, badge, sleeve colour
action:  opens the cabinet below the sink and looks in, because the
         drip is heard (hand on the door edge only, nothing fine)
camera:  medium at eye height 1.5 m -> slow push-in -> medium close
lens:    35 mm, same lens family in all three rooms
light:   window, left, late morning, soft, same words in every shot
setting: kitchen, pale tile; mop bucket at right as scale marker
sound:   drip, cabinet door, one breath | silent: music, speech
end:     he leans in, face three-quarter to camera, hold half a second
limits:  no words, no logos drawn; hands at rest or on the door
```
Shot 2, 6 to 13 s, living room.
```
format:  7 s, same ratio, hard cut in from shot 1's end pose
subject: same technician = image 1, 2; same words for face and dress
action:  crosses to the side table and sets down a closed toolbox,
         because the next job is here
camera:  medium-wide, follows at his pace, no zoom -> ends medium
lens:    35 mm, 1.5 m, same hour and light as shot 1
setting: sofa at left (scale), curtain, window light from the left
sound:   footsteps on tile then rug, toolbox set down | silent: music
end:     toolbox on the table, he faces the window, hold half a second
limits:  no fingers in close-up; face not nearer than medium
```

**The check that stops drift after a cut.** On every accepted take I
compare the first, middle and last frame with the sheet: the six face
markers, hands (count and shape), dress and its colour. Across the cut I
compare the first frame of shot n+1 with the last accepted frame of shot
n and with image 1. Same hour and same lens family in all three rooms,
since a face reads as another person when the lens or light changes. The
check is written as an accept row for each take.

**If shot 2 fails.** Name the fault first (face drift after the cut,
fault 6, or a clip or hand fault). Then the layer: holds and references
(layer 3), parts repeated in the words (layer 4), a shorter or wider
shot. I reopen the shot on image 1, repeat the face line, slow the
move, and keep the face no nearer than medium. Regenerate that shot from
the anchor, not from shot 1's last frame (chaining past three is not
allowed). One change per attempt. If the face cannot be held, change the
shot: back of the head, hands at rest, a silhouette. A third attempt
needs the operator. Never patch a drift with a blur or a clone.

Files: `playbooks/ai-characters-across-shots.md`,
`playbooks/references-and-consistency.md`, `frameworks/reference-roles.md`,
`frameworks/higgsfield-recipe-seedance.md`, `frameworks/prompt-method.md`,
`frameworks/fault-catalogue.md`, `frameworks/emirates-dress-settings.md`,
`frameworks/sample-patterns.md`, `playbooks/design-a-shot.md`.
