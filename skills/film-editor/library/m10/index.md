# Film editor, wave six: index (unit M10)

Verified: 2026-12-14
[sources](../../sources.md). Each method states a rule, a starting
point, when to depart, the trap and a "Choosing" part (4gx). UAE only;
no foreign figure is used.

## Methods

- [Dialogue premix](dialogue-premix.md): order, settings, measured.
- [Music fitting](music-fitting.md): bars, loops, tempo limit, stems.
- [Upscale and interpolate](upscale-and-interpolate.md): scalers and
  motion interpolation compared.
- [FFmpeg for the edit](ffmpeg-for-the-edit.md): where the pack's
  pages fit the editor's work, and the checks.
- [Content credentials hand-off](content-credentials-handoff.md):
  what a cut does to a manifest.
- [Seasonal cut-downs](seasonal-cutdowns.md): slots, shots, spare.
- [Photosensitivity check](photosensitivity-check.md): the flash
  measure from a cut.
- [Tool route choice](tool-route-choice.md): which seat for which brief.
- [Alternatives rejected](alternatives-rejected.md): the cut-note line.

## Playbooks

- [Premix dialogue and fit music](playbook-premix-dialogue-and-music.md)
- [Make the seasonal cut-down](playbook-seasonal-cutdown.md)

## Script, questions

- [flash-measure.mjs](../../scripts/flash-measure.mjs) with its test.
- Questions with keys: `evals/film-editor/m10-questions.md`.

## What was run here (14 Dec 2026)

FFmpeg 6.1.1: `highpass`, `afftdn`, `anlmdn`, `adeclick`, `atempo`,
`acrossfade`, `scale` (five flags), `minterpolate` (three modes),
`framerate`, `signalstats`, `astats`, and `flash-measure.mjs`; the
quality reviewer's `c2pa-sniff.mjs`. Tools read through `curl` and a
text strip: the Firecrawl search had no credits. Not run: `arnndn` (no
model file), model upscalers, C2PA signing and verification, any editor
window. Paid tools: none used.

## Choosing

- **A voice or music fix**: dialogue premix, then music fitting.
- **A source too small or too slow**: upscale and interpolate.
- **A seasonal set of cuts**: seasonal cut-downs and its playbook.
- **Flashing or credentials questions**: photosensitivity check; content
  credentials hand-off.
- **Which seat for a brief**: tool route choice.
