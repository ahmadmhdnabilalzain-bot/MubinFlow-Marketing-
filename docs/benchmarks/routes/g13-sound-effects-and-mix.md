# Sound effects and the final mix

Note (2026-12-24): dated study. No generated music goes into a client piece
until the plan that covers agency use is in place.

Verdict: **Route found**

Gap code: G13 (`capability-gaps-2.md`). No media was generated for this note:
every fact comes from free reads, dated 2026-12-10. People in a piece are AI
characters, never a named real person (LEDGER 4cq).

## Route

- Tool: ElevenLabs sound effects (USD 0.12 a minute), cut by the film-editor;
  loudness set with ffmpeg `loudnorm` on the final mix.
- Inputs from the client: none. We need the cut (picture lock) first.
1. List every moment needing a sound: hits, whooshes, risers, ambience.
   Describe each in one line.
2. Generate each effect at 0.5 to 3 s; keep two takes.
3. Place on the beat grid of the music bed (G14 route); duck the bed under
effects and narration.
4. Measure: integrated loudness about -14 LUFS for Instagram, true peak -1
dBTP; fix with `loudnorm` two-pass and re-measure.
- Limit: none for the effects themselves. A first mixed cut has not been run
  here; the proof plan PT05 is the confirmation.

## Evidence

- `skills/elevenlabs/sound-effects.md` and `pricing-and-quotas.md` (USD 0.12 a
  minute, verified 2026-12-10).
- ElevenLabs lists sound effects and a music model in its model catalogue; the
  free list of models was read on 2026-12-10 and shows the Eleven v4 family
  and voice changer.

## Samples viewed (2026-12-10)

- Each sample was watched or heard by Gemini 3.8 Flash at low resolution
  through the relay (viewing only); the lead reads Gemini as a second pair of
  eyes, not a native judge. Faults are Gemini timestamps.

- Link:
  https://elevenlabs.io/sound-effects (files 5fdit9rm77y... isi7zxyqe1o,
  gj5zs6o2cnf, 769tmet148j under eleven-public-cdn.elevenlabs.io/payloadcms/)
  Shows: ElevenLabs own demo effects: sci-fi riser (6.7 s), cinematic
  explosion (5.6 s), footsteps on leaves (6 s).
  Meets the bar: Yes (4.5, 4.5 and 5 of 5). Clean, no clipping or hiss, usable
  in a commercial edit. The explosion would want extra debris layers.

Result: Three official effects heard and clean. The mix itself is ffmpeg
loudness work, which needs no model. Route found stands for effects; the first
mixed cut is still to be made (PT05).

## Cost per piece

- 10 effects of 2 s: about USD 0.04. The mix runs on our own machine at no
  charge.
