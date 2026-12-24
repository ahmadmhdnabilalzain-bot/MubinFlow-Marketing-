# Playbook: check the sound of a delivery set by script

Verified: 2026-12-14

Brief to hand-in. Use it when many audio files or film soundtracks must
be checked against a loudness spec before they ship.

## Brief

Write first: the loudness target and tolerance
([loudness standards](../../loudness-standards.md)); the true-peak limit;
the file list; the listening tool that reads the failures.

## Steps

1. List files; extract each soundtrack to WAV at its own rate (FFmpeg
   `-vn -c:a pcm_s24le`).
2. Measure integrated loudness with pyloudnorm
   ([Python audio](python-audio-measures.md)); log file, rate, LUFS, and
   the standard named.
3. Measure true peak with FFmpeg `ebur128=peak=true` for every file that
   has a peak limit.
4. Flag: outside tolerance, peak over the limit, shorter than 0.4 s,
   `-inf` (silent), mono where stereo was asked.
5. `audio-check` reads every flagged file and a sample of five passes.
Hand-in: the CSV, the flag list, the listening note.

## Quality gate

- Every file has a row; none was skipped silently.
- The standard (BS.1770-4 as implemented, -5 as in force) is named.
- True peak was measured by a tool that has it, not by pyloudnorm.
- Every flagged file and five unflagged ones went to `audio-check`.

## Choosing

- Script: fits 20 or more files with one spec; does not fit a mix still
  being balanced.
- DAW meter: fits one mix in progress; why not for a record of 200.
- FFmpeg `ebur128` loop alone: fits when peak matters most; why not for a
  tidy table: more parsing than Python.

## Worked example (invented)

Desert Rose Kids Clinic, a Dubai paediatric group, ships 24 short films
(English and Arabic) to its own screens. The target is -16 LUFS +/- 1
for the screens; the script found 3 files at -19 to -20, 1 silent track
(a failed export) and 2 with the true peak above -1 dBTP.
`audio-check` read those six and five others; the silent export was re-made and
the three quiet ones got gain, with a limiter for the two peaks.
