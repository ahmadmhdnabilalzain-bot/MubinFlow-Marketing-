# Sample patterns: what the best public Higgsfield work does

Verified: 2026-12-11

Use when planning, prompting or reviewing a film shot, a film sequence or
a picture, and you want the bar the owner set: one public Higgsfield film
[S88] is the standard, and every attempt is held against it. This adds to
[film prompt anatomy](film-prompt-anatomy.md) (mode by mode) and does not
replace it. Evidence and rows: `docs/benchmarks/higgsfield-samples.md`.
Figures marked [rows] are tallies of all 216 breakdown rows (137 film,
animation and motion rows, 79 stills) in
[the method evidence](prompt-method-evidence.md); read there how they
were counted. A viewer (Gemini, strict) named every fault, so each
figure counts noticed faults, not all faults.

## The anchor: the owner's reference film

A 45 s film, 1080p, 24 frames a second, sound, made with Happy Wan from one
prompt of about 1,500 words [S88]. A cold, overcast city street; a red
mech and a grey horned creature fight; nine shots in real time. The source's
author reports checking 12 frames and the track against the prompt:
every shot is there, in order, with the same two giants throughout.

How it cuts, measured: [cut cues and carry-over](cut-cues-and-carry-over.md).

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
tell the anchor from the average; the eight traits below can, and
`viewer-frames` looking at frames can. Use all three [judgment].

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

The average count of traits per clip was last tallied on an older,
smaller set (two of eight, [S89]); the 216 rows were not re-scored on
the eight traits. Treat that average as not current.

## Patterns by piece type

### Long sequence in one pass (30 to 45 s)

- Happy Wan takes up to 45 s and 50 image references, from USD 0.050 a
  second on the maker's API page [S91]; Seedance 2.5 stops at 30 s.
  Candidate route for a sequence of six to nine shots, chosen free from
  the dated sources and made once at delivery size [judgment].
- Write it like the anchor: plan, scale and design, camera and impact,
  numbered shots, one cut cue each. The anchor's shot lines run 117 to
  223 words.
- Long multi-shot clips (15 s or more, five or more shots, 29 rows) were
  marked 8.51 against 7.57 for 46 shorter rows, with 2.21 faults a clip
  against 1.67 [rows]. A long plan is not a bad plan; it has more faults
  to find, so check every shot.
- Prompt length does not drive faults. Faults a clip by prompt length:
  1.36 under 1,000 characters (44 rows), 1.53 at 1,000 to 2,000 (30),
  1.50 at 2,000 to 5,000 (28), 2.15 over 5,000 (13). Clip length
  explains it: 1.75 faults under 8 s, 2.36 over 30 s. Per second of
  clip, longer prompts show fewer faults [rows]. Write one line per
  field; length follows shots and parts [judgment].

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
- On an older set, clips with sound named in the prompt scored 5.6 on
  sound; clips without scored 3.4 (65 against 18) [S89]. The 216 rows
  cannot repeat the test: 79 of 83 first-set film rows have sound in
  every shot [rows]. Name the sound anyway [judgment].
- Pace: the best-marked rows cut 0.4 to 0.7 times a second (8.59, 20
  rows); under 0.4 a second they score 7.7. Faults do not rise with the
  cut rate [rows]. State the shot count.

### Reference-led continuity (people, places, objects)

- Number the references and give each a job: "the six image references,
  in order, define each shot and the same woman, hat, collar and sofa. Do
  not redesign" [S89]. State "exactly like image reference 3" where a place
  must match.
- Open on the accepted still ("Opening frame: ...") and write each shot
  after it. Faults seen even so: face drift in close-ups after a cut.
- A reference keeps what it looks like but is not always used: identity
  faults in 14 of 62 rows with references and 26 of 106 without. One
  row with three references (mark 1) never did the swap [rows]. Give
  each reference one role; an unusual swap is planned free or done in a
  post step, never a test clip.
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
  look in the plan and run the recipe once at delivery size; do not paste a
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
   Stray seals, signatures and signs still appeared in four rows (a seal,
   a signature, a store sign, an exit sign) when none was asked: check
   the corners [rows].

Picture faults, 79 stills [rows]: physics 27 per cent and edge or pasted
look 27; identity 24; hands or limbs 22 (14 of 61 first-set stills, 3
of 18 second-set); light or shadow 19; garbled words 6. For light, name
which way shadows fall and the ground colour that bounces into them.

## First-check list (faults the viewer named: 83 film rows, 79 stills) [rows]

- Physics or impossible contact (feet in sand, a hand through glass,
  floaty weight): 50 per cent of film rows.
- Flicker, warping or smear on a moving subject: 44 per cent.
- Hands, fingers, limbs: 30 per cent of film rows.
- Face or identity drift, often after a cut or in a close-up: 28 per
  cent. Writing the parts out cut it from 38 to 26 per cent; it did not
  remove it.
- Edge or pasted look: 15 per cent. Light mismatch: 12 per cent.
- Mouth and teeth on speech: 1 per cent of film rows; few rows had
  speech, so do not read this as safe.
- Words on screen garbled: 4 of 144 first-set rows and 7 of 72
  second-set rows. The rule against asking a model for words stands.
- Cause order in the prompt helps the story but does not remove physics
  faults: smaller, slower action does [rows][judgment].

## Where this disagrees with the pack

- [Film prompt anatomy](film-prompt-anatomy.md) says detail drops out past
  a few hundred well-chosen words and keeps one dominant action arc. The
  anchor is about 1,500 words and nine shots. Both can hold: keep the
  short rule for a single clip from Seedance, use the anchor plan for a
  multi-shot pass on a long-clip model, settled free by the route table.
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

## Choosing

Pick what to take from the patterns by the piece:

- A film shot or sequence: the anchor and the quality bar set the
  standard to hold the attempt against; the pattern for the piece type
  gives the structure.
- A still: the stills rows and the first-check list.
- Review of any piece: the first-check list (faults the viewer
  named) before the first look at taste.
- Near alternative: imitate the anchor's shots. Wrong; the anchor is
  a bar for quality and reading, not a shot list (and it is another
  maker's work).

## Decision rule

Hold every attempt against the bar and the first-check list. If the
piece fails one named fault, change the layer that caused it
(`fault-causes.md`), not the whole prompt.
