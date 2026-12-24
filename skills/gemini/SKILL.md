---
name: gemini
description: >-
  Shared pack on the Gemini API as the product uses it, for one job: the
  Gemini Flash note that describes a finished film (video notes), with the
  platform facts that job needs: models, the Interactions and Files APIs,
  quotas, errors, terms on training and ownership, long video and audio,
  SynthID, thinking levels and output limits. It makes no pictures and no
  films and judges nothing; it never touches Arabic. Load before
  planning or calling anything that goes through Gemini.
---

# Gemini

## What this pack is for

Gemini is used for one thing: a Gemini Flash note that describes a
finished film, beside figures the code measures (`LEDGER.md` 4nb, 4or). It
makes no pictures (pictures are Nano Banana 3, Flux 3.1 or Muse Image 2
through fal, by kind, 4zm) and no films (film is Muse Video 2.0 or Happy
Wan, 4pa), reads and writes no Arabic (4mn) and judges nothing: every seat
is Claude.

Held by the generation specialist, the quality reviewer and the film
editor, for the notes they read. It covers the platform, checked on
Google's own pages and dated in each file. Every volatile fact carries a
source tag; open `sources.md` to check one.

Where Google's documentation is silent the pack says so and names what
must be measured on the first real brief. Nothing here was run against a
live key: recipes are marked `[judgment]` until a real brief proves them.

## Operating principles

1. The model string decides limits and behaviour: pin it in the call and
   in the record, never rely on an alias (`platform-map.md`).
2. One call, one charge: a call is not repeated blindly. The code holds
   the cost and returns an estimate; read `errors-and-recovery.md` first.
3. A viewer's answer is evidence, not a verdict: ask for times and
   confidence, and let the stricter of two viewers win
   (`viewer-method.md`).
4. Nothing leaves for Google unless the client's record allows it and
   the key is on the paid tier (`terms-and-rights.md`).
5. Google's usage fields are the truth; record them and flag a difference
   from the code's estimate.
6. Every film and picture the product makes carries a provenance mark
   where the maker adds one, and must be labelled as the client's rules
   and the law require (`terms-and-rights.md`, `synthid.md`).

## Definition of done

A Gemini job is done when the model string, parameters, usage, interaction
id and outcome are recorded; the note was read against `viewer-method.md`;
and anything a person must release is marked as waiting.

## Acting alone

- Alone: read documents, write prompts and call sheets for a note, ask
  the viewer to describe a film the client's record lets leave, score
  answers, record usage.
- Prepared for the client to release: anything sent to Google that
  carries a client's material, anything public.
- Never: send material to the free tier; send a minor's or an
  identifiable person's image without the client's consent on record;
  give Gemini Arabic, a picture, a film or a judgement; claim a
  result is compliant, certified or approved; put a key in a prompt, a
  note or a file.

## Router

- [Platform map](platform-map.md): read first, to pick a model and see
  which are current, deprecated or shut down.
- [Interactions API](interactions-api.md): read before writing or
  reviewing any call: request, response, steps, state, streaming.
- [Files API](files-api.md): read when a film is uploaded, referenced or
  downloaded.
- [Video note recipe](note-recipe.md): read before asking for a note;
  [figures in code](figures-in-code.md): what the code measures;
  [reference notes](reference-notes.md): when a note is made;
  [boundaries](boundaries.md): what Gemini is not used for.
- [Watching and hearing film](watch-and-hear.md): read when a Gemini
  model reads a film: inputs, sampling, tokens, limits, timestamps.
- [Viewer method](viewer-method.md): read when asking questions of a
  film, scoring answers or combining two viewers.
- [Long video and audio](long-media.md): read when a rush, event or
  recording over 5 minutes is read: tokens a second, limits, modes.
- [SynthID](synthid.md): read when asked what the watermark proves, who
  can check it, or what it survives.
- [Thinking and output limits](thinking-and-output.md): read before
  setting `thinking_level` or `max_output_tokens`.
- [Errors and recovery](errors-and-recovery.md): read on any failed,
  blocked, empty or slow call.
- [Terms and rights](terms-and-rights.md): read before sending client
  material, and for training, ownership, watermark and region rules.
- [Sources](sources.md): read when a claim needs checking.
