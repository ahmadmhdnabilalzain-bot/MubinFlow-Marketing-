# Performance summary

Method: `node perf.cjs <cpuRate> <dpr> <tag>`. A Chrome trace
(`devtools.timeline`) is recorded and 6 s of requestAnimationFrame
intervals are read on the home screen. The trace file itself is not
kept (large). The container has no GPU: WebGL runs on software
rendering (SwiftShader), so these numbers are a floor, not a phone.

| run | viewport | CPU | p50 ms | p95 ms | mean fps |
|---|---|---|---|---|---|
| desktop | 1440x900, dpr 1 | 1x | 16.7 | 16.7 | 59.7 |
| phone | 390x844, dpr 3 (scene capped to 1.5) | 1x | 16.7 | 33.4 | 40.9 |
| phone, throttled | 390x844, dpr 3 | 4x | 33.3 | 33.4 | 32.4 |

Scene cost per frame: 12 draw calls, about 31,800 triangles, one
full-screen shader pass, no post-processing, no particles.

Not measured: a real mid-range phone GPU. The 60 fps claim for a phone
is therefore unproven here and needs one run of `perf.cjs`-style
tracing on a device (Chrome remote debugging, Performance panel).
The pixel-ratio cap (1.5 on phone) and the low triangle count are the
levers if a device falls short.
