# vectorise

Raster sketch or generated picture to clean SVG, with the node count
reported. For sketches and textures only. A logo mark is rebuilt on
the grid (the logo pack's rule); never publish a traced mark.

- Trace, `src/trace.ts`: visioncortex vtracer (MIT) through the
  `@neplex/vectorizer` Node bindings (MIT). `sketch` is black on
  paper; `texture` is a few flat colours.
- Clean-up, `src/simplify.ts`, `src/circle.ts`: near-flat curves to
  lines, nodes on a straight run dropped, chamfered corners made sharp,
  near-horizontal and near-vertical lines snapped to the axis, near
  circles replaced by a `<circle>` (fit within 3 per cent of radius).
- `vectorise(png, options)` returns `{ svg, report }`. The report has
  `nodesBefore`, `nodesAfter` (a circle counts four), `paths`,
  `circles`, `straightened`, `merged`, `snapped` and a `use` note.
- `simplifySvg(svg)` cleans an SVG that is already traced;
  `countNodes(svg)` counts any path-and-circle SVG.
- `vectoriseForKit` (`src/kit.ts`) hands the result to vector-kit's
  `cleanSvg`, ready for its small-size check.

Reading the result: a low node count with sharp corners is a good
sketch. Many nodes left means a rough source; raise `speckle` or
redraw. Check the circles it found against the source by eye.
