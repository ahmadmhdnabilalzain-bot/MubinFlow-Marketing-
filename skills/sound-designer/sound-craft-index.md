# Sound craft index: dialogue, mix, delivery, tools and rights

Verified: 2026-12-14

Read for: the way in to everything added by unit H2 (4gs, 4gt, 4gx).
The bar: no human does it better, so each method has a rule, a start,
when to depart and the trap, a "Choosing" part, what was run here and
a hand-in with a gate. Examples use invented UAE businesses.

## Dialogue and repair

- [ADR session](playbooks/adr-session.md): cue, record, comp, fit by
  measured offset, match the room and the floor.
- [Dialogue premix](playbooks/dialogue-premix.md): clip gain before a
  leveller, tone, room and noise match, the three-number match.
- [Spectral repair and hand-over](playbooks/spectral-repair-and-restoration.md):
  hum, clicks, whistles, denoise by measured cost; the hand-over sheet.

## Hearing, space and mix

- [Hearing, masking and phase](frameworks/hearing-masking-and-phase.md):
  the 1 to 4 kHz carve, aligning two microphones, polarity and mono.
- [Mix space, buses and automation](frameworks/mix-space-and-buses.md):
  reverb and delay arithmetic, bus map, rides and fades; the script
  `scripts/mix-space.mjs`.
- [Plugin chains](frameworks/plugin-chains.md): order and starting
  settings for voice, music, effects and master, run in FFmpeg and a
  Python host.
- [Mastering chain](frameworks/mastering-chain.md): the headroom rule,
  loudnorm in two passes, the true-peak cost of a lossy encode.

## Delivery and formats

- [Atmos, binaural and downmix](frameworks/atmos-binaural-and-downmix.md):
  beds, objects, binaural modes, the fold and its loudness.
- [Cinema calibration](frameworks/cinema-calibration.md): digital level
  to sound pressure, the pink-noise file, the stage's sheet.
- [File metadata](frameworks/file-metadata.md): bext, time reference,
  loudness fields, iXML, and which edits drop them.
- [Podcast and audiobook chain](playbooks/podcast-and-audiobook-chain.md):
  mono against dual-mono, per-speaker levels, the encode check.
- [Audio description](playbooks/audio-description.md): gaps, words that
  fit, the programme duck measured per line.

## Sources, tools and rights

- [Audio open tools](frameworks/audio-open-tools.md): FFmpeg audio
  filters at option level, Python audio, open DAWs.
- [DAW hand-over reference](frameworks/daw-handover-reference.md): the
  session sheet and what is known per tool.
- [Stems and alignment][stems]:
  Demucs run, silence maps, Whisper and aligners.
- [Synthesis and sample sources](frameworks/synthesis-and-sample-sources.md):
  FM sounds as code, open synths.
- [Field recording](playbooks/field-recording.md): brief, gain, check,
  catalogue.
- [Music and sound sources](frameworks/music-sources.md): free
  libraries and the per-track licence check.
- [UAE music rights and tariffs](frameworks/uae-rights-tariffs.md):
  the published table, status on hold, who pays.
- [Chant, singing and sung hooks](playbooks/chant-and-singing.md): write
  for the voice, measure pitch in cents, build a group chant.

## What was run

FFmpeg 6.1.1, Python 3.13 with numpy, scipy, librosa 0.11, pyloudnorm
0.2, soundfile, pedalboard 0.9, torch and Demucs `htdemucs` on CPU. Not
run: Atmos renderers, Whisper, WhisperX, Montreal Forced Aligner,
`arnndn`, `sofalizer`, open DAWs and synths (no display or audio device),
any paid suite. See each file.

## Questions

Evals: `evals/sound-designer/sound-craft-questions.md`.

[stems]: frameworks/stem-separation-and-alignment.md
