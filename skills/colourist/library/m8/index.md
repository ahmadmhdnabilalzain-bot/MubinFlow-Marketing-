# Unit M8 library: tools and hand-off depth

Resolve node trees and Studio tools, Fusion and Fairlight touchpoints,
FFmpeg colour filters, OpenColorIO tools and LUT baking, measuring a
grade in code, grade round trips, probes and profiling, open tools for
stills, and the record of rejected alternatives. Each file gives
rules, starting points, when to depart, traps and a Choosing part:
which brief it fits and which it does not. Methods that could run here
say "ran here" with the numbers; paid items say "needs the owner". The
script `../../scripts/lut-check.mjs` checks a `.cube` LUT (rows, range,
grey axis); its tests are `../../scripts/lut-check.test.mjs`. Colour
pipeline, tags, HDR and delivery limits are in `../h3/index.md`.

## Resolve

- [resolve-node-tree](resolve-node-tree.md): read for node inputs,
  serial, parallel and layer mixers, outside nodes, grade levels.
- [resolve-studio-colour-tools](resolve-studio-colour-tools.md): read
  for free against Studio, noise reduction, Magic Mask, open routes.
- [fusion-and-fairlight-touchpoints](fusion-and-fairlight-touchpoints.md):
  read for compositing hand-offs, OCIO nodes and what sound touches.

## Open tools and code

- [ocio-tools-and-lut-baking](ocio-tools-and-lut-baking.md): read for
  `ociobakelut`, shapers, config-free CDL baking and CLF.
- [ffmpeg-colour-filters](ffmpeg-colour-filters.md): read for filter
  options, measured effects, `lut3d` modes and conversion.
- [measure-in-code](measure-in-code.md): read for per-frame and
  per-pixel measures with `ffprobe`, numpy and OpenImageIO.
- [open-colour-tools-stills](open-colour-tools-stills.md): read for
  Natron, Krita, GIMP and why a view changes a still.

## Hand-off and judgement

- [grade-round-trip](grade-round-trip.md): read for relink checks,
  ColorTrace and what each hand-off file carries.
- [probes-and-profiling](probes-and-profiling.md): read for probes,
  ArgyllCMS, reading a report and grading with no probe.
- [alternatives-rejected](alternatives-rejected.md): read for the
  record of what was refused and why.

## Playbook and example

- [playbook-grade-handoff-and-qc](playbook-grade-handoff-and-qc.md):
  read for the run from a re-cut brief to a measured hand-off, with a
  quality gate.
- [example-rimal-recut-handoff](example-rimal-recut-handoff.md): read
  for a worked case (fictional).
