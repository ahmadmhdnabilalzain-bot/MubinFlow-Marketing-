# Run the Arabic gate (no native reviewer)

Verified: 2026-12-14

## Trigger

Any piece that carries Arabic is about to be passed or handed over:
a caption, advert, page text, voice script, title, subtitle file,
card or sheet. There is no native Gulf Arabic reviewer (ledger 4hz),
so this gate stands in for one. It never says a native speaker read
the piece; the client sees "checked by automated readers".

## Inputs

- The final Arabic as plain text, and the rendered file if it has one.
- The brief's English intent and the signed-off brand sheet.
- The reader panel's result (`packages/reader-panel`), which already
  holds the three blind Claude readers and the drift call.

## The five steps

Order is fixed. A failed step stops the later ones until the fix is
made and the piece is re-run from step 1.

### 1. Text hygiene (script)

Who: the Arabic editor runs `scripts/text-hygiene.mjs <file>`.

It reports findings with line, column and index: mixed digit sets
(Arabic-Indic against Western in one piece, Persian digits), Latin
`,` `;` `?` in an Arabic run, bidi control marks (overrides are
errors, isolates and marks warn), tatweel misuse (repeated, at a word
edge, after a letter that does not join), Persian or Urdu ی ک ھ ہ ے,
ya and alef maqsura swaps at word end (the listed words in the
[spelling framework](../frameworks/spelling-agreement-grammar.md); the
ambiguous علي and إلي warn), and doubled spaces. [S1][S2][S6]

Done when: the script exits 0 (no error finding), and every warning
is either fixed or named in the review with the sheet entry that
allows it (a bidi mark a mixed line needs, a decorative tatweel).

### 2. Dialect word list (script)

Who: the Arabic editor runs `scripts/dialect-markers.mjs <file>`.

The table is short on purpose: every row cites a dictionary label, and
a word with no citable label is not in it. A marker found in Gulf
copy blocks; a Gulf marker is counted as support, never required, and
still needs the sheet's leave ([placement](
../frameworks/gulf-dialect-by-placement.md)).

| Word | Variety | Source |
|---|---|---|
| ده | Egyptian, "this" (m.) | [S39001] |
| دي | Egyptian, "this" (f.) | [S39002] |
| عايز | Egyptian, "wanting" | [S39003] |
| بتاع | Egyptian, "of" | [S39004] |
| دلوقتي | Egyptian, "now" | [S39005] |
| هلق | Levantine, "now" | [S39006] |
| هيك | Levantine, "so, thus" | [S39007] |
| كتير | "very": Egyptian and Levantine (warns) | [S39008] |
| وايد | Gulf, "very, many" (support) | [S39009] |
| الحين | Gulf, "now" (support) | [S39010] |
| مب | Emirati negator (support) | [S15602] |

Not in the table, because no source was read for it: إزيك, شو بدك and
other Levantine or Egyptian words. The editor adds a row only with a
source in `sources.md`. شو is not a marker here: it is also heard in
the UAE (gulf-reader pack, `emirati-markers`).
A word on no table stays `unsure` with the attested-usage check.

Dialect models are not used: Lahja (MARBERT) is non-commercial,
the CAMeL-Lab NADI model is unstable on short Gulf lines, and neither
has published UAE accuracy; the Gumar corpus is research-only.
Considered, not used. [S39012]

Done when: no `avoid` marker with severity error remains, each `كتير`
warning is read in its line (adverb "very" is replaced; a plain
adjective is kept), and the Gulf count is recorded beside the sheet's
register.

### 3. Second check by Claude Opus (playbook)

Who: the system sends the Arabic to Claude Opus (the `arabic-second`
seat of `org/runtime.json`, `claude-opus-5-5`); the Arabic editor
records the answer. Claude Sonnet wrote it and Opus checks it.
Gemini never touches Arabic (`LEDGER.md` 4mn): no Arabic text,
speech or lettering goes to a Gemini model. No agent holds a key;
this unit makes no call.

Blind: Opus gets the Arabic, the audience and channel, and the
brief's English intent. It never gets the Sonnet writer's reasoning,
the panel's findings, or the sheet's verdicts. Ask in one call,
numbered, JSON with a schema, "not-answered" allowed. Questions:

1. Spelling and grammar: list each error with the quoted span.
2. "Natural Gulf, or translated?": per line, yes, no, unsure, and
   the phrase that reads translated.
3. Back-translation: the English meaning of each line, written
   without sight of the brief. A separate call compares it with the
   brief's intent and marks drift, the same shape as the panel's.

Combine with the Claude panel: both `passed` and no drift in either is
`passed`; both `failed` is `failed` and goes back to the writer; any
other combination, including a line one reader flags and the other
passes, is **unsure** (step 5). Done when both answers are recorded
for every line, with model names and dates.

### 4. Rendered check (playbook)

Who: the system, using `packages/arabic-check` (render in the real
font, shaping, Tesseract `ara` read-back) and a Claude Opus vision
read.

1. Render the real file (page, picture, frame or PDF page).
2. Claude Opus reads the image back as text, told nothing of the
   source.
   It is the main read: classic OCR is weak on Arabic, and vision
   models beat it on character error rate. [S39011]
3. Tesseract `ara` reads it too, only as a cheap second read that
   flags. A word it misses is sent as a crop to the vision read; the
   flag clears only if that read matches the source.
4. Normalise both reads and the source the same way (marks, tatweel,
   alef, ya and ta marbuta forms, digits, punctuation, as
   `arabic-check`'s normaliser does) and compare word by word.

Any mismatch the vision read confirms blocks hand-over. Add the
shaping findings from `arabic-check` (missing glyph, cut join, wrong
order, digits, page signs). Done when the vision read equals the
source after normalising, every Tesseract flag is cleared or fixed,
and `arabic-check` is not `failed`. A word-level `unsure` from OCR
alone is recorded, never hidden.

### 5. "Unsure" goes to the account manager

Who: the Arabic editor writes the finding; the Account Manager takes it
to the client. Never shipped as passed.

Always unsure: puns and wordplay; religious wording and blessings;
national or royal wording; any disagreement between the two readers; any word on
no
table. Write each as: the quoted line, why it is unsure, the plain
alternative that avoids it, and what the client is asked. The system
uses the plain line, or leaves the line out, until the client answers
in writing. The client's answer is a decision, not a native review.

Done when every unsure item is answered, replaced or removed, and
re-run from step 1 on any changed line.

## What the gate cannot catch

- Sound, rhythm and how a voice reads it; how a platform joins
  letters.
- A wrong claim, price or legal line that is well written.
- A word that is Gulf and wrong for this family, or a new slang
  word: absence from the table is not proof of Gulf.
- Meaning both model families share a blind spot on; they are two
  families, not a person.
- Whether Emirati sounds right to an Emirati.
- A mark the script allows because the sheet says so.

A "passed" from this gate means: every automated step passed and every
doubt was answered. It claims no compliance, certification or
regulator acceptance.
