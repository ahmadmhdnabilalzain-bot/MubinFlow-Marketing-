# Saying performance in a prompt: Muse Video 2.0 and Happy Wan

Verified: 2026-12-21

Read when writing or reviewing the performance and action lines of a
shot request. The builder (`buildPrompt`, the film grammar) writes the
shot order, the time windows, the holds and the guardrails; this file
says what goes into the subject, action, cause and end-state fields of
the shot, and what the builder's check flags when they are empty.

## Two models, one habit

Both makers' guides ask for what the camera sees and hears, in plain
words: subject, setting, action, then camera, sound, light and style;
one camera move per shot; each person placed in the frame; positive
wording (say what is there, not what is not). Muse Video 2.0 does best
near 10 seconds with beats of 3 to 6 seconds and a hard cut between
them [S17832]. Happy Wan is strongest at camera, physics and action
and weakest on small detail in hands and objects; it writes a shot per
time window [S17831].

The builder owns the numbers: do not type time ranges into an action
field; give each shot `seconds` and the builder writes the window.

## The performance line

Put in the shot's `action` a chain of three to five visible steps, in
the order they happen, and in `cause` the trigger:

- Weak: "a happy customer holds the product".
- Strong: "she lifts the lid, her eyes widen a little, then crinkle as a
  small smile starts at one corner; one slow breath out; she nods".
  Cause: "the scent of cardamom reaches her".
- Put the gaze target and the blink in: "eyes on the tin, a slow blink
  as she smiles, never at the camera".
- End state: "ends on her smile, tin held at chest height, eyes lifted".

Per emotion, take the cues of `performance-faces.md`. At most one
emotion arc per clip, at most two steps up the ladder.

## The action line

State the four beats in plain words in `action`, one move per shot:

"He crouches and swings his arms back, springs off the mat, the ball
leaves his boot, his leg follows through, he lands on both feet and
steadies." Cause: "the whistle". End state: "balanced, facing the net".

- Say the weight and the surface: "on a sand-coloured gym mat".
- Say the speed in words: "at real speed"; avoid "slow motion" unless it
  is a planned effect (the builder's guardrail forbids floaty slow
  motion).
- Do not ask for fast camera moves: the builder flags them.
- Lock the identity: repeat the same two or three visible features of
  the person in every shot (`holds`), as faces drift after a cut.

## What Meta adds for Muse (official)

Facial acting in close-up needs expression close-ups of the same face in
the reference sheet; pictures outweigh contradicting words; name each
held prop and restate changes per shot; split fights and chases into
short shots. Detail: media-generation `muse-prompting.md`.

## Which model for which job

Starting points only; the per-shot results decide, else one small costed
test.

- Muse Video 2.0: talking performance and small, calm face acting at
  720p; beats of 3 to 6 s; 4 s is the floor.
- Happy Wan: sport, dance, product stunts, wide physics, natural
  elements; 1080p; 2 s is the floor. For a close face it can drift:
  repeat the face line in each shot or start from the reference image.

## Sound for performance

Name the body sounds you need and leave the rest: "her breath, a soft
fabric rustle, a quiet shop". For action: "sneakers on a mat, the thud
of the ball, a short cheer". Add "no music" when the music is laid in
the edit. No spoken client words inside a clip (the pack rule).

## What the builder flags (review checks)

`fault-performance-cues`: a shot with a person and a feeling word but
no gaze, breath, eye, brow, mouth or jaw cue, or only one cue.
`fault-action-beats`: a shot with a body or product action word and
fewer than two of the beats (anticipation, contact, follow-through,
recovery). Both are warnings, shown with the prompt, not refusals.
