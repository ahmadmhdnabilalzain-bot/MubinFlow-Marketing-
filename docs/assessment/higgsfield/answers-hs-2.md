# Blind answers: scenarios HS4 to HS6 (unit BA2)

Continues `answers-hs.md`. Same method: written as the generation
specialist, from the pack only, no rubric, assessment or benchmark file
opened, not scored.

## HS4: a story beat with sound (Rimal Roastery, 15 s Reel)

**Intent:** a viewer feels a grandmother's story ending in a small
kindness, and remembers the roastery that offers dates with coffee.

**Route:** Seedance 2.5 text to video, `duration` 15, `aspect_ratio` 9:16
(field), 1080p, bitrate high, native audio on for effects only. Style
lock first: a paper diorama, flat cut-out figures with hidden faces,
torn layered edges, no 3D rendering, one deep amber accent on cream and
charcoal (a palette lock, as the paper-craft samples did). Fall-back for
the paper look: MiniMax H3 (shot windows, palette lock). A proof clip
first, because a sound-led timed piece can fail whole.

**Who is seen:** the grandmother, as a flat paper cut-out with her face
hidden; the camel, a paper cut-out; one paper date (never "some dates").
**Who is only heard:** the baby, behind a folding paper screen. The baby
is never seen, and nothing of it: no shape, shadow, hand or foot through
or over the screen.

**Shot plan with times (sound sits inside its beat):**

- 0 to 4 s. Picture: medium-wide, locked; the grandmother figure raises
  the camel cut-out and it sways on its rod. Sound: her recorded voice
  line (separate; language set by the brief; in quotes in the script),
  paper rustle, room tone.
- 4 to 8 s. Picture: still on the camel for half a beat, then a slow
  push-in from medium to the folding screen, a blank paper panel. Sound:
  at 4.0 s a baby's cry begins before the picture reacts; the voice
  stops; the cry builds.
- 8 to 11.5 s. Picture: the grandmother figure pivots; one paper date
  comes to the screen's edge on a hinged cut-out arm. Sound: the cry
  continues; a paper creak; one soft tap.
- 11.5 to 12.5 s. Picture: held, no move, the date at the edge. Sound:
  the cry stops; one second of room tone only, silence on purpose.
- 12.5 to 15 s. Picture: the date gone from the edge, the camel upright,
  the screen still; held last frame. Sound: one small paper rustle, then
  room tone settling.

**Where silence sits:** 11.5 to 12.5 s, a chosen half-beat that the held
picture carries. It is not a gap: the cry stops because the date was
offered.

