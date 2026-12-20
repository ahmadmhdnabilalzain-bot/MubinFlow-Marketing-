# Performance, honestly

Method: `perf.mjs`. Phone viewport 390x844 at 2x, a Chrome performance
trace, and frame gaps from requestAnimationFrame across six screen
changes (each one includes the 300 ms camera push-in). Headless
Chromium with software GL (SwiftShader): this machine has no GPU.

| Run | Median frame | 95th percentile | Median fps |
|---|---|---|---|
| 4x CPU throttle, before the fixes | 33.4 ms | 50.0 ms | 29.9 |
| 4x CPU throttle, now | 16.7 ms | 33.4 ms | 59.9 |
| 6x CPU throttle, now | 33.3 ms | 33.4 ms | 30.0 |

## What changed

The film grain was an SVG noise filter blended over the whole screen.
Replacing it with a small noise picture is what moved the 4x run from 30
to 60 fps at the median. The glass blur is the next cost. Rings were
never the problem.

## What this means

- Under a 4x throttle in software GL the median holds 60 fps, with a
  95th percentile of 33 ms: some frames in busy moments drop to 30.
- At 6x it falls back to 30 fps.
- A real phone GPU does the blur and the rings in hardware, so this is
  a worst case, not a phone measurement. **60 fps on a phone is still
  unproven.**

The 15-second video is stepped one 60th of a second per frame on a fake
clock, so its 60 fps is exact; that shows the motion, not a device's
speed. Files: `summary-*.json`, `trace.json.gz` (from the 6x run).
