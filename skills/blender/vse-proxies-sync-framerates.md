# Proxies, frame rates and sync

Verified: 2026-12-10 (Blender 5.3).

Read for: heavy footage, mixed frame rates, and audio drift.

Fits: heavy footage, mixed frame rates and audio drift.

Not for: cutting a timeline, which is vse-cutting.md.

## Proxies

- A proxy is a lower-quality or lower-resolution copy used for
  smooth editing; the final render uses the original [S1].
- Set a proxy size in the editor's View tab to enable it on all
  strips and start building files; the Proxy tab gives finer
  control and works for image sequences [S1].
- Storage: per strip or one project directory; default folder is
  `<footage path>/BL_proxy/<clip name>`; quality is a percentage,
  0% smallest and 100% uncompressed [S1].
- Rules: proxies only for interactive work. In a headless render
  turn proxy use off and confirm the strips read the originals;
  a proxy used by mistake gives a soft final. [judgment]
- 5.3 adds optional hardware decoding, off by default; it speeds
  playback only [S4].

## Frame rates

- Set the project rate first, from the destination: 24 fps for
  cinematic film only; 30 to 60 fps for all other movement, drawn
  characters included (5ai). A TV station sheet wins for its file only;
  we make no broadcast master. Keep one rate through the film.
- Footage at another rate: re-time in the sequencer only when
  needed. 24 to 25 plays 4% fast and music pitch changes; 29.97 to
  30 is a free relabel; 50 to 25 drops alternate frames; 60 to 30
  likewise. Re-timing 24 to 30 needs interpolation or pulldown and
  judders on pans. [judgment]
- Variable frame rate phone video is the usual cause of drift.
  Convert it to a constant rate before it is placed
  ([video-editing](../video-editing/SKILL.md) `media-management.md`).
- Time lives in frames: the cut list is in frames; convert once.
  A mixed-rate film has one rate and sound at 48 kHz.

## Sync

- Sound strips keep the timing stored in the source file [S18].
- Sync by waveform or a transient, not by eye alone; check start,
  middle and end of any strip over 60 seconds [S15].
- Drift symptoms: lips lead early and lag late; a variable-rate source
  or a wrong sample rate. Fix at source, not with keyframes.

## Failure modes

- Judder on pans: a rate conversion by frame dropping.
- Soft render: proxy strips used in the final.
- Black frames at cut points: a missing handle.
- Output length differs from sound length: frame range not set.

## Quality gate

Project rate and destination rate recorded; each source's rate and
type (constant or variable) listed; proxy use off for the final.

## Choosing

Deepened 2026-12-14.

- Interactive editing of 4K or heavy codecs: proxies; not for
  headless renders, which must read the originals.
- Mixed frame rates: convert each clip to the project rate first
  (the ffmpeg pack's frame-rate-conversion.md); not a timeline of
  mixed rates.
- Drift between sound and picture: fix at ingest by constant-rate
  conversion; not by nudging strips.
