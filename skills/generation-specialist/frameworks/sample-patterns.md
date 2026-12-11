# Sample patterns: what the best public Higgsfield work does

Verified: 2026-12-10

Use when planning, prompting or reviewing a film shot, a film sequence or
a picture, and you want the bar the owner set: one public Higgsfield film
[S88] is the standard, and every attempt is held against it. This adds to
[film prompt anatomy](film-prompt-anatomy.md) (mode by mode) and does not
replace it. Evidence and rows: `docs/benchmarks/higgsfield-samples.md`.

## The anchor: the owner's reference film

A 45 s film, 1080p, 24 frames a second, sound, made with Happy Wan from one
prompt of about 1,500 words [S88]. A cold, overcast city street; a red
mech and a grey horned creature fight; nine shots in real time. A person
checked 12 frames and the track against the prompt: every shot is there,
in order, with the same two giants throughout.

What makes it good, and how a prompt gets there:

1. **A plan before the shots.** Title, a one-line setting, then the format
   in one line (ratio, shot count, "real time"), then three blocks: scale
   and design, camera and impact, and the numbered shots [S88].
2. **Scale sold by things that have a known size.** Heights in metres,
   fifty-storey towers, a bank of windows behind a hand, a bus shelter, a
   taxi in the crosswalk. Every shot keeps one such measure in frame.
3. **The design is written as parts you can see.** Five-fingered right
   hand, a round shield with a raised red centre and grooved rim, brick-red
   helmet, smoked visor, brown horn plates. The same words come back in
   every shot that shows the part, so the subject cannot drift.
4. **One colour against a quiet field.** Cold blue-grey fog and stone;
   brick red is the only saturated colour; a yellow taxi is the second.
5. **Camera rules for the whole film, then per shot.** Alternate distant
   telephoto through gaps with close street-level cover; every setup has
   hard, irregular hand shake; "give each jolt a cause and each recovery
   a subject to find" [S88]. Each shot names lens, height, angle, what
   the lens looks at first and where it ends.
6. **Cause before effect, in order.** Window bays break in the order the
   armour passes them; the pressure front reaches the glass last. Dust and
   debris "carry across cuts" so the world has memory.
