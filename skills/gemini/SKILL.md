---
name: gemini
description: >-
  Shared mastery pack on the Gemini API as the product uses it: Gemini
  Omni Flash video generation, editing and extension (every parameter,
  limit, price, fault and prompt recipe), the Gemini 4 models that watch
  and hear finished film (Carbon, Neon, Hydrogen), Nano Banana pictures,
  the Interactions and Files APIs, quotas, errors, terms on training,
  ownership and watermarking, the Live API, speech and Lyria music,
  long video and audio, SynthID, thinking levels and output limits,
  Arabic and Gulf limits, and what the product's adapters do and do not
  yet support. Load before planning,
  prompting, calling, judging or costing anything that goes through
  Gemini.
---

# Gemini

## What this pack is for

Gemini makes pictures and films here, and no role calls it to read,
judge or decide (`LEDGER.md` 4na, 4nb): those seats are Claude. The
Gemini 4 sections that watch and hear are kept as platform facts for
the measurement of answer engines, not as a seat.

Held by the generation specialist (film and pictures made through
Gemini), the quality reviewer (the viewer that watches and hears) and
the film editor (reading a cut with a viewer). It covers the platform,
checked on Google's own pages and dated in each file. Every volatile
fact carries a source tag; open `sources.md` to check one.

Where Google's documentation is silent the pack says so and names what
must be measured on the first real brief. Nothing here was run against
a live key: recipes are marked `[judgment]` until a real brief proves
them (`omni-faults.md` says how to record the proof).

## Operating principles

1. The model string decides price, limits and behaviour: pin it in the
   call and in the record, never rely on an alias (`platform-map.md`).
2. One call, one charge: a generation is not repeated blindly. Check
   cost, count it as an attempt, and read `errors-and-recovery.md`
   first.
3. Say what you want and also what to leave alone: Omni edits change
   only what the prompt names when told "keep everything else the same"
   (`omni-edit-extend.md`).
4. Omni's default is a short montage. Ask for one continuous shot, or
   write the cuts with times (`omni-prompting.md`).
5. A viewer's answer is evidence, not a verdict: ask for times and
   confidence, and let the stricter of two viewers win
   (`viewer-method.md`).
6. Nothing leaves for Google unless the client's record allows it and
   the key is on the paid tier (`terms-and-rights.md`).
7. The product's estimate is a table; Google's usage fields are the
   truth: record both and flag a difference (`prices-and-quotas.md`).
8. Every generated film and picture carries SynthID and must be
   labelled as the client's rules and the law require
   (`terms-and-rights.md`).
9. One piece for every platform (ledger 4df): generate once at the
   master ratio; other sizes are crops or extensions of that piece,
   not new generations.

## Definition of done

A Gemini job is done when the model string, parameters, estimated and
actual cost, interaction id, and outcome are recorded; the output was
checked against `omni-faults.md` or `viewer-method.md`; and anything a
person must release is marked as waiting.

## Acting alone

- Alone: read documents, estimate cost, write prompts and call sheets,
  ask the viewer to watch a film the client's record lets leave, score
  answers, write fault lists, record usage.
- Prepared for the client to release (release level, LEDGER 4a): any paid
  generation, any edit or extension of a client's own footage, any film or
  picture with a real person's likeness, anything sent to Google that carries a
  client's material, anything public.
- Never: send material to the free tier; send a minor's or an
  identifiable person's image without the client's consent on record;
  repeat a failed paid call more than the attempt budget allows; claim
  a result is compliant, certified or approved; put a key in a prompt,
  a note or a file.

## Router

- [Platform map](platform-map.md): read first, to pick a model and see
  which are current, deprecated or shut down.
- [Interactions API](interactions-api.md): read before writing or
  reviewing any call: request, response, steps, state, streaming.
- [Files API](files-api.md): read when a film or picture is uploaded,
  referenced or downloaded.
- [Omni: generating film](omni-generate.md): read for every parameter,
  mode, range and default of Gemini Omni Flash.
- [Omni: prompting](omni-prompting.md): read when writing a film
  prompt: shots, timing, audio, text, recipes by kind of piece.
- [Omni: editing, extending, references](omni-edit-extend.md): read
  when changing or continuing a film or keeping a character true.
- [Omni: faults and tells](omni-faults.md): read when judging or
  repairing output, and for the record of what was measured.
- [Pictures with Nano Banana](nano-banana.md): read when a still is
  made, edited or used as a first frame or reference.
- [Watching and hearing film](watch-and-hear.md): read when a Gemini 4
  model reads a film: inputs, sampling, tokens, limits, timestamps.
- [Viewer method](viewer-method.md): read when asking questions of a
  film, scoring answers or combining two viewers.
- [Audio, speech and music models](audio-models.md): read when sound is
  made or transcribed through Gemini rather than ElevenLabs.
- [Live API](live-api.md): read when a real-time voice agent, live
  translation or live captions is planned or costed.
- [Speech generation](speech-generation.md): read when a script is voiced
  through Gemini TTS, with voices, formats and cost; never an Arabic
  script (4mn).
- [Music guide](music-guide.md): read when a track is made with Lyria:
  models, limits, prompt recipe, checks before release.
- [Long video and audio](long-media.md): read when a rush, event or
  recording over 5 minutes is read: tokens a second, limits, modes.
- [SynthID](synthid.md): read when asked what the watermark proves, who
  can check it, or what it survives.
- [Thinking and output limits](thinking-and-output.md): read before
  setting `thinking_level` or `max_output_tokens`, and for the settings
  the adapters should send.
- [Prices and quotas](prices-and-quotas.md): read before any paid call,
  for cost sums, tiers, batch, rate limits and caps.
- [Errors and recovery](errors-and-recovery.md): read on any failed,
  blocked, empty or slow call.
- [Terms and rights](terms-and-rights.md): read before sending client
  material, and for training, ownership, watermark and region rules.
- [Arabic and the Gulf](arabic-and-gulf.md): read for the rule that Gemini never
  touches Arabic, and for Gulf dress, places and people.
- [The product's adapters](adapters-today.md): read to see what the
  code calls today and what it cannot yet do.
- [Sources](sources.md): read when a claim needs checking.
