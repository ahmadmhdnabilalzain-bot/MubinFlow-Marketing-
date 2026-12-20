# Performance, honestly

Method: `perf.mjs`. Phone viewport 390x844 at 2x, a Chrome performance
trace, and frame gaps from requestAnimationFrame across six screen
changes (each one includes the camera push-in). Headless Chromium with
software GL (SwiftShader), because this machine has no GPU.

| Run | Median frame | 95th percentile | Median fps |
|---|---|---|---|
| No throttle | 16.7 ms | 33.4 ms | 59.9 |
| 4x CPU throttle, pixel ratio 1.5 | 33.4 ms | 50.0 ms | 29.9 |
| 4x CPU throttle, pixel ratio 1.0 | 33.3 ms | 33.4 ms | 30.0 |

## What this means

- Without throttle the page holds 60 fps at the median in software GL,
  with dips to 30 fps in the busiest moments (the push-in).
- With a 4x throttle it runs at 30 fps. A real phone GPU does the
  blur and the rings in hardware, so this is a worst case, not a
  measurement of a phone. **I have not proven 60 fps on a phone.**
- Lowering the pixel ratio did not change the median, so the cost is
  the glass blur and page layout, not the rings.
- Next step to raise it: fewer blurred layers on phone, and render the
  rings at half rate while nothing changes.

The 15-second video is stepped one 60th of a second per frame on a fake
clock, so its 60 fps is exact. That shows the motion, not the speed of
a device. Files: `summary-*.json`, `trace.json.gz`.
