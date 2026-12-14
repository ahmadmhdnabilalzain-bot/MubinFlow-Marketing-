# Vendor-read questions (D59)

Questions on the reads of 2026-12-14. [expert] asks for the reason.

### Q1 [expert]
A client wants the view() timeline reveal (kind 28) on a site whose
audience includes older iPhones. What does the vendor read say, and what
does the build do?

Expected answer: scroll-driven timelines are Baseline 2026, newly
available from October 2026: Chrome 115, Firefox 159, Safari 26 [S17806]
[S17807]. Older phones lack them, so guard with `@supports
(animation-timeline:view())` and keep the observer reveal (27), or show the
final state.
File: `catalogue/vendor-reads.md`, `catalogue/scroll-1.md`

### Q2
Which kinds should be built only as a layer over a plain version?

Expected answer: those the vendor pages mark limited: 6 (transition-behavior),
7 (interpolate-size, Chrome only), 9 (overscroll-behavior) and 74 (CSS d(),
no Safari).
File: `catalogue/vendor-reads.md`

### Q3 [expert]
Why does the accordion (kind 7) use `grid-template-rows` and not
`interpolate-size`?

Expected answer: grid rows 0fr to 1fr are widely available; interpolate-size is
limited (Chrome 129, no Firefox, Safari in preview), so it may only add to a
working version.
File: `catalogue/vendor-reads.md`

### Q4
Name the HyperFrames render quality presets and which is the default.

Expected answer: draft, looks (CRF 16, the default), delivery (the same as
high), standard and high. Set `--crf` or `--video-bitrate` for a platform cap.
File: `tool-hyperframes.md`

### Q5 [expert]
What Node version and per-worker memory does a HyperFrames render need
to plan for?

Expected answer: Node 22.19 or later and FFmpeg; 1 to 24 workers, each a
Chrome of about 256 MB, so size workers by memory, not cores alone.
File: `tool-hyperframes.md`

### Q6
Which transparent HyperFrames MOV profile keeps alpha?

Expected answer: ProRes 4444. The 4:2:2 profiles (hq, 422, lt, proxy) have no
alpha and render transparent areas black.
File: `tool-hyperframes.md`

### Q7 [expert]
Why does the pack pin typescript 5.5.4 and vite ^4.5 for Revideo?

Expected answer: Revideo 0.11.0's own template pins them (read from the
published @revideo/create package on 2026-12-14); newer TypeScript rejected
the template tsconfig when built.
File: `tool-canvas-frameworks.md`

### Q8
Is editly still maintained for new work, going by its registry entry?

Expected answer: its latest release is 0.14.2, published in 2022 (package
metadata touched in 2025); it is MIT and works, but treat it as a quick
assembly tool, not a base for a series.
File: `tool-ffmpeg-assembly.md`
