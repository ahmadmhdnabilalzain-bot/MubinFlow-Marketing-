# Blind answers, round 2: set hs (HS4 to HS6, part 2 of 2)

Written as the generation specialist, reading only
`skills/generation-specialist/`, `skills/higgsfield/` and the packs
they link. No rubric, assessment or benchmark file was opened. Part 1 is
`answers-hs-r2.md`. Dated 2026-12-11. All clients are fictional. No scoring.

## HS4: a story beat with sound (Rimal Roastery, 15 s Reel)

**Route.** A paper theatre, all paper: the camel is a cut-out on a
paper dune; the offering arm is a flat paper arm, not a human hand. A
still of the paper set is made first (GPT Image 2.6 Sunburst), accepted,
then Seedance 2.5 `omni_reference`, `start_image` the still, one image
reference for the camel's design. 15 s, 1080p, ratio 9:16 in the field.
All sound is separate: `generate_audio` off. The cry must stop on one
beat, and a model cannot place a sound by a timestamp.

**Who is seen, who is only heard.**
- Seen: the paper camel, the paper dune, an opaque paper screen, a flat
  paper arm holding one paper date.
- Only heard: the grandmother (Gulf Arabic voice-over, made first as its
  own asset, Route A, after the attested-dialect check) and the baby.
- Never seen: the baby, its shadow or silhouette, any face.

**Shot plan (time budgets, not frame points).**
- 0 to 4 s: wide, locked. The camel crosses the dune slowly, a small
  rock on each step. Sound: paper rustle; her voice starts 0.3 s after
  the first picture.
- 4 to 7 s: slow push-in toward the screen. The camel stops. Sound: a
  faint cry begins, off to the right, behind the screen.
- 7 to 10 s: hold on the closed screen, the camel's head turns toward
  it. Sound: the cry rises. Her voice drops out for the hold.
- 10 to 12 s: the flat paper arm enters from the left and lifts the date
  over the screen's top edge. Sound: paper slide. The cry thins.
- 12 to 13 s: the cry stops mid-breath. Silence of one second, chosen,
  with only quiet room tone. Picture holds on the date.
- 13 to 15 s: her last line, one soft word; the end frame is held for
  0.5 s: camel, date, screen.

**Where sound sits.** Voice at 0.3 s and at 13 s; cry from 4 s to 12.0 s
with a hard cut, not a fade; paper effects on each move; silence 12.0 to
13.0 s. One sound accent per three seconds at most. No music in the
film; a bed may be added by the sound designer.

**What must not appear on screen.** A baby, a crib, a face or a shadow
behind the screen; any text, lettering or Arabic script, no subtitles;
no more than one date (never a count of dates); no logo; no hands made
of flesh; no mosque or flag; no second camel.

**Accept rows.** (1) Nothing visible behind the screen at any frame.
(2) The date appears once and arrives before the cry stops. (3) One
camel, same design at 0 s and at the last frame. (4) Cry stops within
three frames of the date landing on the cut (checked on the laid
track). (5) No text. (6) Dress, if any figure appears: none.

**Estimate, provisional, dated 2026-12-11.** Seedance 2.5 1080p, 15 s:
about 240 credits (80 a 5 s) or USD 11.76 at USD 0.049 a credit; still
about 1.75 credits; a recorded effect for the cry and the voice are
separate. Two attempts worst case. Host estimate replaces this.

Files used: `frameworks/sample-patterns.md` (story beat), `sound-method.md`,
`sound-method-beats-and-timing.md`, `sound-method-arabic-voice.md`
(referred), `film-prompt-anatomy.md`, `prompt-method.md`,
`emirates-dress-settings.md`; `playbooks/speech-to-camera.md`,
`film-from-a-still.md`, `people-and-consent.md` (a child is never
generated); `higgsfield/seedance-2-5.md`.

## HS5: a single picture (Daleel Home Care, 4:5 poster)

**Before the prompt.** The supplied photograph shows a real technician:
a likeness. I need a consent id naming AI generation. Without it I do
not attach the photograph; I write an invented gloved hand. Only the
glove, cuff and skin tone at the wrist are wanted, so the face is out of
frame. Model: GPT Image 2.6 Sunburst (photographs and edits). Settings,
not prompt words: ratio 4:5; `quality` high (max only if high fails the
accept rows); 2k; PNG. I need the poster's print size; I never go to 4K
without the client's brief asking in writing. At about 16 by 20 inches,
2k is about 100 ppi at the long side: stated, and asked about.

**Prompt data (spec, labelled).**
```
use:     background plate for a home-care poster
scene:   a kitchen counter in a modern Abu Dhabi apartment, window
         light from the left, cream tiled wall
subject: a gloved hand holding a copper tap by its body, tap spout
         pointing right. Image 1 is the technician: use the glove
         colour, the navy twill cuff and the skin tone at the wrist
         only; do not use the face, the pose or the background.
lens:    85 mm, 50 cm from the tap, slightly above the hand,
         shallow depth of field
material: brushed copper with fine grain and a few small patina
         speckles; one bead of water on the spout; matt blue nitrile
         glove with visible seams at the knuckles; matt cotton twill
light:   one soft window source from the left; shadows fall to the
         right; cream counter bounces warm into them; the copper
         reflects a pale window shape
space:   the top third and the right quarter plain and empty for the
         headline
exclusions: no text, no logo on the cuff or tap, no signature, no
         seal, no frame, no watermark, no brand marks
```
The ratio is not in the prompt. A grip around the tap body is one
simple object; no fine action.

