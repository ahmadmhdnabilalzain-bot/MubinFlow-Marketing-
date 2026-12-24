# Sources and runs for clean-pool/websites/motion/

## Runs (24 December, Chromium without a screen)
- `motion-demos/`: every recipe as a whole page. `node build.mjs`, then
  `node run.mjs` (records 1440, 390 and reduced motion, needs ffmpeg),
  then `node cost.mjs`.
- `motion-sheets/`: the frame sheets looked at (scaled to 60 per cent),
  `facts.json` (read off each page, no console errors), `cost.json`.
- Found by looking, mended, then re-recorded: snapshots stretched in a
  view transition; a gap left by a removed React row; a count stuck at 0
  in a Motion sequence; CSS `d` morph (no Safari) replaced by script.

## Sources
- Browser support: MDN browser-compat-data 8.1.14, unpkg.com, read
  24 December. Safari and Firefox were not run.
- Motion 15.0.2: LICENSE.md in the installed package, MIT; npm date
  8 December 2026. three 0.187.0: LICENSE, MIT. React 19.3.1: LICENSE,
  MIT.

## Candidates, for the library list (page 4 decides; none installed here)
| Candidate | Licence | Last release | Gzipped | Verdict |
|---|---|---|---|---|
| lottie-web 5.13.0, light | MIT | May 2025 | 46 KB | add if wanted |
| dotlottie-web 0.85.0 | MIT | Dec 2026 | 33 KB + 491 KB wasm | no |
| @theatre/core 0.7.2 | Apache-2.0 | May 2024 | not measured | no |
| @theatre/studio 0.7.2 | AGPL-3.0 | May 2024 | not measured | no |
| @rive-app/canvas 2.61.0 | MIT | Dec 2026 | not measured | no |

- Licence and dates: `npm view`, 24 December; package licences were not
  opened beyond that field, except Theatre's README on GitHub.
- Both Lottie players were run in a scratch folder on our own
  `lottie-kit` loader: both drew it and it moved (two screenshots).
- Theatre: the public repository says work moved to a private one, and
  the editor is AGPL. Rive: needs files made in its maker's editor; we
  have none, so it was not run.
- No player is installed, so no page names one.

## Fresh reader (Sonnet 5.6, given only `motion/` and an invented business)
"Dar Al Noor", a candle workshop in Sharjah. It built one page with
headlines by word, a spring button, scroll-driven cards and bar and a
drawn line: no errors, no sideways scroll, Arabic joined, reduced motion
at rest, at 1440 and 390, without asking anything. It changed one range:
a first-screen card rested half arrived.
Mended from its report: that trap, the starting faintness, two recipes
on one class, the heading selector, what the codes mean, how to start a
line when reached. Its page is in `motion-reader/`.

## The page moment (`motion-moment/`)
- Jars: rendered here with `product.py` and `studio.py` from the blender
  branch at d91e0fc9c (Blender 5.3.1, sum checked), three honey colours,
  one added camera mode (-60 to 60 degrees). Labels are typeset stand-ins
  for an invented business; its place lines are invented too.
- Typefaces: Fraunces and Amiri, copies of files already in the repo.
- `node record.mjs`: 1440, 390, reduced motion; `facts.json`, sheets and
  state stills filed.
- Case: `cases/kombu.md`. Its picture sheets are in private storage this
  container cannot reach, and its site answered our one capture with a bot
  check ("not seen: bot check"). So no side-by-side was made.
