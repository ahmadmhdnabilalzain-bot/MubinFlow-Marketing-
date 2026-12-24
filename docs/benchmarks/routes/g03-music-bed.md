# G03. Original music bed cut on the beat

Note (2026-12-24): dated study. No generated music goes into a client piece
until the plan that covers agency use is in place.

Dated 2026-12-10. Free reads only; nothing was generated.

## Route

- Tool and model: ElevenLabs Eleven Music, `music_v2_5`, through the
  composition-plan endpoint; film-editor cuts to a beat grid.
- Settings: plan one 30 s track in sections with `duration_ms` per
  section; tempo is a style tag ("120 BPM"), not a field. Keep
  `respect_sections_durations` true so section lengths hold; plan
  to 300,000 ms at most (our pack).
- Inputs from the client: mood words, reference tracks by name only
  for the brief (never uploaded as style, as copyrighted style
  terms are rejected), the supplied cut or its length.
- Steps:
  1. Create a plan, edit styles and section lengths, then compose.
  2. Measure the real tempo and first beat of the result (onset
     analysis) and build the beat grid from the measurement, not
     from the requested BPM.
  3. Film-editor places cuts on grid points; trim or nudge the bed
     by up to a few frames to align.
  4. Check LUFS and true peak against the platform spec.
- Vocals: trap with vocals is possible but terms and pronunciation
  must be checked; an instrumental bed is the safe default.
- Anything not original: a cleared-music list, never ripped audio.

## Evidence

- ElevenLabs composition plans, with BPM as a style tag, per-section
  `duration_ms` followed strictly by default, sections 3 s to 2 min:
  https://elevenlabs.io/docs/eleven-api/guides/how-to/music/composition-plans
- Music API is limited to paid accounts (same page family).
- No public sample was found proving cuts land within 40 ms; that
  is measured by us in step 2 and is why the verdict is limited.

## Viewed samples

Viewed 2026-12-10 through the Gemini relay (flash model, low resolution); the
viewer did not show upload dates.

- Link:
  https://www.youtube.com/watch?v=0voxGmEzUio
  What it shows: 20 min third-party review of ElevenLabs Eleven Music with pop,
  rap, cinematic and metal tracks.
  Meets the bar: Partly. Tempo held steady (about 115, 85 and 140 BPM by the
  viewer's estimate); fit for mid-tier social beds. Minor vocal artefacts and
  smeared dense mixes. Scored 6 of 10.

## Verdict: Route with a limit

What would close it, or the limit: The limit: no sample showed an orchestral-
electronic 120 BPM bed, and cuts within 40 ms of the beat are untested. Closes
with a measured bed at the gate (PT05).

## Cost per piece (2026-12-10)

- Music USD 0.15 a minute (our pack): a 30 s bed is about USD 0.08;
  three attempts about USD 0.23.
