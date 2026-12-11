ROLE: WORKER

# Round 45

Branch base: `claude/gallant-ptolemy-ow2xx9`. Report to session
`session_013JoX2f6CmJZ8tHqNeYqcwr` with send_message: what changed,
checks run with their results, anything left open.

Why: the owner decided (`LEDGER.md` 4er) that no person is in the
loop. Every check that waited for a person (a native Arabic reader, a
stranger shown the logo) becomes an automated check. Read 4er first.
Rules for every unit:
- Never write that a native speaker, a person or a human checked
  anything. Client-facing wording is "checked by automated readers".
- No live model call and no key: model readers run through the
  `ModelSession` port of `@payroll/marketing-runner` (see how
  `packages/eval-run/src/judge.ts` uses it) and are tested with
  recorded answers (`LEDGER.md` 4eg).
- Dependencies only under MIT, ISC, BSD or Apache-2.0. Downloaded
  data (OCR language data, fonts) goes under the package's `.cache/`
  and is never committed. A test that needs downloaded data skips
  with a clear reason when it is absent; all other tests run.
- Lines at most 80 characters, files about 300 lines, functions
  about 30. British spelling.

## AR1. Arabic by machine: render, read back, shape

Files: new `packages/arabic-check/**` only (you may depend on
`@payroll/marketing-vector-kit` for fonts and rendering; do not edit
it).
Build the machine half of the Arabic check:
- **Read-back**: take text plus a font (or a rendered PNG, or a
  page URL on 127.0.0.1 rendered with playwright-core and the
  pre-installed Chromium), render it, OCR it with tesseract.js
  (Apache-2.0, `ara` and `eng` data in `.cache/`), normalise both
  sides (tashkeel, tatweel, alef and yaa forms, digits) and compare
  word by word. Report each word that does not read back, with a
  crop. Run at the sizes asked (default 16, 24, 32, 64 px).
- **Shaping**: with harfbuzzjs (MIT) shape each run: no `.notdef`
  glyph; letters that should join do join (contextual forms used);
  runs are right to left; digits are the set the brief chose
  (Arabic-Indic or Western), never mixed in one run; no Latin
  punctuation inside Arabic runs where an Arabic form exists
  (comma, question mark, semicolon).
- **Page signs**: `lang="ar"` and `dir="rtl"` on Arabic blocks,
  Arabic text is DOM text (not an image), the face is loaded.
- Output `arabic-check.json` and `.md`: verdict `passed`, `failed`
  or `unsure` (read-back below a threshold you set and justify),
  with every finding located.
