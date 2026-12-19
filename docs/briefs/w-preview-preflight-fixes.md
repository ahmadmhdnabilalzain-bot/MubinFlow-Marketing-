ROLE: WORKER

# Brief: concept-preview preflight fixes (4qe, am-27, am-28)

Branch: claude/keen-hawking-l3f8cw (in-session worker: do not commit,
stash or push). Report to the lead in this session. Coded flow:
`visual-flow make <order> concept-preview` (the 4qe step).
Time limit: 60 minutes.

## Why

The free preflight on the real order (job INT-mubinflow-ae-site) showed
two faults.

1. am-27: screens. No concept found its screens in the uploads until a
   hand-given `--screens-dir`. The signed intake's uploads carry `ref`
   values such as `mubinflow-ae-site/other/<hash>.webp`, relative to the
   upload store, but `screenFile` in tools/lib/preview-screens.mjs tests
   `fs.existsSync(u.ref)` against the working directory.
2. am-28: font names. `familiesOfConcept` in
   tools/lib/preview-preflight.mjs misreads real type lines:
   - "Cormorant Garamond light with italic accents" is dropped;
   - "Noto Sans Arabic", "Noto Kufi Arabic" and, in one line, "IBM Plex
     Sans Arabic" are dropped;
   - "DM Serif Display" becomes "DM Serif" and "Playfair Display" becomes
     "Playfair".

## Decisions (made; do not reopen)

- Screens: resolve an upload `ref` the way the intake code that wrote it
  does. Find where refs are made (grep the intake / upload store code in
  tools/ and packages/marketing for where `ref` is built and for the
  store root, e.g. MF_JOBS_ROOT or an uploads root). Use that same root,
  through one shared function if one exists. Match a screen id to an
  upload by name stem as now. Keep `--screens-dir` and `screensDir` as
  extra folders. If the root cannot be found in code, stop and report.
- Fonts: stop guessing names from word shapes. Resolve names against a
  list of known families: the repo catalogue (preview-fonts.mjs) plus
  Google Fonts' family list from its public metadata
  (https://fonts.google.com/metadata/fonts; check the real shape with
  one free fetch and say what you found), fetched through `gatedFetch`
  (as `fetchFont` does) behind an injectable function, and cached in the
  same `_fonts` folder. Pick each known family name that appears in the
  type line, matched whole-word and case-insensitively, longest names
  first so "IBM Plex Sans Arabic" wins over "IBM Plex Sans" and "DM Serif
  Display" is kept whole. A name in the line that is not a known family
  cannot be found by this method; that is fine, because the page's own
  CSS families stay the final check, as now.
- The preflight report names, for each concept, the families it found,
  so the owner and lead can see it read them right. For example:
  `council-4: ready (fonts: Cormorant Garamond, Amiri, Inter, Noto Sans
  Arabic)`.
- If the family-list fetch fails, the preflight says so in plain words
  for every concept and does not print "ready".

## Tests (no network: fake fetch only; titles name the ids)

- am-27: an intake whose uploads hold a store-relative `ref` resolves
  each screen with no `--screens-dir`.
- am-28: the five real type lines below give exactly these families,
  checked against a fake family list holding them all plus decoys such
  as "Playfair", "DM Serif" and "IBM Plex Sans":
  1. "Arabic: Amiri display, IBM Plex Sans Arabic text; Latin:
     Instrument Serif display, IBM Plex Sans text" gives Amiri, IBM Plex
     Sans Arabic, Instrument Serif and IBM Plex Sans.
  2. "Display: Cormorant Garamond light with italic accents, with Amiri
     for Arabic. Text: Inter with Noto Sans Arabic." gives Cormorant
     Garamond, Amiri, Inter and Noto Sans Arabic.
  3. "Display: Space Grotesk with Noto Kufi Arabic. Text: Inter with IBM
     Plex Sans Arabic. Mono: IBM Plex Mono, Latin labels only." gives
     Space Grotesk, Noto Kufi Arabic, Inter, IBM Plex Sans Arabic and IBM
     Plex Mono.
  4. "Display: DM Serif Display with Markazi Text for Arabic." gives DM
     Serif Display and Markazi Text.
  5. "Display: Playfair Display with Noto Naskh Arabic." gives Playfair
     Display and Noto Naskh Arabic.
- A failed family-list fetch gives no "ready".
- Add am-27 and am-28 to org/mistakes-of-agents.json, in the same shape
  as am-26 (fix files and test name).

## Checks (must pass)

- `node --test tools/*.test.mjs`
- `node tools/check-lines.mjs` (80 characters max; files about 300
  lines; functions about 30 lines)
- `npm run gen:chk`

British spelling. UAE only.

## Report

Files changed, the shape of the metadata you found, the family list
each of the five lines above gives, and the test counts.

## Addendum (sent to the worker at 06:01 UTC)

am-29: `weightsOf` in tools/lib/preview-google.mjs takes any number from
100 to 900 in the type line as a weight, so a size and line-height pair
such as "96/100" gave the single weight [100]. The fix:

- take a weight only where the text names it, as a number next to a
  weight word or as a weight name (thin 100 up to black 900);
- always include 400 and 700.

Tests carry the title am-29.

am-30 (sent at 06:08 UTC): the CI runner fails the browser font-probe
test.

- Cause: `findChromium()` returns null there, but the test's skip guard
  checks its own list of paths, so the test runs and crashes.
- Fix: probeFonts gives a plain-words error when no browser is found,
  and the test skips on the same finder the code uses.

## Outcome (lead, 06:20 UTC)

am-27 was stopped as the brief required.

- Why: upload refs point into a database or object store (host-pg
  `pgFiles.put`), and no disk root exists in code.
- Decision: the run keeps the coded `--screens-dir` option, and the
  preflight still proves each screen is found and byte-identical.
- Still open: resolving refs through the real store, to be done when
  the store is on disk for the tools.

am-28, am-29 and am-30 are done.
