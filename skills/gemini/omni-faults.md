# Omni: faults, tells and the measurement log

Verified: 2026-12-14. Platform statements are tagged [S1]. The tells
below are `[judgment]` from general practice with generated film: Google
publishes no list of faults, so the first real briefs must supply the
measurements (the log at the end).

## Documented limits that look like faults

- Default output is a short montage with several shots; a "single
  continuous shot" request is needed to avoid cuts [S1].
- Other languages than English "have not been evaluated" [S1].
- A reference video's sound is ignored; audio references are not accepted
  [S1].
- Edits can change what you did not name if the prompt is long [S1].
- Extension edits some of the last frames to join the clip [S1].
- A duration set in `response_format` overrides the prompt [S1].
- 1080p and 4K are upscaled; they are not new detail [S1].

## Cheap tells to check, in order of cost [judgment]

1. Measure first (free): `ffprobe` for width, height, frame rate (expect
   24), duration against the request, audio stream present and its
   channel count; black or frozen frames (`blackdetect`, `freezedetect`);
   loudness with `ebur128`; scene cuts with the scene-change score and
   compare the count with the prompt.
2. Look at the first and last frame: the first frame is the hook; the
   last is where the model runs out of idea and drifts.
3. Hands, fingers, teeth, eyes, ears; objects that change count between
   frames; liquids that do not obey gravity; steam that loops.
4. Text and logos: spelling, spacing, a label that changes shape; any
   Arabic (`arabic-and-gulf.md`).
5. Physics: shadows that disagree with the light; reflections that do
   not match; contact where a hand meets an object.
6. Audio: footsteps against feet, mouth against voice, music that cuts
   hard at the end, ambience that loops, a voice with a different
   accent than the brief.
7. Identity drift across turns of an edit or extension, and between
   separate generations meant to match.
8. Brand: product proportions, colour accuracy and label fidelity
   against the real product photograph.

## When the result is poor, check first

1. Was the prompt one paragraph with a single scene instruction and
   named sound? (`omni-prompting.md`)
2. Was the image sharp, high resolution, and at the target ratio?
3. Was an edit asked with a short instruction and "keep everything else
   the same"?
4. Was a `task` field forcing a mode the prompt did not need? [S1]
5. Was the language English?
Then change one parameter and record it.

## Accept rows (what the Quality Reviewer agent passes before a client sees it)

- Facts and claims: nothing on screen claims a result, price or date not
  in the brief.
- Likeness: no real person without consent.
- Product: shape, colour, label match the real product.
- Text: spelled right, readable on a phone, in the safe area.
- Sound: no unlicensed song lyric or imitation of a known voice.
- Labelling: the client's AI-content label is applied.
- Technical: 24 fps, requested duration, audio on, no black frames.

## Measurement log (fill on the first briefs)

Each row: date, model, prompt id, duration, resolution, seconds to
render, cost by usage, measured pixels, fps, loudness, faults found.
Open questions to close, each with a dated answer:

1. Pixel size of each tier and of 9:16.
2. Typical render time at 5, 10 and 15 s, at 720p and 1080p.
3. Does Arabic text or speech work, in what accent?
4. Is the file's loudness near a broadcast target or too hot?
5. How many shots appear when "no cuts" is omitted?
6. How well does a product label survive image-to-video?
7. How much drift appears after the third edit turn?

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Choosing

- First check on a fresh film: the free measurements, then first and
  last frame, before any listening; most rejects fail on those.
- A fault that repeats across takes (a label, a hand): change the
  prompt or the reference, not the seed; seeds do not fix a pattern.
- A fault in one region of a good film: edit turn with "keep
  everything else the same" if the film is still in its thread;
  otherwise cut around it.
- A fault in Arabic text or speech: do not retry; lay real Arabic on
  in the edit (`arabic-and-gulf.md`), since Google has not evaluated
  other languages [S1].
- Stop and escalate after two named-cause takes (4dt): a third blind
  take is the habit, not the method [judgment].

## Traps

Re-read 2026-12-14 [S17418]:

- Two frames and a duration over 10 seconds: invalid argument error.
- Extension uses only the last 10 seconds; a character who left
  earlier must be named again in the prompt.
- Extension appends only; no prepending or middle edits.
- Editing images with minors is blocked in the EEA, Switzerland and
  the UK; certain recognisable people are not supported.
- An uploaded video to edit must be 15 seconds or less.
