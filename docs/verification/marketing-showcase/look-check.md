# The "first" points, held or not

Measured on screens from `capture.ts` (1440x900, 1280x800, 390x844,
2x). "Code" means read in the code, not measured. Frame rate: not
measured.

| Point | State | How, or why not |
|---|---|---|
| Springs | Not met | No spring written; only short easings |
| Time 150-300ms | Met | 220ms hover, 280ms arrival (code) |
| Same thing, larger | Not met | A press opens the page as before |
| Cascade 25ms | Met | Delay by reading order (code) |
| Scroll timelines | Part | Lower section only; still elsewhere (code) |
| What may move | Met | Only transform and opacity (code) |
| Frame rate | Not measured | CSS time-based movement only |
| Pull | Not met | Not built |
| Hairlines 0.5px | Met | `.home-frame::after` (code) |
| Light by the pointer | Not met | Not built |
| Glass | Part | Blur behind tags and play mark |
| Shadow | Met | Two soft tinted layers (code) |
| Grain 2-3% | Met | 2.5%, still (code) |
| Corners | Met | `corner-shape`, radius elsewhere (code) |
| Unequal grid | Met | Lead against small row (screens) |
| Dark ground | Met | #0c0e13, text #ededef (screens) |
| Figures tabular | Part | Tabular yes; digits do not roll |
| Large text tracking | Met | -0.035em, line 1.06 (code) |
| Small labels +0.08em | Not met | No small capitals labels used |
| Arabic face, no tracking | Met | Arabic screens captured |
| Logical sides | Met | start/end only (code) |
| At once | Not applicable | The page changes nothing |
| Loaded ahead | Part | The framework's own link prefetch |
| Waiting skeleton | Not met | Not built for this page |
| Blurred preview, fade | Not met | Not built |
| Opening to full screen | Not met | Not built |
| AVIF then WebP | Not met | Pictures served as stored |
| Neighbours decoded | Not applicable | No viewer built |
| Glow from the picture | Met | On the leading piece (screens) |
| Mixed shapes, no bars | Met | 16:9, 4:5, 9:16 together (screens) |
| Own film bar | Not met | No film plays on the home |
