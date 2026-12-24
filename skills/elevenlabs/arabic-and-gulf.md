# Arabic and Gulf delivery

Verified: 2026-12-10

For any Arabic line, and for English lines aimed at a Gulf audience.
General UAE facts live in [uae-market](../uae-market/SKILL.md); the
rules on advertising and consent in [compliance](../compliance/SKILL.md).

## What the platform states

- Eleven v4 and v4 Turbo list Arabic (`ar`) among 90+ languages [S1]
  [S10]. v3 lists it among 70+ [S1].
- Multilingual v2 lists Arabic with a UAE variant, but takes no
  `language_code` [S1][S2].
- No page names a Gulf, Khaleeji or Emirati form of Arabic as a model
  setting. The Arabic product page says only that it "can adapt to
  various regional Arabic accents" (a marketing claim) [S21].
- Cross-language rule on v4: a voice whose sample is in another language
  speaks Arabic fluently but without its original accent; a voice whose
  sample is Arabic keeps that accent [S10]. So the accent of a v4
  Arabic read comes from the voice's own training audio.
- Tags such as `[strong X accent]` are marked experimental and vary by
  voice [S8].
- Transcription: Scribe v3 lists 90+ languages [S1]; Arabic and its
  dialect handling were not read on a page [unverified].
- The platform states no figure for Arabic quality or accuracy. Anything claimed
  about Gulf quality must be measured by the voice step of the gulf-reader's
  attested-usage check (`../gulf-reader/frameworks/attested-usage.md`): Scribe
  transcribes the audio and the transcript must match the script; the
  accent is not rated by a model, so the sheet says "accent not verified".

## Which Arabic to write

The default is formal MSA. A dialect is written only when the client
asks for one, and then any asked. Social posts, ads and audio are in the
language or languages the client chose. No generated Emirati-dialect voice goes
in an ad. Within that, the forms are [judgment]:

1. Modern Standard Arabic (MSA): safe for government-linked, financial,
   legal, health, news-style and corporate lines; understood by every
   Arabic speaker; sounds formal.
2. Gulf colloquial (when the client asks): retail, food, social video
   and neighbourhood services; the script must be written in colloquial
   spelling, which a model will read more reliably the closer it is to
   a form it has heard.
3. Mixed (MSA frame, colloquial punch line; when the client asks): use
   sparingly, one colloquial phrase per piece.

Rule: choose MSA unless the client asks for a dialect; then the lines are
attested through the gulf-reader's attested-usage check
(`../gulf-reader/frameworks/attested-usage.md`), get a voice whose
sample is that dialect and pass its first 15 seconds through the voice step
before the full run [judgment].

## Script rules for Arabic speech

1. Write numbers as Arabic words, not digits; digits risk being read in
   English or in a different order [judgment]. Have the Arabic editor read each
   price and phone number before the
   one real run.
2. Add short vowel marks (tashkeel) only where a word can be read two
   ways or on names; full marking on a whole script can make a voice
   sound over-careful [judgment].
3. Brand names: try the Latin spelling inside the Arabic sentence first;
   if it is mispronounced, write the name in Arabic letters as people
   say it, or use an alias in a dictionary [S8][judgment].
4. English terms in Arabic sentences are read with the model's guess;
   keep them to names and a few terms ("Wi-Fi") and test each.
5. Punctuation: use the Arabic comma and full stops; one short sentence
   per breath; avoid long relative clauses [judgment].
6. Right-to-left characters in a request that contains audio tags: keep
   the English tag on its own, separated by spaces, so the direction
   marks do not swallow it [judgment].
7. Currency: "dirhams" spelled in Arabic after the number words.

## Voice choice for Arabic

1. Shortlist voices whose labels or samples are Arabic; each is rendered on the
   client's own line and read back by a captions transcript check and the
   three-reader panel.
2. Never judge a voice on English demo text.
3. Compare MSA and dialect lines on the same voice; many voices handle
   one well and the other badly.
4. Record which form each voice was approved for.

## Code-switching

Gulf listeners hear English words in Arabic speech daily. A model may switch to
an English accent for the foreign word and back. Judge this from the Scribe
transcript and the take itself: a small, natural switch is right; an abrupt
jump in voice quality is a fail.

## Review before release (required)

Every Arabic line passes the gulf-reader's attested-usage check
(`../gulf-reader/frameworks/attested-usage.md`) before release: words as
written, names, numbers, register, tone and any line that touches religion,
family or honour. Arabic copy for health, finance or tax claims has the same
review as English copy (see compliance) [judgment]. Risky Arabic is
avoided, not escalated. Delivery is checked by automated readers: the
three-reader panel and the OCR and shaping checks. The agent never marks
Arabic delivery "approved" itself; the client releases (release level,
LEDGER 4a).

## Calendar and tone

Tone and timing for Ramadan, Eid and National Day belong to
[uae-market](../uae-market/SKILL.md). For audio: keep music and effects
subdued in Ramadan pieces and avoid party sounds in daytime messaging
[judgment].

## Checking Arabic output (cheap tells)

- Digits or English words read out where Arabic words were written.
- Stress on the wrong syllable for common words; flat question tone.
- Gulf-sounding voice reading MSA with Levantine vowels, or the
  reverse: a regional mismatch a client will notice at once.
- Dropped definite articles or doubled consonants at word joins.
- Transcribe with Scribe and compare (see
  [transcription-and-alignment.md](transcription-and-alignment.md)); the
  check finds wrong words, not wrong accent.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Choosing

Read 2026-12-14 [S17404][S17408]: the vendor's Arabic page claims
voices that adapt to regional accents and gives no accuracy figure.

- Government, finance, legal, health: MSA, a voice whose sample is
  Arabic, the attested-usage check before release.
- Retail and social: MSA; a dialect only when the client asks, with a
  voice whose own sample has the accent; the accent comes from the voice, not a
  setting.
- English line for a Gulf audience: an English voice, names
  respelled through a dictionary.
- Mixed Arabic and English: split per language and join, or tag the
  switch; test both halves.
- Not suited: claiming Gulf quality from the vendor page; measure it.
