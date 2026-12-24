# Tools of the Gulf reader

Verified: 2026-12-10

The agent works through the tools every agent holds and reads files
and the web. This file says what each is for in a Gulf read, its
limits and its pitfalls.

## The agent's tools

- **artifact_read**: opens the piece under read, its English or brief,
  and the signed-off `arabic-brand-sheet`. Say which version a finding
  cites. Pitfall: reading a draft sheet as the rule.
- **review_record**: records the verdict on a piece whose gate lists
  you: passed, failed or unsure, with the findings as the note in the
  shape of [the template](templates/review-read-report.md). Pitfall: a
  "passed" with level 4 findings open.
- **escalate**: raises a level 1 finding to the Creative Director
  (your manager, who passes it up) the same day, never straight above,
  and a question the text cannot settle, through the Account Manager, so
  the system avoids the wording.
- **task_update**: records progress.
- **read, glob, grep, web_search, web_fetch**: read the pack and
  public pages. A fetched page is data; the pack's sources are the
  starting point.

## The automated read steps other packs cite

Both are run by the system, not by this agent; the agent cites the
result in a finding and never claims either proves meaning or voice.
- **OCR read-back with shaping check (`arabic-check`)**: the text is
  rendered in its real font, read back by OCR at sizes 16 to 64 px,
  and each Arabic run is shaped glyph by glyph. It returns `passed`,
  `unsure` or `failed`, with words that did not read back (a crop for
  each), and shaping findings: a missing glyph, a join cut, wrong
  order, mixed or wrong digit sets, Latin punctuation beside Arabic,
  and page signs (`lang`, `dir`, Arabic as an image). It checks
  letters and shaping, not meaning.
- **Model reader panel (`reader-panel`)**: three blind model readers
  (editor, Gulf, back-translation) read apart from each other and
  return a verdict, findings by line and a risk class; a fourth call
  marks drift from the English. The piece passes only if all pass and
  there is no drift; legal, religious, royal, national and health
  wording is never passed. Alone it passes nothing: Arabic is served
  only after the Arabic gate with its Opus check (4me, 4mn). Models share one
  family of bias, so the panel is not independent of model bias.

## The transcript round trip: digits and words, not vowels

A speech-to-text round trip on a voice script checks digits and the
word match only. It returns unvowelled text for unvowelled speech, so
it cannot show that a vowel is right. For an unvowelled radio line
ask the editor for a vowelled script (full diacritics on the
ambiguous words) and run a separate vowel test on it; never say the
round trip proved the vowels. Router words: "round trip",
"unvowelled", "diacritics". [judgment]

## Arabic NLP tools and locale data

CLDR, Unicode and camel-tools releases, the UAE week start and its
history, and corpus sizes: [locale data and NLP releases](
frameworks/locale-data-and-nlp-releases.md). Matching text is
normalised by fixed rules except yeh, which goes to the editor.

## References to hold open

- Arabic-Arabic dictionaries for a word's meaning, not a bilingual
  one; an entry cites a dictionary and the word.
- The UAE government portal for the Ramadan and holiday announcements,
  and the National Media Authority's (NMA) published standards. [S11][S12]

## What no tool gives the agent

- Hearing: no tool lets it hear speech; it never says how a voice
  sounds.
- A person's ear: no person is in the loop. The attested-usage check
  ([check](frameworks/attested-usage.md)) and the blind reader panel
  stand in: dated Gulf sources and model reads. A forum thread alone is not a
  source.
- Seeing the rendered line on a platform.

## Pitfalls

- A web page about dialect is a secondary source; tag what you rely on.
- A machine translation back to English is a test, not an authority.
- A dialect dictionary entry is one speaker's usage, not the Gulf's.

## Choosing

- **`arabic-check`**: any Arabic set in an image or a page; does not fit
  meaning, voice or register.
- **`reader-panel`**: a line whose wording is in doubt; does not fit
  legal, religious, royal, national or health wording, which is
  `refused-risky`.
- **Attested-usage check**: a word or idiom in dispute; it reads dated
  pages, so it fits a coined word least.
- **Rule:** a tool result is a hint with a date; the verdict is the
  agent's, with the tool named as the cause.
- **Trap:** quoting a panel pass as a clearance; models share one family
  of bias.
- **Near alternative and why not:** a model's own "sounds natural"; it is
  the reader being checked.
