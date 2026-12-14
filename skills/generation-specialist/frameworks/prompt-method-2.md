# Prompt method (2 of 2): grammar, dialect, check

Verified: 2026-12-10

Continues [part 1](prompt-method.md) (intent, beats, shot spec). Sample
rows are cited by file and number in `docs/benchmarks/higgsfield/`;
support and contradictions per rule are in
[the evidence](prompt-method-evidence.md).

## Layer 4: grammar

Grammar turns one spec into words any model reads well. It is the same
for every family; it never names a field or a setting of one model.

1. **Rule 4.1: order the clauses by what the model must settle first.**
   Format and look; subject and what holds; action with cause; camera
   start, move, end; light; sound; end state; exclusions. Why: models
   weight what comes first and what comes last; the anchor opens with
   a plan and closes with sound and exclusions
   (`sample-patterns.md`); labelled blocks beat one paragraph
   (`higgsfield-recipe-seedance.md`).
2. **Rule 4.2: one move per shot, said plainly.** "Slow push-in from
   medium to tight on the lid", never "dynamic, cinematic". Why: a
   genre word makes a camera the prompt did not ask for
   (`fault-catalogue.md` fault 24). Say if the lens zooms or the
   camera travels.
3. **Rule 4.3: concrete nouns for parts.** "Brick-red helmet, smoked
   visor", "limestone pillar about five metres high" (P01,
   `samples-pictures.md`). Why: an adjective is read many ways; a
   part is drawn one way.
4. **Rule 4.4: measured quantities.** Metres, millimetres, seconds,
   hex codes, a count of beats. P01 gives a height in metres and a
   lens feel; OT06 gives cuts "exactly every 2 seconds"
   (`samples-other-video-2.md`). Never a count of small things
   ("six dates"); one or an unfixed few (fault 10).
5. **Rule 4.5: write a cause chain, not a list.** "She tips beans in;
   they rattle; dust lifts in the window light." Why: order of words
   is order of events (rule 2.2).
6. **Rule 4.6: state the end.** The last frame, and a hold of half to
   one second where the editor will cut. Why: a state is the only
   stop the model has.
7. **Rule 4.7: say what holds, once per shot that shows it.** Repeat
   the same words for the same part (HA01, `samples-happy-wan.md`,
   repeats dress, tattoos and nails in every shot). Why: repetition
   pins identity better than a longer first description.
   [to test, rule unchanged] LearnPrompt (`summary-rp1.md`) says to
   state identity words once per clip plus one whole-clip line. We keep
   "repeat per shot" until a paired run shows which holds a face
   better; do not switch on the repository's word.
8. **Rule 4.8: edits say what stays, then the one change.** "Keep
   everything exactly the same; change only the outfit" (P35,
   `samples-pictures-4.md`). Why: an edit with no lock redraws the
   frame. Rows: a lock alone did not lower identity faults (25 per
   cent either way); the strong edits pair it with references and
   the right tool (VI11 to VI15, P35, P36); VI10 failed outright.
9. **Rule 4.9: sound goes inside the beat.** A cue per cut (SE01,
   OT06); a pairing of each camera move with its sound (the FLUX
   row, `samples-other-video-3.md`).
10. **Rule 4.10: length by need.** One line per spec field; length
    follows the number of shots and parts. Do not pad. The rows do
    not show length causing faults: faults per clip rise with clip
    length, and per second of clip longer prompts show fewer faults
    ([evidence](prompt-method-evidence.md)).

### What never to write

- Genre or quality words standing in for a field: "cinematic",
  "epic", "stunning", "8K masterpiece". Beside fields the word is
  harmless (28 rows use it; same faults); the harm is a missing field.
- A request for words, logos, signs or Arabic lettering from a model.
- A count of crowds or small objects.
- "No" lists as the only control: say what is present first; the
  exclusions close the prompt, short.
- Two moves, two arcs or two lights in one shot.
- An adjective where a measure or a part exists.
- A ratio only in words (the field sets it; `sample-patterns.md`).
- Claims: "award-winning", "certified", "compliant".
- Filler with no checkable effect, each with its reason: "beautiful",
  "stunning" (no part to draw); "dynamic", "epic" (a camera nobody
  asked for); "natural", "realistic" (the model's default, so no
  change); "high quality" (a setting, not a word); "perfect" (no
  test). Replace with a part, a measure or a cause. [to test] the
  list's effect on our own samples (RP4).

### Grammar across media

- Pictures: clauses 1, 3, 4, then light, frame space, exclusions; no
  camera move, so rule 4.2 becomes "one lens, one height".
- Film: all rules; rules 4.2, 4.5, 4.6 carry the load.
- Motion graphics: nouns are layout parts and easings; time is in
  frames or seconds; type is placed in code.
- Sound: the order is voice (who, age, register, pace, accent),
  space (room, distance), bed, effects with cause, end silence;
  the line in quotes, with its language and dialect.

## Layer 5: dialect

Dialect holds only what differs by family. Everything else is the
grammar. If a dialect entry restates a grammar rule, delete it.

- Seedance 2.5: `mode`, role fields for references, time-coded
  blocks, to 30 s ([recipe](higgsfield-recipe-seedance.md)).
- Happy Wan: `duration` to 45 s, 50 images, ratio in the field not in
  words ([recipe](higgsfield-recipe-happy-wan.md)).
