# Pronunciation hints for speech engines

Verified: 2026-12-14

Read when a script will be spoken by a text-to-speech engine and a
word, a name or a brand can be read more than one way. The voice-script
playbook holds the review; the diacritics framework holds when marks
help. This file gives the ladder from a cheap fix to a phoneme tag, the
markup the standards and one vendor define, and the traps. The editor
cannot hear audio itself: it checks the transcript, as the
generated-speech playbook says; code and the listening tool check the
sound, never a person.

## Map

- Why engines guess; the ladder; the markup; Arabic traps; checking;
  Choosing.

## Why engines guess

Written Arabic omits short vowels. An engine picks one reading from
context, and picks wrongly on names, rare words and words that read
two ways: `كتب` (he wrote / books), `علم` (flag / knowledge / he knew).
Brand names in Latin letters inside an Arabic line are another source
of error. A fix is chosen by cost, not by cleverness.

## The ladder

Climb only as far as the word needs.

1. **Reword.** Remove the ambiguity: `الكتب الجديدة` shows the
   plural, `كتب الموظف` the verb. Costs nothing; first choice.
2. **Mark the word.** Add the minimum marks to the one ambiguous word:
   `كُتُب`, not the whole line. Rule and trap are in the
   [diacritics framework](../../frameworks/diacritics.md).
3. **Respell with an alias.** Write the pronunciation in plain Arabic
   letters: a brand `Rasid` as `راصد`. A custom lexicon holds this as an
   alias for a grapheme [S10011]. Cheap and engine-neutral.
4. **Phoneme tag.** SSML `<phoneme alphabet="ipa" ph="...">word</phoneme>`;
   the standard says the alphabet attribute is optional, valid values
   are `ipa` or a vendor string `x-organization`, and `ph` carries the
   phones [S10010]. One vendor lists `ipa`, `sapi`, `ups` and `x-sampa`
   [S10011]. An unrecognised phone returns an HTTP 400 for invalid SSML,
   so a wrong symbol fails the whole request [S10011].
5. **Lexicon.** For a term that returns across many scripts, put it
   in the engine's lexicon once, with grapheme, alias or phoneme
   [S10011].

Rule: use the lowest rung that fixes the word. Starting point: rung 1
for every flagged word, then 2. Depart upward for names and brands
(3 or 4). Trap: marking the whole script with diacritics; the engine
then follows marks that may be wrong and the text is harder to review.

## The markup

- Standard SSML 1.1: `phoneme` with `ph` and `alphabet` [S10010]. Which
  engine accepts which alphabet is vendor-specific; test a one-word
  file before a batch.
- Vendor lexicon files carry `grapheme`, `alias`, `phoneme` elements
  [S10011]. The `alphabet` of the lexicon may be limited to `ipa` and
  one vendor alphabet: read the current page for the chosen engine.
- Keep the hints in a separate sheet, not in the shared script, so a
  script stays readable and the hint can change without a rewrite.

Not run: no speech engine was available in this session, so no tag in
this file was synthesised. The IPA below is a starting point [judgment]:

| Word | Starting IPA | Note |
| --- | --- | --- |
| `محمد` | `muˈħammad` | the `ح` is a pharyngeal fricative |
| `عبدالله` | `ʕabdulˈlaːh` | `ع` is not a glottal stop |
| `عمر` | `ˈʕumar` | `عمرو` is `ˈʕamr`, one letter more |

Confirm each through the Arabic gate (4me); the pack's Gulf reader checks fit.

## Arabic traps

- **Dialect or MSA.** A Gulf voice may say `ج` as `y` and `ق` as `g` in
  speech; whether the brand voice does is a decision in the sheet
  ([dialect by placement](../../frameworks/gulf-dialect-by-placement.md)),
  not the editor's. Never apply a dialect reading to a formal script.
- **Numbers.** Written as words they follow the case table in
  [writing for the ear](../../frameworks/writing-for-the-ear.md); digits
  are read by the engine's own rule and can come out wrong.
- **Names that differ by one vowel.** `عمر` and `عمرو` look alike
  and sound different; mark or respell.
- **Latin names in Arabic lines.** Respell; a Latin word in the middle
  of Arabic can switch the voice to another language.

## Checking

1. Make the audio with the hint.
2. Run the audio through speech recognition to get a transcript, as the
   [generated-speech playbook](../../playbooks/review-generated-speech.md)
   does.
3. Compare the transcript with the script on the flagged words only. A
   match is a pass for recognisability, not for accent; a mismatch is a
   finding.
4. Record the hint, the engine and the date in the term base.

Trap: treating a clean transcript as proof of a good accent. Recognition
accepts readings a listener would reject, so it never confirms accent;
leave that to the listening tool, or use standard Arabic
([voice script review](../../playbooks/review-voice-script.md)).

## Choosing: which rung

- A common ambiguous word: reword or mark. Why not a tag: it costs a
  test per engine.
- A brand or person's name that returns: alias then lexicon. Why not
  a phoneme tag each time: it drifts between scripts.
- A word the engine mispronounces after marks and alias: phoneme tag.
  Why not stop at marks: they did not work.
- A whole script in dialect: choose a dialect voice, not hints. Why
  not hints: they cannot change a voice's dialect.

Fits: scripts for video and voice-over. Does not fit: live or
interactive speech where no tag can be added.
