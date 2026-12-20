# Performance, honestly

Method: `perf.mjs`. Phone viewport 390x844 at 2x, a Chrome performance
trace, and frame gaps from requestAnimationFrame across six screen
changes (each one includes the 300 ms camera push-in). Headless
Chromium with software GL (SwiftShader): this machine has no GPU.

| Run | Median frame | 95th percentile | Median fps |
|---|---|---|---|
| 4x CPU throttle, first build | 33.4 ms | 50.0 ms | 29.9 |
| 4x CPU throttle, now | 16.7 ms | 16.8 ms | 59.9 |
| 6x CPU throttle, now | 16.7 ms | 33.4 ms | 59.9 |

## What changed

Two things. The film grain was a full-screen SVG filter; a small noise
picture replaced it. The photographic backdrop is drawn only when it
changes (resize, pointer parallax, new screen), not every frame; only
the rings redraw each frame.

## What this means

Under a 4x throttle in software GL, 95 % of frames are inside 16.8 ms.
At 6x the 95th percentile is 33 ms, so some frames drop to 30 fps. A
real phone GPU does blur and rings in hardware, so this is a worst case
for the draw, not a phone measurement. **60 fps on a phone is still
unproven.** The trace file is from the 6x run.

The 15-second video is stepped one 60th of a second per frame on a fake
clock, so its 60 fps is exact; that shows the motion, not a device.
