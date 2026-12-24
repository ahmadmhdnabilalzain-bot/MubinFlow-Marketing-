# The "first" points, held or not

31 points: 29 met (15 of them "checked"), 1 measured,
1 not applicable. "Checked": `tests/e2e/home-look.test.ts` or
`tests/home-viewer.test.ts` holds it. The browser checks were run with
thirteen of the points taken out at once: every one of their checks
failed, on its own assertion. The rest are read in code or screens and
have no test. Nothing is measured on a real phone or laptop.

| Point | State | How |
|---|---|---|
| Springs | Met, checked | `lib/spring.ts`, turns mid-way |
| Time 150-300ms | Met | 220 to 300 ms (code); film and sheet defaults |
| Same thing, larger | Met, checked | A press opens that picture in place |
| Cascade 25ms | Met | Delay by reading order (code) |
| Scroll timelines | Met, checked | All three lower sections |
| What may move | Met | Transform, translate, opacity (code) |
| Frame rate | Measured | Headless, CPU 4x: `frame-rate.txt` |
| Pull | Met, checked | Main button, fine pointer only |
| Hairlines 0.5px | Met | `.home-frame::after` (code) |
| Light by the pointer | Met, checked | Edge ring follows the pointer |
| Glass | Met, checked | Tags, play mark, viewer controls |
| Shadow | Met | Two soft tinted layers (code) |
| Grain 2-3% | Met | 2.5%, still (code) |
| Corners | Met | `corner-shape`, radius elsewhere (code) |
| Unequal grid | Met | Lead against the month row (screens) |
| Dark ground | Met | #0c0e13, text #ededef (screens) |
| Figures tabular | Met, checked | Tabular; digits roll |
| Large text tracking | Met | -0.035em, line 1.06 (code) |
| Small labels +0.08em | Met, checked | Dates, places, figure name |
| Arabic face, no tracking | Met | Arabic screens captured |
| Logical sides | Met | start/end only (code) |
| At once | Not applicable | The home changes nothing |
| Loaded ahead | Met, checked | One screen before the picture is reached |
| Waiting skeleton | Met, checked | The home's own shape |
| Blurred preview, fade | Met, checked | 16 px stand-in, then 200 ms |
| Opening to full screen | Met, checked | View transition, else plain change |
| AVIF then WebP | Met, checked | Widths 320, 640, 960, 1600 |
| Neighbours decoded | Met, checked | Both sides of the open picture |
| Glow from the picture | Met | On the leading piece (screens) |
| Mixed shapes, no bars | Met | 16:9, 4:5, 9:16 together (screens) |
| Own film bar | Met, checked | Test clip; keyboard |
