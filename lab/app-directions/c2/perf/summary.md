# Performance summary

Method: `node perf.cjs <cpuRate> <dpr> <tag>`. A Chrome trace
(`devtools.timeline`) is recorded and 6 s of requestAnimationFrame
intervals are read on the home screen. The trace file itself is not
kept (large). The container has no GPU: WebGL runs on software
rendering (SwiftShader), so these numbers are a floor, not a phone.

| run | viewport | CPU | p50 ms | p95 ms | mean fps |
|---|---|---|---|---|---|
| desktop | 1440x900, dpr 1 | 1x | 16.7 | 33.4 | 53.8 |
| phone | 390x844, dpr 3 (scene capped to 1.5) | 1x | 33.4 | 50.1 | 25.2 |
| phone, throttled | 390x844, dpr 3 | 4x | 50.0 | 50.1 | 22.1 |

Scene cost per frame: 1 draw call, 2 triangles, one full-screen
fragment shader (five flat ellipse rings; pixels far from a ring skip
the ring maths), no post-processing, no particles.

Not measured: a real mid-range phone GPU. The 60 fps claim for a phone
is unproven here (LEDGER 4sj) and needs one run of `perf.cjs`-style
tracing on a device (Chrome remote debugging, Performance panel).
Software rendering shades every pixel on the CPU, so a GPU is expected
to be far faster, but that is an expectation, not a measurement. The
pixel-ratio cap (1.5 on phone) is the lever if a device falls short.
