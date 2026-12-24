# Playbook: film from words

Verified: 2026-12-06

## Trigger

An asset of kind `film-from-words`: no still can exist, because the scene
is a movement or a place no picture of the client holds (a journey, an
establishing shot of a city morning, a mood sequence), and the production
plan marks it generated. Prefer film from a still wherever a still can
exist; film from words leaves all the look to the model [judgment].
It is one shot inside a prepared film, never a film from a prompt alone:
the prepared list and a complete guide record are on file first ([film
method](../../media-generation/film-method.md), 5ax, 5aw).

## Inputs

`production-plan` row, `video-brief`, `brand-guidelines`, a style board
(see [reference roles](../frameworks/reference-roles.md)), the film
editor's note on length and cut. Structure: [film prompt
anatomy](../frameworks/prompt-method.md).

## Steps

1. Test the premise: can a still exist? If a still of the scene can be made
   and accepted in one attempt, make it and use [film from a
   still](film-from-a-still.md). Done when the answer is written in `why`.
2. Count the beats the clip must hold. One beat is 2 to 3 seconds; keep to
   one dominant action arc [judgment]. Done when beats × 2.5 gives the
   duration, at least 4 and at most 15 unless stages are used.
3. Write the five layers: shot, subject, action, light, audio; the shot
   first [judgment]. Done when each layer is one clause with no word the models
   mishandle (see [fault catalogue](../frameworks/fault-catalogue.md)).
4. For more than 15 seconds or more than two beats, use stages: initial
   state, one primary event, end state for each, then the consistency block
   [judgment]. Done when each stage's end state is something a reviewer can see.
5. If the subject recurs in other shots, do not generate it from words
   again: attach it by reference (reference to video) [judgment]. Done when
   no recurring subject is described afresh in two assets.
6. Set the aspect ratio as a field (text to video has one; default 16:9, so
   set 9:16) [judgment]. Done when the field is set; a vertical piece with a
   16:9 default is the commonest first-attempt loss.
7. Add the audio line and the exclusions: no subtitles, no text, no music
   when a music bed is added later [judgment].
8. No Flash or cheaper model (`LEDGER.md` 4db): settle the camera move
   and the composition in the prompt and the storyboard still; a hard
   movement gets one cheap test take in the same model (5ax). Then one
   call a shot, two paid takes at most.
9. Write accept rows: the one arc happens in order; the count of people
   or objects is as written; no text appears; the end state is reached;
   no hands or faces in a state the catalogue lists; sound as asked.

## Choosing

- Single arc, 2 to 6 beats of 2 to 3 seconds: one prompt of five
  layers.
- Over 15 seconds or over two beats: stages, each with an end state a
  reviewer can see.
- A recurring subject: attach it by reference; never describe it afresh.
- Near alternative: film from a still; try it first, since it leaves
  less of the look to the model.

## Decision points

- A person must appear: a close face is fine when it reads as real (an
  uncanny one is refused); keep them small, from behind or a silhouette
  where the story asks. A real person needs their own photograph and
  consent on file
  ([people and consent](people-and-consent.md)).
- A landmark must be recognised: generated look-alikes are generic; use the
  client's own photograph as a still or reference [judgment].
- A crowd: three figures or fewer, or backs and silhouettes [judgment].
- A long scene: generate beats as separate assets and let the editor join
  them; one 30-second prompt multiplies the risks of every beat [judgment].

## Quality gate

Aspect ratio field set; one arc per clip; every stage with an end state;
audio decision made; the movement test is the only trial (5ax).

## Output

The asset row with `kind: film-from-words`, `promptData` as the layers or
stages, `settings` including the ratio and the audio flag.

## Failure modes

- The default 16:9 left in place for a 9:16 piece [judgment].
- A prompt that stacks three arcs: the model compresses one; the reviewer
  sees a missing beat.
- Time ranges treated as cut points: they are budgets, not frames [judgment].
- A recurring character described twice: two different people appear.
- Brand colours and names in the prompt: colours drift, names are not
  rendered; fix in the grade and the renderer [judgment].

## Effort

Thirty minutes an asset; more when the film is staged.