7. **Each shot hands over to the next.** A cut cue ends most shots ("cut
   on that lift", "cut before contact", "cut during the swing"), and the
   next shot opens on the pose the last one ended in.
8. **Holds and silence of motion.** The deadlock in shot 6 is held; the
   fist in shot 7 gets "a beat in the foreground". Not every second moves.
9. **Delivered at 1080p with a dense track.** About 27 Mbit/s, impacts,
   hydraulics, a roar and a score, peaking at full scale [S88].
10. **Average shot 5 s.** Nine shots in 45 s; cuts hidden in whips and dust.

Two cautions. The prompt asks for "horizontal 2.39:1" and the file is
1920 by 1080 (16:9) with no bars: a ratio written in the prompt does not
set the frame, so set the ratio in the settings and in the plan, and crop
or letterbox in the edit if a wide look is wanted [S88][judgment]. And the
viewer: Gemini counted eight shots and scored the film
6 of 10 on a strict rubric, as it scored a typical clip. Its mark cannot
tell the anchor from the average; the eight traits below can, and a person
looking at frames can. Use all three [judgment].

## Quality bar

- **Anchor (our 10):** the ten points above. Rare. Do not promise it.
- **Ship (our 7 to 8):** at least six of the eight traits below present in
  the plan; subject identical at the first and last frame of every shot;
  no fault in the first-check list below; sound planned, not left to chance.
- **Redo (our 5 or lower):** a trait missing that the brief needed, or a
  fault from the first-check list. Change one thing, never the same prompt.

The eight traits (we count them in the plan and in the attempt):

1. A shot plan: five or more numbered or timed beats for a clip over 10 s.
2. Camera language: lens or size, height or angle, move, three or more.
3. Light and colour named, with the one colour that leads.
4. The subject held: a reference named, or the parts written out.
5. Physics cues: dust, cloth, water, weight, a shadow, a reflection.
6. Sound named in the prompt [S89].
7. Resolution at the delivery size or above.
8. Sound present on the attempt.

Across 355 public clips viewed, the average clip had two of eight [S89].

## Patterns by piece type

### Long sequence in one pass (30 to 45 s)

- Happy Wan takes up to 45 s and 50 image references, from USD 0.050 a
  second on the maker's API page [S91]; Seedance 2.5 stops at 30 s.
  Candidate route for a sequence of six to nine shots, with a proof clip
  first [judgment].
- Write it like the anchor: plan, scale and design, camera and impact,
  numbered shots, one cut cue each. The anchor's shot lines run 117 to
  223 words.
- Length alone does not help. Faults the viewer named rose with prompt
  length: about 1.5 a clip under 1,000 characters (22 clips), about 2.3
  over 2,000 (40 clips) [S89]. Structure helps; padding does not [judgment].

### One shot, one move (5 to 10 s)

- Sample that works: a steady eye-level medium-wide shot, one subject,
  named light, then the sound in a sentence, and what must not appear ("No
  subtitles. No captions. No music.") [S89].
- Say whether the camera moves or the lens zooms: "an optical zoom; the
  camera itself stays in place and does not move closer" [S89].

### Story beat with sound (10 to 20 s, timed)

- Time-code the beats (0 to 5 s, 5 to 9 s ...) and put the sound inside
  the beat it belongs to: a cry before the picture, a half-beat of silence
  when the cry stops, the line of dialogue in quotes [S89].
- Where speech is in the prompt, say who is on screen and who is only heard.
- Clips with sound named in the prompt scored 5.6 on sound; clips without
  scored 3.4 (65 against 18) [S89]. Name the sound.

### Reference-led continuity (people, places, objects)

- Number the references and give each a job: "the six image references,
  in order, define each shot and the same woman, hat, collar and sofa. Do
  not redesign" [S89]. State "exactly like image reference 3" where a place
  must match.
- Open on the accepted still ("Opening frame: ...") and write each shot
  after it. Faults seen even so: face drift in close-ups after a cut.
- Check by comparing the first and last frame of every shot with the
  reference, not by watching once [judgment].

### Continuing a clip

- Start "Continue @Video 1 in the same room", repeat the three things that
  must survive (light fault, glass on the floor, who sits where), and give
  the new action as a short chain [S89].

### Music or choreography piece

- A "visual style lock" paragraph first (look, lens, palette, what never
  changes), then the beats. The longest sample (19,500 characters, 45 s)
  still showed sand and hand clipping and a face shift; a lock does not
  remove faults, it makes them easier to find [S89].

### Preset and template films

- The platform's presets and studio templates (collage, comic, product
  motion, line morph) run a fixed recipe on the user's picture. Name the
  look in the plan and give the recipe a proof clip; do not paste a
  preset's wording into a client prompt [S90][judgment].

### Pictures

Five patterns seen in the best viewed stills [S89]:

1. Lens and distance by number: "8 mm fisheye at very close distance";
   "100 mm macro, shallow depth of field"; "natural 35 mm perspective".
2. A material or finish list (glossy sunglasses, dewy skin, graphite).
3. Warm against cold in one frame (amber key inside, cold blue street).
4. Identity from a reference: "the same model, identical face" plus the
   parts that must stay (hair, glasses), not a description of a new face.
5. A closing "no" list: no text, no signature, no frame, no watermark.
   One painting still showed a signature although told none: check corners.

The most common picture fault is hands and limbs (24 of 53 stills).

## First-check list (faults the viewer named: 355 clips, 53 stills) [S89]

- Texture warping or flicker on a moving subject: about 4 clips in 10.
- Impossible contact or clipping (feet in sand, a hand through glass):
  about 1 in 3 in film.
- Floaty, weightless motion: about 1 in 4.
- Hands, fingers, limbs: about 1 in 4 in film; nearly half of stills.
- Mouth and teeth on speech: about 1 in 4 film clips.
- Face or identity drift after a cut: about 1 in 7.
- Words on screen garbled: rare because few samples asked for words;
  the rule against asking a model for words stands.

## Where later rows disagree with the figures above

All 216 breakdown rows were re-tallied for
[the method evidence](prompt-method-evidence.md). Two figures here do
not hold up on them: faults by prompt length (clip length explains it;
per second, longer prompts show fewer faults) and hand faults in
stills (14 of 61 and 3 of 18, not nearly half). Read those figures as
the older, smaller set.

## Where this disagrees with the pack

- [Film prompt anatomy](film-prompt-anatomy.md) says detail drops out past
  a few hundred well-chosen words and keeps one dominant action arc. The
  anchor is about 1,500 words and nine shots. Both can hold: keep the
  short rule for a single clip from Seedance, use the anchor plan for a
  multi-shot pass on a long-clip model, and prove it with a test clip.
- Operating principle 2 ("one subject, one action, one move") stands for a
  shot. In a sequence it applies to each numbered shot, not to the clip.

## How to reach the anchor, in order

1. Write the plan block, then the design block (parts, colours, sizes).
2. Pick the lens and height for each shot; give each a cut cue.
3. Name the sound for each shot and the one thing that must not appear.
4. Generate one shot first if the model allows; compare to the design.
5. Generate the sequence; check each shot's first and last frame against
   the design block, then listen once with the picture off.
6. Redo one shot, not the whole film, when one shot fails.
