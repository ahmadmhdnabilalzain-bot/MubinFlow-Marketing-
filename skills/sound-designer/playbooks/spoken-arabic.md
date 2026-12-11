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
   `sound-pass` states: standard, white dialect, or Gulf, and where.
   ([registers](../frameworks/gulf-and-standard-arabic.md))
2. Write the spoken text: written for the ear; numbers and prices in
   words; English names and brand names keyed; diacritics only where a
   word has two readings. Send it to the `arabic-editor` before any
   request. Done when their verdict is agree or change.
3. Match voice and register: a Gulf script needs a voice sampled from
   Gulf speech. Judge candidates from free library previews; ask the
   `arabic-editor` and, for a Gulf line, the client's reader through
   the `account-manager`.
4. Decide the model free: `eleven_v4` against `eleven_multilingual_v2`
   from the dated sources and the listening notes, for the film's hardest
   line (a price and a name); no paid side-by-side. Done when you can
   say which and why. ([models](../frameworks/speech-models-and-settings.md))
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
- Gulf wanted, no Gulf voice found: do not fake with a standard
  voice; use the white dialect and tell the Director.

## Failure modes

- Reviewing the Arabic text only, not the spoken take.
- Digits read in English inside an Arabic line.
- One voice for Arabic and English that is excellent in one only.
- No review: Arabic goes to a client's own look before it runs.

**Effort:** add 1 hour to a film with Arabic speech.
