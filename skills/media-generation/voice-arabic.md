# Arabic and Gulf voice, names, numbers and dates

Verified: 2026-12-06

What the provider states: Eleven v4 and v3 list Arabic (`ar`);
Multilingual v2 lists "Arabic (Saudi Arabia, UAE)" and Flash v2.5
carries the same set [S6]. What it does not state on the pages read:
a way to select a Gulf dialect for speech. Treat Gulf (Khaleeji)
delivery as something the voice itself must carry, and test it.
[judgment]

## Choosing the Arabic register

- Modern Standard Arabic (MSA) is the safe register for adverts,
  explainers, finance, health and anything a regulator may read.
  It is understood across the Gulf and avoids dialect errors.
- Khaleeji dialect suits lifestyle, retail and social pieces for a
  Gulf audience, but only if a native voice from the library
  actually speaks it. Choose by listening-equivalent evidence: the
  voice's library description, then a short test.
- You cannot hear. Obtain judgment of dialect from a native speaker
  through the person-release step before a Khaleeji piece goes out
  (video-production pack says the same for Arabic voices). When no
  native check is possible, write "dialect not verified" on the
  sheet and use MSA. [judgment]

## Script rewrite for the ear (Arabic)

1. Write with full diacritics on any word whose reading is
   ambiguous (a name, a homograph). Diacritics steer the reading;
   test the first output. [judgment]
2. Short sentences, subject first. Avoid long relative clauses.
3. Use one script, one language per sentence. Mixed Arabic-English
   lines are read with the wrong accent on either half: place
   English brand names in their own phrase with a pause (ellipsis)
   either side. [judgment]
4. Latin acronyms: spell as letters in Arabic form or as the spoken
   words ("إي سي" or "التكييف").
5. Remove digits written in Latin where the voice reads Arabic:
   write the number in words in the language of the sentence.

## Names of brands and places said correctly

- ElevenLabs offers pronunciation help in three forms: IPA inside
  forward slashes on v4 (`"/ˈdʊbaɪ/"`), CMU Arpabet or IPA phoneme
  tags (only on the `eleven_flash_v2` model), and alias tags or
  pronunciation dictionaries that replace a word with its spoken
  spelling [S1].
- Use IPA on v4 for each brand or place name that a model may say
  wrongly. Write the IPA with stress marks, wrap the word only, and
  test it: results vary by voice and phrase, so generate more than
  once if it matters [S1]. The page itself says to test important
  pronunciations with your chosen voice [S1].
- Pronunciation dictionaries (`.pls` or text): case-sensitive, and
  only the first matching replacement is used [S1]. Keep one
  dictionary per client with brand names, product names, areas and
  staff names, each entry confirmed by the client.
- Alias tags for models without phoneme support: write the word as
  it should sound, or replace "UN" with "United Nations" [S1].
- Place names to check on every Gulf script: Dubai, Abu Dhabi,
  Sharjah, Ajman, Ras Al Khaimah, Fujairah, Umm Al Quwain, Al Ain,
  Jumeirah, Deira, Al Barsha, Khalifa. If the voice stumbles, the
  fix is a dictionary entry, never a second guess in the wording.
  [judgment]
- Names of people: ask the client how they say it, once, and record
  it in the dictionary.

## Numbers, dates, prices and times

- The provider's text normalisation is on by default, and a smaller
  model such as Flash v2.5 reads "$1,000,000" worse than Multilingual
  v2, which reads it as a human would [S1]. Do not leave number
  reading to the model on a client script.
- Write every number as words in the script, in the language of the
  sentence: "ثلاثمئة وخمسون درهماً" for AED 350; "three hundred and
  fifty dirhams" in English. Gloss: three hundred fifty dirhams.
- Prices: write the amount, then the currency word. Never "AED" as
  letters in an Arabic sentence.
- Phone numbers: digits in groups, with commas between groups, as
  the provider's own examples do ("five five five, five five
  five") [S1]. In Arabic write each digit as a word.
- Dates: write the whole date in words, with the day first as a
  Gulf listener says it: "العاشر من ديسمبر" (the tenth of December).
  Avoid numeric dates like 10/12: locale ambiguity changes the
  reading [S1].
- Times: "الساعة الثالثة والنصف عصراً" (half past three in the
  afternoon). Never "15:30".
- Percentages and units: words ("عشرة بالمئة", "ثلاثة كيلوغرامات").
- Hijri dates and holidays (Ramadan, Eid): write the name; confirm
  the date from the client or the calendar pack; never let a
  generated voice state a date the sheet has not confirmed.
- URL or handle: spoken as words; better, cut it and let the
  renderer show it on screen.

## Pace and emphasis

- Arabic reads slower than English per word; budget about 110 to
  130 words a minute for narration. [judgment]
- Use ellipsis for a pause, capital letters do not exist: for
  emphasis, restructure the sentence so the key word ends it.
- Keep `speed` between 0.9 and 1.1 (range 0.7 to 1.2) [S1].

## Checks (see judging.md)

- Transcribe the output with Scribe v3, which lists Arabic and gives
  word-level timestamps, and supports up to 1,000 key terms to
  prime brand names [S7]. Compare to the script word by word.
- Missing transcript: write "speech not checked" and do not accept.

## Failure modes

- Latin digits in an Arabic line.
- A brand name spelled in Latin inside an Arabic sentence with no
  pause.
- Accepting an MSA read as Khaleeji.
- Using the same voice for English and Arabic and expecting the
  same accent: v4 speaks the target language fluently and does not
  carry the clone's accent across [S2].