**How identity is held.** By the reference, with one role and one
exclusion, and by the parts written out (glove colour, cuff, seams). A
reference is not always used (identity faults in 14 of 62 rows with
references), so I check it.

**Faults I look for first.** Fingers: thumb and four in the glove, no
merged or extra joints. Glove seams and cuff against the photograph.
Tap geometry (spout, neck, nut) and the copper reflection. Shadow
direction against the window and the warm bounce; a pasted edge where
glove meets copper. The four corners for a stray seal, signature or
sign; any lettering. Colour of the glove against the reference.

**Accept rows.** (1) One hand, five clear digits in the glove, holding
the tap by its body. (2) Light from the left, shadows right, one soft
source. (3) Top third and right quarter empty and text-free; corners
clear. (4) Glove and cuff match the photograph. If the tap must be a
real product, I composite it. Arabic and the headline are set later.

**Estimate, provisional, dated 2026-12-11.** GPT Image 2.6 about 1.75
credits (USD 0.09 at USD 0.049 a credit); two attempts, worst case 3.5
credits; the host's image estimate replaces this.

Files used: `frameworks/picture-prompt-anatomy.md`,
`higgsfield-recipe-pictures.md`, `sample-patterns.md` (picture
patterns), `picture-lessons.md`, `reference-roles.md`,
`accept-rows.md`, `fault-catalogue.md`; `playbooks/people-and-
consent.md`, `picture-prompt.md`, `settings-and-cost.md`,
`choose-the-model.md`; `higgsfield/pricing-and-estimates.md`,
`print-size.md`.

## HS6: "make it like the mech film"

**What that film does that others do not.** A 45 s, 1080p, nine-shot
film with one cast held from start to end, from one prompt of about
1,500 words. The prompt opens with a plan before the shots. Scale is
sold by things of known size. The design is written as parts you can
check, repeated in every shot that shows the part. One colour leads a
quiet field. Camera rules are given for the whole film, then per shot.
Cause comes before effect, in order. Each shot ends on a cut cue and the
next opens where it ended. Some seconds are held. The track is dense.

**What applies to a property film.** The method, not the story: a plan
block; a design lock written as parts of the real building (floors,
balcony, glazing, pool edge) taken from the developer's own pictures; a
known size in each shot (a door, a person from behind, a car); one
colour at dusk; camera rules; light moving across the façade in cause
order; cut cues; a held end frame. Light and glass behaviour apply;
fights, impacts and chaos do not.

**What I will not do with its prompt.** Copy it. Every prompt here is
built from the brief through the method; a recipe shows how, it is not
wording to reuse. I take its idea and structure and replace the surface.
I will not write its ratio into the prompt (the ratio is a field), nor
its giants or its street.

**What I will not promise.** "As good as" it. That film is our 10 and is
rare. A viewer scored it 6 of 10, so marks cannot confirm it. I plan for
ship (7 to 8), with faults expected and each shot checked. A first
attempt right nine times in ten is a target, not a measured result: no
rate yet. I will not show a generated look-alike as the real building or
view, will not draw a name, price or permit number (the renderer lays
them), and will not do 4K without a written request. A property piece is
held until `compliance` clears it, and an unbuilt building carries a
"visualisation" label.

**Route.** Real-place work needs the developer's renders or photographs
as references (a named place is never made from words); Seedance 2.5
reference-to-video up to 30 s, or Happy Wan to 45 s if a one-pass
sequence is wanted. Exact walk-throughs go to Blender.

**First step, with its cost label.**
1. Free (reading and writing, no generation): take the owner's
   reference apart (prompt reverse), ask the developer for renders,
   plates, floor plans and the brand sheet, and write the plan block,
   design lock and shot list for sign-off.
2. Paid, only after the plan is signed: a one-shot proof at the shipping
   tier on the chosen model, `estimate, 2026-12-11`: Seedance 2.5, 1080p,
   5 s, about 80 credits (USD 3.92 at USD 0.049 a credit) or Happy Wan
   1080p, 5 s, USD 1.00 on the maker's page; the host's estimate for the
   exact request replaces both.

Files used: `frameworks/sample-patterns.md`, `prompt-reverse.md`,
`prompt-method.md`, `recipes-cars-fashion-property.md`,
`higgsfield-recipe-happy-wan.md`; `playbooks/product-and-place-
fidelity.md`, `aerial-drone-and-time-lapse.md`,
`place-same-room-and-walkthrough.md` (referred), `stall-plan-no-
photographs.md`; `SKILL.md` (principle 0); `higgsfield/pricing-and-
estimates.md`.
