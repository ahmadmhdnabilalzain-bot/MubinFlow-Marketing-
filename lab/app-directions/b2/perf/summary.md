# Performance summary

Profile: 390x844 at 2x, 4x CPU throttle, software WebGL (SwiftShader), five route changes in one run.

| Measure | Value |
| --- | --- |
| frames | 434 |
| mean frame | 20.9 ms (48 fps) |
| p50 | 16.7 ms |
| p95 | 33.4 ms |
| worst | 50.0 ms |
| frames over 20 ms | 108 |
| trace size | 6.8 MB (not filed) |

Software rendering is slower than a phone GPU, so these numbers are a floor, not a ceiling. A real-device trace is still to be taken.