- Tests: fixtures with planted faults (a missing glyph, broken
  joins from a zero-width non-joiner, reversed order, mixed
  digits, Arabic as an image). Use an OFL Arabic font fetched to
  `.cache/` (vector-kit's font loader shows how).
CLI: `pnpm --filter ./packages/arabic-check check <input> --out dir`.
README with the command and the limits (it checks letters and
shaping, not meaning; the reader panel judges meaning).
Done when typecheck, vitest and `node tools/check-lines.mjs` pass
and `pnpm install` leaves the lock consistent. 120 minutes. Branch
`claude/r45-ar1`.

## AR2. Arabic by a blind reader panel

Files: new `packages/reader-panel/**` only.
Build the reader half: a panel of three blind model readers who
read every word of a finished Arabic piece apart from each other:
- **Editor reader**: loads the `arabic-editor` pack; spelling,
  grammar, the brand sheet.
- **Gulf reader**: loads the `gulf-reader` pack; register,
  dialect, address, sensitivity.
- **Back-translation reader**: given only the Arabic, writes the
  English meaning; a fourth call (no Arabic shown) compares that
  with the source brief's English intent and marks drift.
Each reader sees only the piece, its audience and channel, never
the other readers' answers or who wrote the piece. Each returns a
fixed JSON shape (zod): verdict `passed`, `failed` or `unsure`,
findings by line with a quoted span, a suggested fix.
Decided:
- The piece passes only when all three pass and the back-translation
  shows no drift. Any `failed` or `unsure` returns the findings to
  the writer for a rewrite; at most 2 rewrite rounds, then the piece
  is refused with the findings.
- **Risk classes are avoided, not escalated**: legal, religious,
  royal, national and health wording (a word list in the package,
  plus any reader flagging it) is never passed by the panel; the
  result is `refused-risky` with the span, so the system rewrites to
  avoid the claim or leaves it out and tells the client.
- Answers that do not parse are a failed reading, retried once.
- Records: every reading kept with its model name, time and cost.
Export `readPanel(piece, opts)` and the types. Tests with recorded
answers covering: all pass; one unsure; disagreement then a rewrite
that passes; two failed rewrites then refusal; a risky word; a
malformed answer. README with the rules above.
Done when typecheck, vitest and `node tools/check-lines.mjs` pass
and `pnpm install` leaves the lock consistent. 120 minutes. Branch
`claude/r45-ar2`.

## ST1. A stranger, by machine, for a logo

Files: new `packages/stranger-test/**` only (you may depend on
`@payroll/marketing-vector-kit`; do not edit it).
Build the automated stranger test for a mark (SVG in):
- **Small and blurred**: rasterise at 16, 24, 32 and 64 px and with
  a Gaussian blur series. Measure how far the silhouette survives
  (perceptual hash distance from the 256 px reference) and whether
  the mark is confused with any mark in a comparison set (give a
  small set of plain generic marks you draw yourself: circle,
  shield, leaf, wave, letter-in-box; nothing copied).
- **Read-back port**: define `ReadBack = (png, lang) =>
  Promise<string>`; the name must read back at each size. Do not
  implement OCR here (round 45 AR1 does that; the lead wires it);
  test with a fake.
- **Blind viewers**: N (default 5) model viewers through the
  `ModelSession` port, each shown the mark once with no brief, asked
  in a fixed JSON shape: what name it reads, what sector, three
  words for its feeling. Score name read (exact after normalising),
  sector match against the brief, feeling words against the brief's
  intended words. Pass line: name read by at least 4 of 5 at full
  size and 3 of 5 at 32 px; sector placed by at least 3 of 5.
- **Guide task**: a model given only the short guide page (text and
  images) places the mark on 3 layouts (light, dark, photo) as JSON
  (position, size, colour version); a checker measures clear space,
  minimum size and colour rule from the guide's numbers. Pass: 3 of
  3 placements correct.
- Output `stranger.json` and `.md`, each result with its evidence.
Tests with recorded viewer answers and fixture marks. README.
Done when typecheck, vitest and `node tools/check-lines.mjs` pass
and `pnpm install` leaves the lock consistent. 120 minutes. Branch
`claude/r45-st1`.

## ST2. The rules say automated readers, not people

Files: new `docs/standards/automated-review.md`;
`skills/quality-reviewer/**`, `skills/gulf-reader/**`,
`skills/arabic-editor/**`, `skills/logo-designer/**`,
`skills/cro-specialist/playbooks/arabic-native-review.md` (rename it
`arabic-reader-review.md` and fix every link to it in
`skills/cro-specialist/**`), `skills/operations-manager/playbooks/
sign-off-gates.md`, `docs/standards/skill-matrix-*.md`,
`docs/standards/hand-offs.md`, `org/release-policy/**`, and
`evals/<pack>/**` for the packs named here only.
1. Write `automated-review.md`: the checks that replace each
   person (machine Arabic check, blind reader panel, risk classes
   avoided, machine stranger test, blind guide task), the pass line
   of each, and the honesty rule (never say a person or native
   speaker checked; say "checked by automated readers").
2. Website standard line 9 (`skills/quality-reviewer/frameworks/
   website-standard.md`): replace "a person read every word" with
   "the machine Arabic check and the reader panel both passed".
   3 when all of line 9 holds.
3. Logo sheet (`skills/quality-reviewer/checklists/logo-sheet.md`)
   line 6 and its notes and `hold` rule: the Arabic line can reach
   full marks when the machine check reads the word back at every
   size and the panel passes; the hold for "a person" goes; the stop
   "the Arabic reads a wrong word" stays and is now decided by the
   machine read-back and the panel.
4. Every "a native reader", "a person reads", "a stranger" used as a
   check in the files in scope becomes the matching automated check
   from `automated-review.md`. Where a pack says "a person releases
   it" for legal, religious or royal wording, it now says the system
   avoids that wording or leaves it out and tells the client.
5. Keep the `gulf-reader` honesty paragraph true: it is a model and
   says so.
Done when `node tools/validate-pack.mjs` passes for every pack you
touched, `npm run gen` leaves no diff you did not commit, and
`node tools/check-lines.mjs` passes. No claim of compliance,
certification or regulator acceptance. 90 minutes. Branch
`claude/r45-st2`.
