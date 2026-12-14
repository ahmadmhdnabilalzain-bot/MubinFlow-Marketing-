# Index: unit H9, open tools depth (video editing)

Verified: 2026-12-14

Sound and image measures a script can store. The film-editor pack holds
the interchange, shot detection and scripted-editing files of the same
unit; FFmpeg is in the ffmpeg pack. Each method states the rule, a
starting point, when to depart, the trap and a "Choosing" part (4gx).

## Frameworks

- [Python audio measures](python-audio-measures.md): pyloudnorm, librosa,
  soundfile, with the edge cases measured.
- [Image measures with OpenImageIO](image-measures-oiio.md): stats, diff
  with exit codes, colour convert, resize.

## Playbooks

- [Sound check by script](playbook-sound-check-by-script.md): a delivery
  set against a loudness spec.
- [Frame check by image](playbook-frame-check-by-image.md): a render
  against approved frames.

## Questions

- Questions with keys for the whole unit: `evals/film-editor/h9-questions.md`.

## What was run here (14 Dec 2026)

pyloudnorm 0.2.0, librosa 1.0.1, soundfile 0.14.0 and numpy on generated
tones and click tracks; FFmpeg 6.1.1 `ebur128` as a cross-check;
`oiiotool` from OpenImageIO 3.2.3.0 with OpenColorIO 2.5.1 on extracted
frames. Not run: any DAW. No paid tool was used.

## Choosing

- A delivery set against a loudness spec: the sound check by script;
  a render against approved frames: the frame check by image.
- Measures a script can store (pyloudnorm, librosa, OpenImageIO): use
  them for a number; a feel, a join or a mood stays with the viewer.
- A measure two tools disagree on (loudnorm against ebur128): report
  both and verify with a third meter before sending.
