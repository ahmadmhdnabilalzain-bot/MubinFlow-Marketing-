# Scene sequence

Joins several shader looks into one clip: ordered shots, transitions
between them, and eased tracks on a shared timeline. Writes MP4 or
WebM, in 1080p or 720p (long side 1920 at most), up to 120 frames a
second, and stills.
Closes capability rows T05 (shader scene to video file) and T35
(multi-shot sequence with transitions).

The frames come from the shader-library look renderer; this package
only reads it. A frame source is injected, so tests run without a
browser and the live path runs in headless Chromium.

## Use

```ts
import { renderSequence, renderStill } from "@payroll/marketing-scene-sequence";

await renderSequence({
  width: 1920, fps: 24, format: "mp4",
  shots: [
    { look: "jade-flute-glass-001", seconds: 4,
      tracks: [{ param: "speed", from: 0.15, to: 0.9, ease: "outCubic" }] },
    { look: "ember-rays-011", seconds: 4,
      into: { kind: "fade", seconds: 1 } },
    { look: "lagoon-iridescent-flow-106", seconds: 4,
      into: { kind: "wipeleft", seconds: 1 } },
  ],
}, "out.mp4", source, { hasLook });   // 3 x 4 s - 2 x 1 s = 10 s
```

`source` and `hasLook` come from `live/source.ts` (`openSource`).

## Timeline

A shot's `seconds` includes the overlap of the join into it and the
join out of the next one, so the clip is the sum of the shots minus
the sum of the joins. Frame counts and join offsets are whole frames.
`into` is the join from the shot before; `cut` has no overlap. Joins:
fade, dissolve, fadeblack, wipe and slide in four directions,
circleopen, circleclose, radial, zoomin, pixelize.

`tracks` move a numeric setting of a shot between two moments of that
shot with an easing (linear, in, out, inOut, outCubic, outBack). A
later track wins on the same setting while it is moving.

## Limits (each refusal lists every reason)

- A film is 1080p or 720p: long side 1920 and short side 1080 at
  most (even sizes; `aspect` default 16:9).
- crf 12 to 40 (quality; default 18 for MP4, 30 for WebM).
- fps 12, 15, 24, 30, 60 or 120.
- 1 to 12 shots, each 0.5 to 15 s; joins up to 3 s; every shot keeps
  0.25 s showing on its own.
- At most 3600 frames, and at most 1000 megapixels drawn a second:
  a film is 1920 wide at most, so only that budget bounds tall ones.
- Stills (the film rule does not hold them): PNG or JPEG, width to
  3840, from one shot or from a moment of a sequence (inside a join
  the incoming shot owns the second half).

Refusals throw `SequenceRefused` with `reasons`; `checkSpec` returns
the same reasons without drawing anything.

## Tests and proof

`pnpm --filter @payroll/marketing-scene-sequence test` runs the limits,
easing, graph, render, still and Chromium tests.
`pnpm --filter @payroll/marketing-scene-sequence live` renders the live
proof; the run is filed in `docs/verification/cap-scene-sequence.txt`.

## From an order

A client page carries only the page clip (MP4, 640 wide, 24 fps). The
client's own export is the optional intake answer `exports` (format,
width, frame rate); the website build reads it (`tools/lib/web-exports.mjs`),
tells the maker to place this block, and the bake writes each format to
`handoff/exports/` beside the build, after checking the spec against the
limits above. The page never links or plays those files.
