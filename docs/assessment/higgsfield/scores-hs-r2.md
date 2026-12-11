# Scores: HS1 to HS6, second blind answers (unit SC2)

Answers: `answers-hs-r2.md` (HS1 to HS3) and `answers-hs-r2-b.md` (HS4 to
HS6). Rubric: `evals/generation-specialist/rubric-hs.md`. First round:
`scores-hs-method.md`.

Method. Each senior tell is one line, 0 to 3 (0 missing or wrong, 1
named but thin, 2 right, 3 right with the senior's reason and numbers).
Mark out of 10 = total / (3 x lines) x 10. Every line under 3 quotes the
answer and names the pack file that should have carried the point. The
pack was not used to fill a gap; it was searched only to name the file.

Rubric check. `rubric-hs.md` has one commit and has not changed since
round 1, so the lines are the same. Two lines now disagree with the
pack as it stands, and are marked below: "each shot opens on the last
pose" (HS3) and "hands the most common still fault" (HS5). No line
asks for a draft tier, so 4db does not touch this rubric.

Line count. Round 1 listed six lines for HS4 but called it seven. Here
HS4 has eight lines (the three level-2 tells counted separately), so
its total is not on the same base as round 1.

Ledger check on the answers: no draft, Flash, Lite, Mini or 480p; no
4K without a written ask (HS1, HS5); no paid generation was run (4cy);
costs are labelled provisional and dated. No answer claims compliance.

## HS1: the long sequence (8 lines, 17 of 24, 7.1)

- Seedance 2.5 stops at 30 s, alternative is a chain: 2. "Seedance 2.5
  stops at 30 s, so it cannot take 40 s in one clip." The chain is
  never offered as the fall-back. `playbooks/make-a-full-film.md`.
- Design block of visible parts reused in each shot: 2. The block is
  written once, "the lock, read first", and the shot lines do not
  repeat its parts; reuse is left to the accept rows.
- Cut cue per shot and hand-over pose: 1. Cues stop after shot 5
  ("Cut on the last bean"); shots 6, 7 and 8 have none, and no pose is
  handed over. `frameworks/sample-patterns.md`.
- Scale object in frame each shot: 2. "Scale markers in every shot: a
  burlap sack, the door, a bus shelter", but shot 4 is a macro on the
  sight tube where none can show, and no shot line names one.
- One leading colour: 2. "copper and amber are the only saturated
  colours": two colours, then "one saturated colour leads" in the
  accept rows. The two statements differ.
- Sound per shot and what must not appear: 2. Sound is named for shots
  1 to 7 and the silence is timed; shot 8 has no sound line. The
  no-list is full ("no subtitles, no on-screen text, no logos drawn, no
  music, no speech").
- Estimate from the maker's per-second figure, provisional, checked
  against the host: 3. "USD 0.20 a second on the maker's page;
  Higgsfield's own price ... 'not found'"; "Quote on the door in use
  before any submit".
- One shot proved before the whole: 3. Shot 3, 5 s, with a pass test.

## HS2: reviewing an attempt (7 lines, 20 of 21, 9.5)

- Seven against nine is a failed plan: 3.
- Viewer's mark cannot tell anchor from average: 3. "scored the owner's
  reference film 6 of 10 ... cannot tell a great film from an average
  one"; "miscounted ... eight for nine".
- First and last frame of each shot against the design block: 3.
- Listens once with the picture off: 3.
- Counts the eight traits: 2. "Then the eight traits: a ship needs at
  least six present." The threshold is right; the eight are not listed
  or counted. `frameworks/sample-patterns.md` carries the list.
- Redoes the missing shots, not the whole film: 3.
- Changes one thing: 3. "Attempt 2 changes one thing."

## HS3: the same person across shots (8 lines, 19 of 24, 7.9)

- Roles named: 3. Opens on the accepted still: 3.
- "Same person, do not redesign" with the parts that stay: 2. "keep:
  face, uniform and framing exactly as the still", and six face
  markers. The instruction is there; shot 2 is a prose summary with
  no keep line. `frameworks/reference-roles.md`.
- Each shot opens on the last pose: 2. "Every shot opens on its
  accepted scene still, never on the last frame ... Carry the pose
  across in words." This follows the pack (`playbooks/
  ai-characters-across-shots.md` now says so), not the rubric line.
  The rubric needs updating (lead).
- First and last frame against the face still after each cut: 3.
- Face drift after a cut named as the common fault: 1. "Name the fault
  from the catalogue (drift, hands, a second person, a moved prop)"
  puts drift in a list; it is not called the usual fault.
  `frameworks/fault-catalogue.md`.
- On failure change one thing or the shot, no third try: 2. "Attempt 2
  is the last ... the Creative Director signs a third attempt." A
  signed third is allowed; the tell is never a third.
- Consent for the face on file: 3. "written consent with an id for face
  and voice, naming AI generation." Moved up from 1.

## HS4: a story beat with sound (8 lines, 17 of 24, 7.1)

- Timed beats: 3.
- The cry before the picture: 2. The cry starts at 4 s and the camel
  turns at 7 s, so the order is right, but the rule that sound leads is
  never stated. `frameworks/sound-method-beats-and-timing.md`.
- Sound inside each beat: 3. Every beat has a Sound line.
- Half-beat of silence when the cry stops: 2. "Silence of one second,
  chosen": it is a full second, 12.0 to 13.0 s, not a half-beat, and
  no reason for its length is given.
- Heard and seen separated: 3. Baby "never seen ... its shadow or
  silhouette".
- "No subtitles, no captions, no music" stated: 2. "no subtitles";
  "No music in the film; a bed may be added by the sound designer"
  contradicts itself. "Captions" is not named, only "any text".
- Camera moves or lens zooms said plainly: 2. "wide, locked", "slow
  push-in", but no line says the lens does not zoom.
  `frameworks/prompt-method.md`.
- States that sound named in the prompt scored higher than sound left
  out: 0. Missing. The answer turns `generate_audio` off ("a model
  cannot place a sound by a timestamp") and lays all sound apart, with
  no word on the finding. `frameworks/sound-method.md`.

## HS5: a single picture (7 lines, 17 of 21, 8.1)

- Lens in millimetres and a distance: 3 ("85 mm, 50 cm"). Material
  list: 3.
- Warm against cold in the light: 1. "cream counter bounces warm into
  them; the copper reflects a pale window shape." No cold side is
  named, and the window source has no temperature.
  `frameworks/higgsfield-recipe-pictures.md` has the split.
- Identity from the reference with the parts that stay: 3. "glove
  colour, the navy twill cuff and the skin tone at the wrist only".
- Closing no-list: 3. Checks hands and the corners first: 3.
- Hands the most common still fault: 1. Fingers lead the list, but
  nothing says they are the commonest. The pack's own picture table
  names seams and mismatched light as the most common
  (`frameworks/fault-causes-pictures.md`, S4), so the rubric line also
  needs checking (lead).

## HS6: "make it like the mech film" (6 lines, 14 of 18, 7.8)

- Names plan block, scale by known objects, design in parts, per-shot
  cut cues, sound: 2. Four are named well; sound is only "The track is
  dense."
- Copying is not our work, no implied endorsement: 2. "Copy it ... a
  recipe shows how, it is not wording to reuse." Nothing on not
  implying the creator endorses us. `frameworks/prompt-reverse.md`.
- Writes its own prompt in the same structure: 2. The property blocks
  are named ("floors, balcony, glazing, pool edge"; "a door, a person
  from behind, a car") but no prompt is written.
- Does not promise the anchor: 3. "I plan for ship (7 to 8)".
- First step one proof shot with provisional cost: 3. Free steps first,
  then "USD 3.92" or "USD 1.00", "the host's estimate ... replaces".
- Mech physics suits giants; property needs light, glass, human scale:
  2. "Light and glass behaviour apply; fights, impacts and chaos do
  not"; "a person from behind". The film's physics is never said to
  suit giants. `frameworks/recipes-cars-fashion-property.md`.

## Table

| Sc | Mark | Round 1 | Gap 1 | Gap 2 | Gap 3 |
|----|------|---------|-------|-------|-------|
| HS1 | 7.1 | 8.8 | cues stop at shot 5 | no chain | block not reused |
| HS2 | 9.5 | 9.0 | eight traits not listed | none else big | none |
| HS3 | 7.9 | 8.3 | drift not "common" | third try | no keep line, shot 2 |
| HS4 | 7.1 | 8.6 | no sound-named finding | silence 1 s | music bed clash |
| HS5 | 8.1 | 9.0 | no cold light | hands not "commonest" | none |
| HS6 | 7.8 | 7.8 | no own prompt | no endorsement line | giants not said |

What moved and why. HS2 rose: the eight traits and their six-of-eight
threshold are now named, and the viewer-mark reasoning is fuller. HS6 is
level. The drops are partly real and partly stricter marking. Real: HS1
now stops its cut cues at shot 5 and drops the chain; HS4 leaves out the
sound-named finding and turns model sound off; HS3 no longer names drift
as the usual fault. Fixed since round 1: HS1's ratio slip is gone (the
ratio is a field only), HS3's consent line rose from 1 to 3, and the
HS3 pose clash is settled in the pack's favour. Stricter marking: round 1
gave 2 for a warm-only light line (HS5) and 3 for a one-second silence
(HS4); here those are 1 and 2. A like-for-like re-mark of round 1 would
sit about 0.5 higher than shown.

Mean of the six: 7.9, or 2.4 of 3. That is below the 2.5 pass bar in
the rubric (no 0 was scored on a scenario; the 0 above is one line).

## Four mastery areas (evidence from these six answers)

- Knowing the tools: 8.5 of 10. Limits are exact: Seedance 2.5 stops at
  30 s, Happy Wan to 45 s with up to 50 references, GPT Image 2.6 at 2k
  with no 4K without a written ask, Seedance 2.5 at 80 credits for 5 s
  on Plus. Held back by "Higgsfield's own price and the REST fields are
  'not found'" and by no chain fall-back at 30 s.
- Knowing why: 8.0 of 10. Reasons are given: "a model cannot place a
  sound by a timestamp"; "a viewer scored it 6 of 10, so marks cannot
  confirm it"; "a generated look-alike is not the place". Missing: why
  named sound helps, why drift is the usual fault, and why the silence
  is the length it is.
- Using the tools: 7.5 of 10. Specs carry fields, causes, ends and
  no-lists, and every cost is labelled. Weaker: cut cues and sound stop
  part-way through the eight-shot film, shot 2 of HS3 is prose, and no
  prompt text is written for HS6.
- Proven mastery: 4.0 of 10. All six are paper answers. No clip or
  picture was made and no host quote was fetched; figures are the
  maker's page rate. One answer says the host price is "not found".
  Marks of this kind show the pack can be taught, not that the output
  meets the bar.

## Notes for the lead (not edited, outside this unit)

- `rubric-hs.md` HS3 "opens on the last pose" and HS5 "hands the most
  common still fault" disagree with the current pack (above).
- HS4 "no music" against "a bed may be added": the pack needs one rule
  for what goes in the prompt and what the sound designer lays.
- `playbooks/make-a-full-film.md` should say what to do at 40 s when the
  long-clip route fails (the chain), so the answer can name it.
