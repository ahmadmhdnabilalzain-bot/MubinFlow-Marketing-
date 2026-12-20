# Arabic check by a tool (LEDGER 4vi)

The owner: there will never be an Arabic reviewer or reader. Every
Arabic line a client sees is checked by an automatic tool before it is
shown. UAE only (4fq): the rules know no other country's words.

## What we compared

Licence must allow commercial use. Catch rates are from our own
vetting (`lab/w-arabic/vet/RESULTS.md`, held-out set: 27 planted
faults, 39 good lines); none of these tools has an Emirati model.

- **Hunspell + Ayaspell `ar`**. Licence GPL 2 / LGPL 2.1 / MPL 1.1
  (its copyright file). Catches spelling (hamza, ta marbuta, unknown
  words): 10/27, no false alarm. Install: `apt install hunspell
  hunspell-ar`, seconds.
- **LanguageTool `ar`**. LGPL 2.1. Spelling, some agreement,
  typography: 13/27, 5 false alarms. Needs Java, a separate zip and a
  local server.
- **CAMeL Tools** (NYU Abu Dhabi). MIT for the code; the data has its
  own terms. Morphology and agreement: 12/27, 2 false alarms. Needs
  Python, a build workaround and a data download.
- **CAMeL dialect model**. MIT. Spoken words: 17/27 but 14 false
  alarms on good lines; too noisy, dropped.
- **PyArabic, Qalsadi**. GPL (PyPI metadata): helper libraries, not
  checkers, and GPL; not used.
- **Farasa** (`farasapy` 0.1.1). Licence not stated in its metadata;
  segmenting only; not used.
- **arabic-reshaper**. MIT, but shaping only, not a checker.

What none of them does: agreement of subject and verb, meaning,
register, gender and number across a sentence. Together the three that
work caught 21/27 with 7 false alarms in 39 good lines.

## The pick

`tools/arabic-check.mjs` runs two layers, both on this machine:

1. **Hunspell with Ayaspell** (`ar_AE`, the same dictionary as `ar`):
   the one checker CI can install in seconds with `apt`, with no false
   alarm on the held-out set. It is the spelling net.
2. **Our own rules** (`tools/arabic-check-rules.mjs`), which the
   vetting showed catch what the dictionaries cannot (punctuation 4/4,
   spoken words 3/6): Latin comma, semicolon, question mark and
   straight quotes in Arabic; a space before or no space after an Arabic
   mark; doubled space, repeated word, repeated marks; Latin glued to
   Arabic; hidden direction controls; Arabic-Indic and Latin digits in
   one line, Persian digits; another country's spoken words (Egyptian,
   Levantine, Iraqi, Maghrebi, Saudi and Kuwaiti) and the Gulf spoken
   register in formal copy; a brand or platform spelt in Arabic
   letters (4pu), with the agreed Arabic app name «مبين فلو» (4du)
   allowed.

Why not LanguageTool and CAMeL Tools in CI: they caught more, but they
need Java, a Python build workaround and large data downloads, and
they raise false alarms we would have to tune out. They stay where
they already live, in the Arabic gate (`packages/arabic-gate`), for
the gate's own runs. A false positive of Hunspell is cleared in
`tools/arabic-check-allow.json` with a written reason; a word without
a reason does not pass the test.

## How it runs

- `npm run arabic`, or `node tools/arabic-check.mjs [--json]
  [--no-spell] [file...]`; `--text "جملة"` checks one line. No file:
  every client string (apps/web `ar.json`, `org/client-arabic`,
  `org/*client-lines*.json`, `packages/*/texts`).
- Library: `checkLines([{ id, ar }])` and `checkText(text)`.
- Exit 1 on a finding, and also when the dictionary is missing: a check
  that skips is no check.
- In `npm run check` through `check:n2` (inside `check:a`). The CI
  workflow `check.yml` now installs `hunspell hunspell-ar` with the
  `apt-get install` it already ran for `ffmpeg`.
- Test: `tools/arabic-check.test.mjs` plants a fault in a client file
  and fails; it also fails on any finding in the real strings.
- Scan counts before and after: `docs/verification/w-arabic-check.txt`.
