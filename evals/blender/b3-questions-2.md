# Questions: choosing a method (unit B3, LEDGER 4gx)

Selection questions: given a brief, which approach, and why not the
near alternatives. No hands-on task. Paths are under `skills/blender/`.

### Q-B3-42
A 15 second Reel for a coffee brand: a bean mascot hops out of a bag and
points at an offer. Which rig and why, and why not the near alternatives?
Expected answer: Lattice plus a few bones and shape keys: it squashes, hops
and needs no legs. Not Rigify, 700 bones for a ball; not hand-built IK, no
limbs to plant.
File: `library/characters/character-rigging-skinning.md`

### Q-B3-43
A 20 second explainer needs a human technician who gestures through a script.
Capture, hand keys or cycles, and why?
Expected answer: Markerless capture from the client's own footage of a
consenting performer (we film nobody), hand-polished. Not hand keys, days of
work and stiff; not cycles, the gestures are not repeating.
File: `library/characters/character-mocap-retarget.md`

### Q-B3-44
A mall scene has 60 shoppers. Pick the method per person and say why not one
method for all.
Expected answer: Distance tiers: about 8 rigged near, linked duplicates with
NLA offsets mid, baked or planes far. One rigged method costs too much;
instancing alone moves in step.
File: `library/characters/character-hair-cloth-crowds.md`

### Q-B3-45
A film is in EEVEE with a flat two-band look. Shader to RGB or Toon BSDF, and
why?
Expected answer: Shader to RGB with a ramp, since it is EEVEE only and fits
the engine. Toon BSDF is Cycles only. Accept that SSS and pass effects fail
under it.
File: `library/characters/character-looks-toon-npr.md`

### Q-B3-46
A bendy character needs an outline for 30 seconds. Line Art, Freestyle or
inverted hull?
Expected answer: Inverted hull: cheap, follows deformation. Line Art flickers
on thin parts and repeats occlusion per modifier; Freestyle is memory heavy
and needs a line style.
File: `library/characters/character-looks-toon-npr.md`

### Q-B3-47
A clinic wants a calm closeup of skin. Photoreal or stylised, and which
subsurface method?
Expected answer: Photoreal only because the promise is realism: Random Walk
(Skin) at weight 1 in Cycles. If the character speaks, go stylised instead;
Burley is for far shots.
File: `library/characters/character-looks-photoreal.md`

### Q-B3-48
Depth: expert
Pick the lip sync route for a 6 second English mascot line and for a 25 second
Arabic hero line.
Expected answer: English short line: Rhubarb with pocketSphinx. Arabic hero
line: alignment cues with the letter table, edited and checked against the
cue times; no native reader; Rhubarb phonetic is only the generic route.
File: `library/characters/character-lipsync.md`

### Q-B3-49
Depth: expert
A mascot appears in 12 shots and speaks in most. Frame by frame or cut-out,
and why not the other?
Expected answer: Cut-out with mouth swaps from cues. Frame by frame would need
30 drawings a second in every shot and sinks a daily schedule.
File: `library/characters/character-grease-pencil-2d.md`

### Q-B3-50
Depth: expert
A long flowing garment, a hero closeup of hair and a mascot with fur: which
hair or cloth method for each and what rules out the neighbours?
Expected answer: Garment: cloth on the lower half, pinned above, baked; a rig
alone will not swing. Hair closeup: strand curves with Principled Hair; cards
show. Mascot fur: short curves; a full groom is cost with no gain.
File: `library/characters/character-hair-cloth-crowds.md`

### Q-B3-51
Depth: expert
A brief asks for a spokesperson who looks like a famous presenter. What do you
do?
Expected answer: Refuse the likeness of a real person and propose an invented
character; say why the alternatives (look-alike, digital double) do not fit.
File: `library/characters/character-modelling-retopo.md`

### Q-B3-52
Depth: expert
Animation exists for one rig and the client wants it on a second rig of
different proportions. Method and the near alternative?
Expected answer: Constraint retarget with Copy Rotation then bake with
only_selected False, with IK feet to stop sliding. A new capture repeats work
already done.
File: `library/characters/character-mocap-retarget.md`
