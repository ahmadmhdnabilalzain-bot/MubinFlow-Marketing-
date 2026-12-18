# Live run: w-hx-recapture (18 Dec 2026)

Real tool, real pages: `lab/w-hx-recapture/recapture.mjs` (GPU mode,
`packages/web-capture/src/gpu.ts`) on horizonx.so, no sign-in.

- Pages retaken: 382 (every page with a blank or spinner
  picture). HTTP 200 for all 382; no refusal, no bot check, so
  `org/refused-references.json` is unchanged.
- Time: 90 minutes of page time, 3 at once, software WebGL.
- Held pictures replaced: 457 files (desktop, phone, motion) where the
  new one reads better. Pushed to the private references repository,
  lists `lab/w-hx-d*/shots.sha256` updated, then pulled back: 457
  pulled, 0 missing, 0 refused (hash match).

## Blank or spinner pictures, before and after
| part | kind | before | after |
|---|---|---|---|
| d | desktop | 89 | 36 |
| d | phone | 174 | 59 |
| d2 | desktop | 57 | 30 |
| d2 | phone | 98 | 39 |
| d3 | desktop | 56 | 32 |
| d3 | phone | 107 | 39 |
| all | all | 581 | 235 |

Rule: `tools/lib/stage-blank.mjs`. Lists: `blank.md` (before),
`blank-after.md`, `still-blank.md` (every remaining picture with its
reason).

## What remains (235)
156 have no WebGL canvas on the page: the small element (a loader and
similar) is the component, so it is the stage. 79 have a canvas that
did draw, but the stage reads mostly flat (dark pages with small
content). None is a canvas that stayed flat after the 40 s wait.

## Three before/after pairs, checked by eye
Kept private (references repository `lab/w-hx-recapture/pairs/`, list
`pairs.sha256`):
- shaders/azure-crown-spires: before black stage with a spinner; after
  a pale shader with blue spires.
- textures/amber-oil: before an empty stage; after the oil-painted
  portrait.
- tools/parallax-totem: before a blank pale stage; after the columns
  of drifting pictures.
