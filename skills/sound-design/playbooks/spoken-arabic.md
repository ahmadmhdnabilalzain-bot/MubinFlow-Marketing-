# Spoken Arabic

Read when any voice in the film speaks Arabic.

**Trigger:** a film with an Arabic voice-over, a spoken Arabic line,
or an Arabic version.
**Inputs:** `arabic-brand-sheet`, `copy-deliverable` (Arabic lines),
`rough-cut`, the cast voice.
**Output:** Arabic `voice` rows with the register, a transliteration
and the `arabic-editor`'s verdict.

## Steps

1. Read the register in the brand sheet and quote it. Done when the
   `sound-pass` states formal Arabic (MSA), or the dialect the client asked
   for, and where. No generated voice speaks Emirati dialect in an advert.
   ([registers](../frameworks/gulf-and-standard-arabic.md))
2. Write the spoken text: written for the ear; numbers and prices in
   words; English names and brand names keyed; diacritics only where a
   word has two readings. Send it to the `arabic-editor` before any
   request. Done when their verdict is agree or change.
3. Match voice and register: a dialect script needs a voice sampled from
   speakers of that dialect. Judge candidates from free library previews
   and ask the `arabic-editor`.
4. The model is `eleven_v4`; the adapter does not offer
   `eleven_multilingual_v2`, which cannot be told the language.
   ([models](../frameworks/speech-models-and-settings.md))
5. Fit the film: Arabic lines run longer in time; check slots before
   choosing the take. Place the sound so the Arabic caption leads or
   matches the word ([captions](../../video-production/SKILL.md)).
6. Check the transcript: speech-to-text on the take against the script.
   A name read wrong is a fail, not a nuance.
7. Final: the `arabic-editor` listens through the transcript and
   transliteration; the lettering and the final listen are held for
   machine check ("Still to confirm"). Done when the open items say so.

## Decision points

- The client's reader dislikes the accent: change the voice or the
  register; do not tune settings to hide it.
- Mixed Arabic and English in one line: split, make apart, join in
  the edit with a 0.15 to 0.25 s gap. [judgment]
- A religious phrase or greeting: only as the sheet allows.
- Gulf wanted, no Gulf voice found: do not fake it with a Modern
  Standard voice; use formal Arabic (MSA) and tell the Director.
- Emirati dialect asked for in an advert: do not write or voice it; the
  client may supply their own Emirati speaker. Otherwise use MSA.

## Choosing

- Register: formal Arabic (MSA), for every kind of film and audience.
  A dialect only when the client asked for it (never Emirati by a
  generated voice in an advert).
- Diacritics: only on a word with two readings (a name, a verb
  form). Full diacritics fit a teaching film, not an ad, and a
  model may read them oddly.
- Model: `eleven_v4` for every line; write prices and dates as words.
- Bilingual line: split, make apart, join with 0.15 to 0.25 s. One
  request per language fits; a mixed request risks the wrong
  accent mid-line.
- No dialect voice passes: formal Arabic (MSA) and tell the Director. An
  MSA voice labelled with a dialect fails the attested-usage check.

## Failure modes

- Reviewing the Arabic text only, not the spoken take.
- Digits read in English inside an Arabic line.
- One voice for Arabic and English that is excellent in one only.
- No Arabic gate: Arabic the gate has not passed is not shown.

**Effort:** add 1 hour to a film with Arabic speech.
