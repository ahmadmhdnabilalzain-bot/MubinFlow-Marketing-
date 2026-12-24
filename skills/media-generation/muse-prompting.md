# Muse Video 2.0: what the maker says and what is only reported

Verified: 2026-12-24

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

Meta's present prompting page holds where it and the older cookbook
disagree. Writers are handed one text, the whole guide
(docs/benchmarks/makers/video-muse.md); this page is for reading.

Read before writing or judging any Muse Video 2.0 request. Facts are
marked: `official` means Meta's own prompting guide or announcement
says it [S17835] [S17836]; `reported` means a third party says it [S17837]
[S17838] and it is a claim until a run of ours shows it. Specs, fields
and prices stay in model-parameters.md; this file adds how to write.
Our own words throughout; no text is copied.

## Writing the prompt

1. Describe only what is seen and heard in this clip. A production
   note ("title card later", "narration here", "trim this") is drawn
   into the picture. official
2. Say what is wanted, not what is not: "in a blue suit", not "not in
   scrubs". Naming an unwanted thing can make it appear. official
3. Tag each reference and say its job: "the man from @Image1", "the
   camera move of @Video1". Tags count from 1 per type, in attach
   order, and are case-sensitive. official
4. Name a subject at first mention as "Maya from @Image1", then by name.
   A bare tag used as a noun is weaker. official
5. One idea per clip. Keep the client's own wording rather than
   rewriting it hard; heavy rewrites make results worse. official
6. Never let the film model invent a speaking voice. A line said on
   screen uses the recorded voice given as the audio reference, quoted
   with the speaker named, once; otherwise it goes off screen.
   (On-screen words are laid on in the edit.)
7. Big motion and fast camera moves cost fine detail; a "static
   camera" on a sprint rarely holds. Match the camera to the action.
   official

## Length

- About 10 s is the sweet spot for quality and following the prompt.
  official
- Up to about 12 s: one take. 13 to 20 s: one take too, but with
  dialogue several clips are safer. Over 20 s: split, each part
  continuing the last. official
- A film is built from short shots cut in the edit (our film method);
  these figures bound one request, not the film. Each shot is its own
  call unless the shot list plans several in one. our rule
- A long single take suits one continuous action with few beats. With
  many beats it drops shots, adds cuts and reorders events. official
- At 20 s or more a jump cut can appear; ask "one continuous shot, no
  cuts" and check. official
- A quick-cut piece at about 1.5 s a shot: about 16 shots or fewer in
  a request; denser ones omit subjects. official
- Do not judge a prompt from one take; vary and look again. official
  Extra takes are a cost: use them for motion transfer and for
  repairing the end of a long clip.

## Sound

- Characters may speak with no dialogue written; say "no speech" when
  none is wanted. "No music" is sometimes ignored; where silence
  matters, replace the track in the edit. official
- Say only the sound limits you need; a prompt packed with bans reads
  worse. official
- A sound cue is placed by time ("at 2.5 s the slate claps once"); the
  exact moment can vary. reported
- Voice from a reference: do not describe the voice in adjectives, the
  model follows the words over the sample; a clean 10 to 12 s clip of
  one speaker; similar voices blend, so one speaker per clip. official
  The sample is a designed or library voice, never a real person's.
- If a source video has off-screen speech, the model may lip-sync it
  onto a person on screen: silence it in the input. official

## People, props and continuity

- Use a multi-angle sheet, not one photo. For facial acting, add
  close-ups of the same face at the expressions needed. official
- Pictures outweigh contradicting text, and a conflicting keyframe can
  override a sheet: repair the pictures first. official
- With 3 or more people check each; above about 12 people faces and
  accessories change; about 15 or more can lose or double a person.
  Keep about 10 or fewer distinct references when detail matters. official
- Give each person a position and an action, or they stand in a row.
  official
- In action, objects vanish from hands and damage resets after a cut:
  name every held prop, state what has changed at the start of each
  shot, split fights and chases into short shots. official
- Darkness tends to be lit up; lock a dark look with a keyframe. official
- A product can change shape within a second; give it its own
  reference and name it in every line it appears. reported

## Realism habits

All reported [S17837]: write how a real phone would film the moment;
let the camera arrive a beat late; let a crowd react at slightly
different moments; keep the product in use, not held up to the lens;
let room noise sit over the speech and keep lines short; leave nothing
to read. Always give a made and checked first frame; redo a weak one before the
clip, since its faults spread. Read the Gemini watching note and the code
figures for hands, faces and product before keeping a take.
For client work add: no one claims a result or says they used the
product (compliance pack).

## Modes

- Edit: say it plainly ("make the jacket red"). Do not stack "preserve
  100 per cent, only change X": it can return a copy. Say "restyle
  @Video1, do not continue it". A swap that looks pasted on: let an
  image model make the person in the footage's light first. official
- Motion transfer: keep the whole body in frame; the prompt can be
  short; the guide says about 4
  takes give most of the gain (official); our limit stays two (4k).
- Previs: keep a piece to about 10 s, hold each shot about 3 s or more,
  and keep words like "render", "mannequin" and "placeholder" out.
  official
- Extend: pass character references on every clip; call the clip being
  extended "the previous video"; start "Hard cut to ..." for a new shot
  or "Continue seamlessly ..." for the same one; prefer fewer, longer
  extensions (each handoff dulls sound and shifts colour). official

## Review

Failure signs for people and movement are in
[performance-failures.md](../video-editing/performance-failures.md).
From the maker: late breakdowns, reversed endings, garbled text, extra
cuts and a missing line are what to look for in the second half of a
long take. Unwanted jump cut: "one continuous shot, no cuts", or
shorter clips. official