- Cinema Studio: the look comes from id controls; the prompt carries
  action, references, sound
  ([recipe](higgsfield-recipe-cinema-kling.md)).
- Kling 3 and 4: ordered keyframes, first and last frame, element ids
  (same recipe).
- MiniMax H3, MAGI-2, Veo 3.1: shot windows, a palette lock line,
  `seed` and `enhance_prompt`; Veo takes 4, 6 or 8 s
  ([recipe](higgsfield-recipe-other-video.md)).
- GPT Image 2.6, Seedream, Nano Banana, Soul: `quality`, `resolution`,
  edit locks, placement words, ratio tag
  ([recipe](higgsfield-recipe-pictures.md)).

For each family keep four lists, in the recipe file: field names,
limits (words, seconds, references), reference syntax (an `@Image 1`
tag, a role field, "exactly like image reference 3"), and what it
ignores (a ratio in words; a style word beside a control that sets
it). Add the known faults. Where two sources disagree on a limit, keep
the narrower; no test clip is paid for it [judgment].

A new or unseen model: write the spec and grammar first; read the
maker's guide for field names and limits only; no test clip.

## Layer 6: check

Run in this order, all free before any spend.

1. **Lint the words.** Does each shot hold one action, one move, a
   start and end framing, a light, an end state? Is sound named? Any
   word from the "never" list? Any count of small things? Is every
   part repeated where it shows?
2. **Lint against the intent.** Read layer 1; does each beat serve it?
3. **Pre-spend checks.** [Before submit](../checklists/before-submit.md):
   references have roles, settings are set in fields, estimate within
   the plan, consent on file, three accept rows
   ([accept rows](accept-rows.md)).
4. **After a take: name the fault, then the layer.** Never "reword and
   retry". Use the [fault catalogue](fault-catalogue.md):

   - Face or product drifts (faults 6, 2): layer 3 holds and refs;
     layer 4 repeat the parts; a shorter clip.
   - Hands, bodies wrong (1, 4): layer 3 framing and action; change
     the shot.
   - Physics, floaty (12, 11): layer 2 cause; layer 3 smaller, slower.
   - Light changes (14): layer 3, one light, the same words each shot.
   - Words garbled (8): layer 3 limits; remove the words; composite.
   - Timing off, beat dropped (19, 20): layer 2, one arc; cut in the
     edit.
   - Camera not asked for (24): layer 4, drop genre words, name it.
   - Ratio or length ignored: layer 5, set the field.
   - Stray sound, bad lip sync (22, 23): layer 3 sound; layer 5 audio
     fields; voice first.

   Change one layer; never the same prompt twice; never a third try
   without the operator (`SKILL.md`).

5. **Sequence check, for a piece of two or more clips.** Answer yes
   or no with evidence from the clips: does the viewer's state change
   in every shot (they know, feel or see something new)? Does the
   sound change at every boundary? Does each join follow the join
   rule chosen in layer 2? Does the lead colour and light hold? One
   "no" means redo that shot, not the sequence (RP4).

Where fix layers disagree with a recipe's older advice, the method
wins and the recipe is reworked.

## Borrowing a look from a reference film

Taking a look from someone else's film is allowed; copying it is not
(see [prompt reverse](prompt-reverse.md)). Two cautions from
`scores-hs-method.md` HS6:

- **Physics suits scale.** A giant mech film runs on heavy, slow,
  large-scale physics. A property or product film runs on light,
  glass, and people at human scale. Borrow the structure (plan block,
  scale by known objects, parts, cuts, sound), then write the new
  film's own physics from its own subject.
- **No implied endorsement.** Nothing in the prompt, caption or
  pitch suggests the original creator made, approved or backs our
  piece; no name, title or signature of theirs appears. Write our own
  prompt in the same structure, never the other film's words.

## Where samples disagree

- Short title prompt, mark 9.2 (CI01, `samples-cinema-kling.md`)
  against long plans at 9 (SE01, HA01). The method writes the plan,
  because only a plan can be checked and redone by shot.
- The marks are strict and clustered (4 to 7 typical; the file
  headers say so), so a 9 against an 8.5 means little. Use faults and
  held lines.
- Rule 4.10 against the anchor's 1,500 words: both hold; length is
  the number of spec fields, not words. The older faults-by-length
  figure in `sample-patterns.md` is not borne out on all 216 rows.
- Seedance and seconds: one repository says the model ignores seconds
  written in the text; another says beats land about two seconds late
  in one run (`summary-rp1.md`). Both [to test]. Our beats timing in
  [film prompt anatomy](film-prompt-anatomy.md) is unchanged.
- Hand faults in stills: the older note says nearly half; the rows
  show 14 of 61 and 3 of 18 (hands and fingers alone, 10 of 61).

## Choosing

Pick the layer to work on by what the model is doing wrong:

- It ignores a field: grammar (layer 4); reorder, label, shorten.
- It reads a word differently from the next model: dialect (layer 5);
  write per family, never one prompt for all.
- You cannot tell if a prompt is ready: layer 6, the lint and the
  pre-spend checks, before any paid attempt.
- You want a client's look: the borrowing section; take the structure,
  never the frames.
- Two samples disagree: the disagreement section; test one asset.
- Near alternative: lengthen the prompt. Rarely helps; the model
  weights the start and the labelled blocks.

## Decision rule

Run the layer 6 check on every prompt before paying. A prompt that
fails the lint is rewritten, not submitted.
