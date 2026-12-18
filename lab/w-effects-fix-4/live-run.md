# w-effects-fix-4: star and tunnel, live run, 2026-12-18

Real tool (`tools/effects-beat.mjs`, Claude Opus seat, metered), real
effects drawn in software WebGL, realistic cases: the three pairs of
`org/design-rivals.json`. Every round below is in
`org/effects-verdicts.json`; the pictures and the judge's answers are in
`lab/w-effects-beat/pairs/<pair>--r<round>/` (rival frames git-ignored,
held in the private references repository).

Scores are colour/layout/imagery/motion (mean). Win needs every point
level with the rival, the mean 1.0 above its mean, and originality 1.0
above its originality (org/floor-margin.json).

## What was judged, round by round

Star (before this unit: lost r6 to both, ours means 4.75 and 5.0):

| pair | round | ours | rival | originality | outcome |
| --- | --- | --- | --- | --- | --- |
| orb piece (HorizonX) | r7 | 7/7/7/6 (6.75) | 7/6/7/6 | 7 v 4 | lose |
| | r8 | 7/6/7/6 (6.5) | 6/5/6/5 | 7 v 3 | **win** |
| | r9 | 7/6/7/5 (6.25) | 6/6/7/6 | 6 v 4 | lose |
| | r10 | 7/7/7/6 (6.75) | 6/5/7/6 | 7 v 4 | lose |
| | r11 | 7/7/6/6 (6.5) | 6/5/7/6 | 7 v 3 | lose |
| | r12 | 7/7/6/5 (6.25) | 6/5/6/5 | 7 v 4 | lose |
| scene-star (Unicorn) | r7 | 7/6/7/5 (6.25) | 6/7/5/4 | 6 v 6 | lose |
| | r8 | 7/7/7/5 (6.5) | 6/7/5/3 | 6 v 6 | lose |
| | r9 | 7/6/7/5 (6.25) | 6/7/5/3 | 6 v 5 | lose |
| | r10 | 7/7/8/5 (6.75) | 6/6/5/4 | 6 v 6 | lose |
| | r11 | 7/7/6/6 (6.5) | 6/6/5/3 | 5 v 6 | lose |
| | r12 | 6/6/5/6 (5.75) | 6/7/5/3 | 5 v 6 | lose |

Tunnel (before this unit: lost r5, ours 5.25 against 8.25):

| round | ours | rival | originality | outcome |
| --- | --- | --- | --- | --- |
| r6 | 7/7/7/6 (6.75) | 7/6/6/6 | 8 v 5 | lose (aesthetics 6.75 < 7.25) |
| r7 | 6/6/5/5 (5.5) | 7/7/7/7 | 7 v 6 | lose |
| r8 | 8/7/8/7 (7.5) | 7/6/6/7 | 8 v 5 | **win** |
| r9 | 7/7/8/7 (7.25) | 7/7/7/7 | 8 v 6 | lose |
| r10 | 7/6/6/6 (6.25) | 7/8/7/7 | 8 v 6 | lose |
| r11 | 8/7/6/7 (7.0) | 8/7/7/7 | 7 v 6 | lose |

Spend: USD 3.64 for the 18 judged runs (about 0.21 each), all on the
creative director's Opus seat; nothing else paid.

## Which build each round judged (be careful reading the table)

The beat tool shoots the demo page on disk, which a build step writes;
twice a page was not rebuilt after the last edit, so a round judged the
build before it. As filed: star r7 = silk glass with the core and a lit
rim; r8 = plus floor reflection, dial and motes; r9 = plus the nested
star flight in the hole; r10 = plus pager, corner marks, faster motion
(a later tweak of scale was not in the page); r11 = the floor reflection
with a flat star-shaped light pool (a "saucer", removed afterwards; the
page still had it); r12 = the shipped star (corner marks removed).
Tunnel r6 = cards on a cream ground with ghosting smear (a later cut of
the smear was not in the page); r7 = card shadows and a hazy centre;
r8 = the shipped tunnel (narrower view, slower fog, crisper); r9 = the
same on a cool paper ground; r10 = early fade into a white centre (a
later tweak not in the page); r11 = the shipped tunnel again.

## Result

- tunnel vs HorizonX tunnel fold: the shipped build won once (r8, 7.5
  against 6.25, originality 8 against 5) and lost its re-judging (r11,
  7.0 against 7.25: imagery 6 < 7, aesthetics 7 < 8.25). Latest verdict:
  lose. Gap updated.
- star vs HorizonX plasma orb: won r8 on a near build; the shipped star
  lost r12 on aesthetics by 0.25 (6.25 against 6.5 needs 7.5).
- star vs Unicorn star scene: never won in six runs; the rival's layout
  is carried by real type that a shader cannot print, and originality
  (6 against 6) needs a point more.

## Checks

- `npx vitest run` in packages/site-shaders: 6 files, 184 + 6 tests pass
  (new `tests/fix4.test.ts`: six rules).
- Planted faults, each seen to fail and then removed (test passes again):
  tunnel ground hard-coded (ground and open-ground tests fail); cards
  fill the walls (both fail); tunnel static (motion test fails); star
  core removed (core test fails); star reflection removed (reflection
  test fails, after the first form of that test was found not to catch
  it and was rewritten); star static (motion test fails).
- Pins in `tests/export-frameworks.test.ts` for tunnel and star moved to
  the new snippets; demo pages and stills rebuilt (`effects-demos
  --check` ok).
- Phone rate (software WebGL, `lab/w-effects-fix-4/measure.mjs`): star
  14.2 fps (was 14.8), tunnel 17.8 fps (was 31.3); both live, the weight
  stays under 7 KB gzip. The shared measures files were not rewritten.
- Frames: `ours-*.png` here are ours only; the side-by-side sheets with
  rival frames are in the private references repository, held by hash
  in `side-by-side.sha256` (pushed, then pulled back and verified).
