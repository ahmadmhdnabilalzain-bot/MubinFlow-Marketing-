# Arabic and Gulf voice, names, numbers and dates

Verified: 2026-12-06

What the provider states: Eleven v4 and v3 list Arabic (`ar`);
Multilingual v2 lists Arabic with a UAE variant and Flash v2.5
carries the same set [S6]. No Gulf-dialect selector for speech was
found on the pages read. Gulf (Khaleeji) delivery must come from the
voice itself. The three-reader panel (the Gulf reader must pass) checks only
the wording
on the speech-to-text transcript; the accent stays "dialect not verified".
[judgment]

## Choosing the Arabic register

- Modern Standard Arabic (MSA) is the safe register for adverts,
  explainers, finance, health and anything a regulator may read.
  [judgment]
- A dialect only when the client asks (4rh, 4um); no generated voice
  speaks Emirati dialect in an ad. Khaleeji, when asked, needs a library
  voice described as Gulf and passing the gulf-reader's attested-usage check
  (`../gulf-reader/frameworks/attested-usage.md`) (Scribe transcript) before
  release. No model rates the accent (Gemini
  never touches Arabic), so write "dialect not verified" on the sheet and
  use MSA.
- Choose from the free library previews. A paid test line is an
  attempt (attempt-budget.md); never "test with a short line" as a
  habit.

## Rewriting an Arabic script for the ear

1. Short sentences, subject first; avoid long relative clauses.
   [judgment]
2. Write ambiguous words (names, homographs) with diacritics. The
   effect on this provider is untested; an automated check confirms the
   reading. [judgment]
3. Phonetic respelling inside Arabic script (a "sounds-like"
   spelling) is untested on these models; use a pronunciation
   dictionary or IPA instead, and an automated check confirms the result.
   [judgment]
4. One language per sentence. Put an English brand name in its own
   phrase with an ellipsis pause each side. [judgment]
5. No Latin digits or symbols inside Arabic lines (below).

## Voice notes (dated)

No score stands. A listening note of 2026-12-10 was made by Gemini
(`docs/benchmarks/routes/g20-arabic-gulf-voice-and-lipsync.md`) and is
withdrawn: Gemini never touches Arabic (`LEDGER.md` 4mn). Every Gulf
voice is "to test": read
back rhythm, number reading and the brand name on the client's own
line by speech-to-text and the reader panel. The same wording is in the
sound-designer's `frameworks/gulf-voice-shortlist.md`. [judgment]

## Names of brands and places

The provider's three forms of help [S1]:

- IPA inside forward slashes on v4: `"/ˈdʊbaɪ/"`. Include stress marks
  and wrap only the word. Results still vary by voice and phrase.
- Phoneme tags (CMU Arpabet or IPA): only on the
  `eleven_flash_v2` model; one tag per word.
- Alias tags and pronunciation dictionaries: replace a word with a
  spelling that sounds right. Searches are case sensitive and the
  first matching rule is used.

How a dictionary is made and attached: write a `.pls` lexicon file
(`<lexeme>` with `<grapheme>` and `<phoneme>` or `<alias>`),
upload it with `POST /v1/pronunciation-dictionaries/add-from-file`
(name and file; the response returns the dictionary `id` and
`version_id`) [S39], then pass up to three
`pronunciation_dictionary_locators` (`id`, `version_id`) on each
speech request [S9]. Keep one dictionary per client with brand,
product, area and staff names, each entry confirmed by the client.
Uploading is free of generation but the file is the client's data:
the host handles it. [judgment]

Place names to cover on Gulf scripts: Dubai, Abu Dhabi, Sharjah, Ajman, Ras Al
Khaimah, Fujairah, Umm Al Quwain, Al Ain, Jumeirah, Deira, Al Barsha, Khalifa.
[judgment] The agent cannot hear whether a name is right. How an Arabic name is
said is judged by the reader panel (back-translation and Gulf readers) even when
the viewer's report is sure, unless the brand sheet the client confirmed covers
that exact word. Prices read aloud are a viewer question; an automated check
confirms a price the viewer is unsure of.

## Text normalisation

The setting is `apply_text_normalization`: `auto` (default), `on`,
`off` [S9]. With `auto` the system decides whether to spell out
numbers, and a smaller model such as Flash v2.5 reads "$1,000,000"
less well than Multilingual v2 [S1]. Do not leave number reading to
the model: write numbers as words in the script and set `on`.
Normalisation works on the text. A transcript shows what the
transcriber heard, so it cannot confirm that a name or a stress was
spoken right (judging.md).

## Numbers, dates, prices and times: Arabic

- Every number as words, in the sentence's language: "ثلاثمئة
  وخمسون درهماً" for AED 350 (three hundred fifty dirhams). Say the
  amount, then the currency word; never "AED" as letters in an
  Arabic sentence.
- Dates: whole date in words, day first: "العاشر من ديسمبر" (the
  tenth of December). Avoid numeric dates: locale changes the
  reading [S1].
- Times: "الساعة الثالثة والنصف عصراً" (half past three in the
  afternoon); never "15:30".
- Phone numbers: digits in groups with commas between, each digit
  as a word [S1].
- Percentages and units as words. Hijri dates and holidays: write the
  name; a moving date follows the official UAE announcement; never let
  a generated voice state an unconfirmed date.
- URLs and handles: cut them; the renderer shows them on screen.

## Numbers, dates, prices and times: English

- Integers in words by group: "one thousand two hundred and fifty".
- Decimals: "three point five". Currency: "three hundred and fifty
  dirhams" for AED 350; "two thousand five hundred dirhams" for
  AED 2,500. Say "dirhams", not "A-E-D", unless the brand does.
- Years: "twenty twenty-six" (not "two thousand and twenty-six")
  unless the client says otherwise. Ranges: "ten to fifteen per
  cent", not "10-15%". Dates: "the tenth of December" in British
  speech [S1].
- Times: "half past three in the afternoon"; avoid 24-hour digits.
- Percentages: "fifteen per cent". Units spelled out: "kilograms".
- Phone numbers: groups of digits spoken singly with commas [S1].
- Acronyms: write the spoken form ("A C" or "air conditioning").

## Pace and length

- Plan 2.5 words a second (the settled speed). An Arabic read can run
  slower, about 110 to 130 words a minute: measure the first read
  against the slot. [judgment]
- Pace is fixed by the script on v4: cut words or lengthen sentences;
  see voice.md. Fit the script to the slot before the first call.
- Accept a read within about 5 per cent of the slot.

## Checks (see judging.md)

- The product's analysis supplies a timed transcript (Scribe v3 lists
  Arabic and gives word-level timestamps [S7]). Compare it to the
  script word by word. Key terms can prime the transcriber with the
  brand's names [S7]: a primed transcript can show the name as
  written even when it was said wrongly, so a transcript with
  priming cannot prove pronunciation.
- Missing transcript: write "speech not checked" and do not accept.
- Stress and MSA correctness: the reader panel on the transcript; what a
  transcript cannot show is written "not verified". Arabic names and dialect:
  the reader panel.
- A word that differs between transcript and script: do not retry
  until the sound is confirmed; the transcriber may be wrong.

## Failure modes

- Latin digits in an Arabic line.
- A brand name in Latin inside an Arabic sentence without a pause.
- Accepting an MSA read as Khaleeji.
- Trusting a keyterm-primed transcript for a name.
- Expecting an accent to carry from an English voice into Arabic: v4 does not
  carry it across [S2].
