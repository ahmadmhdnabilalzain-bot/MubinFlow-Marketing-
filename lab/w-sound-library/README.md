# w-sound-library: our own sound library, made in code

LEDGER 4oa. Run: `node tools/sound-library.mjs build` (2026-12-17,
about 12 s). Output of that run: `run.txt`.

## What is here
- `catalogue.json`: 154 sounds. Per row: kind, seconds, LUFS, true
  peak, tags, seed, sha256 of WAV, MP3 and cover.
- `covers/`: one small PNG waveform per sound (MubinFlow palette).
- `audio.sha256`: sha256 of every WAV and MP3 (308 lines). The audio
  itself is out of git (ignored), in `lab/w-sound-library/audio/<kind>/`, with
  per pack `LICENSE.txt` (CC0 style, ours), `README.md` and an
  `index.html` waveform page with a player for each sound.
- Every sound is synthesised from oscillators, noise and filters
  (`tools/lib/sound/`). No recording, sample or rival file is used;
  nothing was compared with or copied from the study rows.

## Loudness (stated target per kind, measured, ffmpeg ebur128)
| kind | sounds | measured LUFS | worst true peak dBTP | peak-held |
|---|---|---|---|---|
| ui (-24, ceiling -2) | 54 | -28.9 to -24 | -2 | 6 |
| whoosh (-20, -1.5) | 22 | -20 | -4.4 | 0 |
| notification (-20, -2) | 14 | -20 | -5.5 | 0 |
| status (-20, -2) | 20 | -20 | -4.6 | 0 |
| ambience (-28, -3) | 10 | -28 | -9.6 | 0 |
| riser (-20, -1.5) | 10 | -21.2 to -20 | -1.5 | 1 |
| impact (-18, -1) | 12 | -18.8 to -18 | -1 | 2 |
| sting (-20, -1.5) | 12 | -20 | -6.9 | 0 |

HorizonX's own sounds span -36 to -3 LUFS; ours sit within 1.5 LU of
the target of their kind, or lower when the peak ceiling held them.
Clips under 0.4 s cannot take an integrated loudness, so each clip is
measured padded with silence to one second (`lufsBasis`).

## Checked
Covers checked by eye on a contact sheet of 12 (one per kind and
sub-kind). Sounds were not heard: loudness, peak, length, clipping and
loop seams are measured; character is not judged.