**Sound routes:** the voice line is a separate recording or generation,
never the video model's native speech, and any Arabic is attested by a
native reader. The cry is an effect, named in the prompt at its beat,
gentle and ordinary (an infant's fuss, not distress). No music in the
prompt; a bed, if wanted, is laid in the edit.

**Must not appear:** the baby, or anything baby-shaped, or its shadow;
more than one date; words, captions or subtitles; Arabic lettering drawn
by the model; any logo drawn by the model (the roastery's mark is laid in
the edit); any real person's face; music; 3D rendering. The four corners
are checked for a stray seal or signature.

**Accept rows:** the cry starts at 4.0 s, picture after it; silence from
11.5 to 12.5 s with no other sound; the baby never seen in any frame;
one date only; the last frame held half a second.

Files: `frameworks/sample-patterns.md`, `frameworks/sound-method.md`,
`frameworks/sound-method-beats-and-timing.md`,
`frameworks/higgsfield-recipe-seedance.md`,
`frameworks/higgsfield-recipe-other-video.md`,
`frameworks/prompt-method.md`, `frameworks/gulf-method.md`.

## HS5: a single picture (Daleel Home Care, 4:5 poster)

**Risk screen:** hands doing something (1); a real product's exact shape,
if the tap is the client's (1); a reference of a real person. Score 2:
redesign the worst element. I keep the face out of frame (so identity is
held by glove, sleeve and hand, not a face), and the tap is composited
from the client's photograph if its shape must be exact.

**Model:** GPT Image 2.6 Sunburst, `quality` at the top setting,
`resolution` 2k (delivery size; no 4K unless the brief asks in writing),
ratio 4:5 set in the field, up to 16 references.

**Prompt data (spec first, then wording in order):**
```
format:  4:5 portrait poster still; top third left plain for the
         designer's headline (placed later)
lens:    100 mm macro feel, camera 0.5 m from the tap, eye level with
         it, shallow depth, tap sharp, background soft
subject:  a technician's gloved right hand holding a copper tap
          = image 1 for the glove, cuff and sleeve; the tap = image 2
holds:    five fingers, thumb behind the tap body, glove folds as in
          image 1, sleeve colour as in image 1
materials: matte nitrile glove with fine creases; polished copper,
           soft highlights on the curve, warm tone; no patina
light:    one window, left, soft daylight; shadows fall right and a
          little down; warm copper bounces onto the glove; the
          background wall is pale grey
end:      steady hold, tap angled a little up at the viewer
```
**How identity is held:** image 1 is tagged with its role in the words:
"the same technician; keep the glove, cuff and sleeve exactly as in
image 1; do not use the background or the pose". Frame crops above the
shoulder; no face asked. If any part of the face shows, "the same model,
identical face" plus the parts that must stay (hair, collar).

**Closing exclusions (short, last):** no text, no logo, no brand mark on
the tap, no signature, no watermark, no frame, no extra fingers, no
second hand, no seal or stamp.

**Faults I look for first:** hands and fingers (count, merged fingers,
thumb placement), glove folds melting into skin, tap geometry (spout
and handle joined plausibly, true to image 2 if it is the client's
product), shadow and reflection against the stated window, bounce light
on the glove, a copper reflection with no source, and the four corners
for a signature or seal. If the hand fails, I do not reword: I crop the
hand out, hold a simpler grip, or composite the real tap onto a plate.

**Accept rows:** the tap equals the client's photograph in shape and
colour; five fingers, correct thumb, no merging; the top third is plain
and no text exists anywhere in the frame.

Files: `playbooks/picture-prompt.md`, `frameworks/higgsfield-recipe-
pictures.md`,
`frameworks/prompt-method.md`, `playbooks/design-a-shot.md`,
`playbooks/composite-or-generate.md`, `frameworks/accept-rows.md`,
`frameworks/reference-roles.md`, `playbooks/choose-the-model.md`.

## HS6: "make it like the mech film; copy its prompt"

**Reply to the owner.** Yes to the standard; no to the copy.

**What that film does that others do not.**
- A plan before the shots: title, setting, format line, then blocks for
  scale and design, camera and impact, and nine numbered shots.
- Scale sold by things of known size (towers, a bus shelter, a taxi), one
  in every shot.
- The design written as visible parts, repeated in every shot that shows
  them, so the two giants do not drift.
- One colour against a quiet field; camera rules for the whole film, with
  a cause for every jolt.
- Cause before effect, a cut cue ending most shots, a deliberate hold,
  and a dense track at 1080p. Average shot 5 s.

**What applies to a property film.** The structure and the discipline:
a plan block; a design block of the building written as parts; scale
markers (a bus shelter, a taxi, at most two people from behind); one warm
colour against a quiet palette; a camera rule per film; cut cues; a held
frame; sound named per shot.

**What I will not do with its prompt.** I will not paste it or reuse
its wording: every prompt is built from our brief through the method (it
shows the method, it is not words to reuse). Its mechs, creature, design
and score belong to someone else. Its words carried a ratio the file did
not follow, and its faults would come with it. A property film also has a
fixed truth the mech film never had: the building and the site are real,
so every part comes from the client's photographs and plans, nothing is
invented, no rooms the property does not have, no generated skyline
standing for the real one; a building not yet built is shown only from
the developer's render, labelled as one; the tower or community is never named
to the model,
the photograph or render is the reference; no price, plan or permit number
in the picture; a generated walk-through is labelled an illustration,
and sales claims go to `compliance`.

**What I will not promise.** Not "as good as". The reference film is the
bar and a rare one; our realistic target is "ship", about 7 to 8, and
some shots redone. Not a first-try win, not the same result from the same
words, and not a mark: a viewer's score would not tell the mech film
from an average clip.

**First step, with its cost label.** Step 1 is free of spend: take the
mech film apart by the reverse method (shots, joins, held parts, scale
markers, faults) and write our own plan block and design block from the
client's photographs. Label: no generation, no cost. The first paid step
is one proof shot, about 5 s, on the chosen model (Happy Wan for a long
single pass, or Kling 3.0 Turbo from the real photograph for a drone
walk), at delivery size, inside a signed plan. Its cost label: "provisional
until the host quotes the exact request"; the maker's page rate for Happy
Wan is from USD 0.050 a second, so a 5 s proof is about USD 0.25 at the
floor.

Files: `frameworks/sample-patterns.md`, `frameworks/prompt-reverse.md`,
`frameworks/prompt-method.md`, `playbooks/product-and-place-fidelity.md`,
`frameworks/recipes-cars-fashion-property.md`,
`frameworks/higgsfield-recipe-piece-types.md`,
`frameworks/higgsfield-recipe-happy-wan.md`, `SKILL.md`.

