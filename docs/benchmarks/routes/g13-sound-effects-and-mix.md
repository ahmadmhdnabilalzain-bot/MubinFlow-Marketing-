# Sound effects and the final mix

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

## Cost per piece

- 10 effects of 2 s: about USD 0.04. The mix runs on our own machine at no
  charge.
