# Sound method: Arabic voice and music

Verified: 2026-12-11

Use when generated speech, a dub or a song carries Arabic, or an English
line is aimed at a Gulf listener. It sets how the generation plan makes
and tests the voice. The register, the rules for spoken Arabic and the
casting are in the sound-designer's and the ElevenLabs files, which this
file links and does not repeat:
`../../elevenlabs/arabic-and-gulf.md`,
`../../sound-designer/frameworks/gulf-and-standard-arabic.md`,
`../../sound-designer/frameworks/gulf-voice-shortlist.md` (a dated list,
re-read before casting) and
`../../gulf-reader/frameworks/attested-usage.md`. Method:
[sound method](sound-method.md). Timing: [beats and
timing](sound-method-beats-and-timing.md).

Sources: Higgsfield audio notes (`docs/benchmarks/higgsfield/audio-models.md`,
read 2026-12-10); the ElevenLabs pack (read 2026-12-10); the sample study
(2026-12-10). No sample file, no Higgsfield page and no maker page read
shows an Arabic audio sample, and no page states a figure for Arabic
quality [not found]. So every claim of quality is a measured result of
our own test, never a promise.

## What the platforms state

- Eleven v4 and v4 Turbo list Arabic (`ar`) among 90 or more languages;
  v3 among 70 or more. Multilingual v2 lists Arabic with a UAE
  variant but takes no language field [elevenlabs pack, S1][S2][S10].
- No page names a Gulf or Emirati form as a setting. On v4 the accent of
  an Arabic read comes from the voice's own training audio: a voice with
  an Arabic sample keeps that accent; one with a sample in another
  language speaks Arabic without its original accent [S10].
- Higgsfield: Text to Speech V2 (variants elevenlabs, minimax,
  seed_speech, vibe_voice, cozy_voice) and Eleven v4 dialogue are open;
  Arabic support per variant is not stated on the catalogue [not found].
  Qwen Audio 3.0 TTS Flash has 13 languages and Arabic is not among
  them. Seed Audio 1.5 `video_translation` lists 30 target languages
  with Arabic (`ar`); video dubbing lists Arabic as `ara`. Inworld
  Text to Speech lists Arabic voices (Nour, Omar) but sits in the game
  pipeline only [audio-models file].
- Native speech in video models (Seedance 2.5, Happy Wan, Wan, Kling,
  Veo): "dialogue in several languages" is said of Happy Wan; whether
  Arabic is among them is not stated and no sample shows it
  [video-wan-and-happy file; not found].

## Route for Arabic

1. A brand or client line, any length: separate voice, made through
   ElevenLabs direct from our code (the adapter, with pronunciation and
   language control), never the video model's native speech.
2. Several speakers in one pass: Eleven v4 dialogue, up to 10 voices
   and 10,000 characters in all; the adapter gap is listed in
   `../../elevenlabs/adapter-and-gaps.md`.
3. An existing film into Arabic: dubbing (ElevenLabs or Seed Audio 1.5),
   then a read-back by the `audio-check` package and the reader panel; see
   `../../sound-designer/playbooks/dub-an-arabic-film.md`.
   Direct route (2026-12-11): speech is ElevenLabs direct, from our
   code, not a Higgsfield wrapper whose Arabic is not stated. Dubbing
   of a finished film is ElevenLabs dubbing (`ar`), then a listen
   (`../../elevenlabs/dubbing.md`); Seed Audio 1.5 is the fall-back.
4. A spokesperson whose lips must match: make the voice first, then
   Intone (a still and one to six recordings) or Sync lip-sync
   (`sync_so`, modes bounce, loop, cut_off, silence, remap) on the clip
   [video-tools file]. Lip-sync to Arabic phonemes is not stated by
   either page [not found]; make no proof clip; read the delivery clip's mouth
   on
   the long vowels, the emphatic consonants and the pharyngeal sounds
   (ayn and ha): the mouth is read on those, and no sample page
   shows any of them settled [best-tools-2, 2026-12-10].
5. A song or sung tagline: Music v2.5 takes custom lyrics; the platform
   states no quality figure for Arabic singing, and slurred or invented
   words are the known tell [music-craft]. Prefer an instrumental bed
   and a spoken line.

Done when each Arabic line in the plan names its route, model, voice id,
register and the reviewer who will attest it.

## The script, in order

1. Decide the register first: standard Arabic (safe for government,
   finance, health, legal, news); Gulf colloquial (retail, food, social,
   neighbourhood services); a standard frame with one colloquial
   phrase. Default to standard unless the line passes the gulf-reader's
   attested-usage check [arabic-and-gulf].
2. Write the line as spoken: numbers as Arabic words, "dirhams" after
   the number words, dates and times in full, URLs as said.
3. Tashkeel only where a word reads two ways and on names.
4. Brand names: test the Latin spelling inside the Arabic sentence; if
   wrong, respell in Arabic letters as the client says it, or use an
   alias in a pronunciation dictionary. Whether a dictionary works with
   Arabic-script entries on v4 is not stated: plan it as a respelling, no
   paid test [normalisation file; unverified].
5. Short sentences, one breath each, no long relative clauses; keep an
   English audio tag on its own, spaced from Arabic text, so the
   direction marks do not swallow it.
6. Set the language field wherever the model takes one; on Multilingual
   v2 there is none, so choose the voice for the language.
7. Keep English terms to names and a few words ("Wi-Fi"); test each.

## The test, before the full run

A voice that sounds right on English demo text proves nothing.

1. Make a 10 to 15 s proof of the real line, the hardest: a price, a
   phone number, the brand name.
2. Get a transcript of the take (Scribe, or Gemini through the relay)
   and compare with the script: wrong, dropped, added words.
3. Get Gemini's accent rating for the named country on the first 15
   seconds (voice attestation test:
   `../../sound-designer/playbooks/native-listener-test.md`). It is the
   evidence in the pack because no person listens (ledger 4er); the agent never
   marks an Arabic delivery "approved" itself.
4. Check the cheap tells: digits or English read out where Arabic was
   written, stress on the wrong syllable, a flat question tone, a Levantine
   vowel in a Gulf line, a dropped definite article at a word join.
5. Check code-switching: a small natural switch to English for a foreign
   word is right; an abrupt jump in voice quality is a fail.
6. Remake one change at a time (script, then voice, then model).

Done when the proof has a transcript with zero wrong numbers and names,
an accent rating for the market, and the reviewer's name on it; the full
run starts only then.

## Gulf and national settings in sound

- Ramadan: music and effects subdued by day, no party sounds in
  daytime messaging; gentle oud and soft percussion at a slow tempo for
  an evening piece; no heavy drums [music-craft; judgment]. Tone and
  timing for Ramadan, Eid and National Day: `../../uae-market/SKILL.md`
  and `../../gulf-reader/frameworks/ramadan-and-eid-tone.md`.
- A prayer call heard in a shot is a real-world sound with a meaning:
  never a decoration, never over a product line, never a generated
  voice reciting; ask the client and the Quality Reviewer. A call to prayer
  far away as ambience is avoided (4er: religious sound is not escalated);
  the client may choose it in writing [judgment].
- Quran, religious verse, family and honour themes: no generated
  recitation of scripture; route to the Arabic editor and compliance.
- Music with a regional character (oud, qanun, riq, khaleeji rhythms):
  name instruments and tempo, never an artist or a song [music-craft];
  the maker's curated "Arabic Groove" finetune is a listener's call.

## Voices, rights and labels

- A voice needs a recorded right: consent, licence of the library voice
  for commercial use, and no clone of a real person without their
  written consent
  (`../../sound-designer/frameworks/sound-rights-and-consent.md`).
- Library voices can be withdrawn by their owners after a notice period
  [shortlist file]: pin the voice id and log the notice days.
- Label generated voice and music where the rules or the platform ask;
  see `../../compliance/SKILL.md`. No claim of compliance is made here.

## Fall-backs, accent carry-over and Higgsfield dubbing

Read 2026-12-11 from `docs/benchmarks/makers/finish-eleven.md` and
`docs/benchmarks/higgsfield/audio-models.md`.

- Fall-back when no stock voice speaks the dialect: the line is
  rewritten in standard Arabic the stock voice reads, or left out and
  the client told. Voice Changer (`eleven_voice_changer_v2`) has no
  Arabic or Gulf accent target and nobody records a line for it.
  A segment is at most 5 minutes; a file with copyrighted music is
  refused (`400 copyrighted_material_detected`).
- A cloned brand voice stays in the client's own ElevenLabs account and
  is called direct, not through Higgsfield [judgment].
- Cloning strength (dubbing, 0 to 10, default 7): higher keeps more of
  the speaker and can carry the source accent into the new language, so
  an English accent can ride into the Arabic. Lower it, then listen.
- Dubbing tags: v1 lists `ar` only; v2 lists `ar` and `ar-EG`
  (a non-Gulf locale). No Gulf tag exists; a Gulf dub is untested until a native
  listener passes it.
- Higgsfield also offers video dubbing (ElevenLabs or Seed Audio 1.5,
  30 languages including `ara`). Its credit cost: not found; get the
  estimate before offering it as the cheaper route.

## When the standard method is wrong

- A short English hook in Arabic content: keep it in English for
  the hook and use Arabic for the promise; test the join.
- A listener base across several countries: do not reuse an Emirati
  voice elsewhere without a local check; consider standard Arabic.
- A piece where the Arabic must be exact (a price, a legal line): put
  it on screen as lettering laid by the renderer, and keep the voice
  to the idea [media-generation rule on words in motion].
- A native clip whose model speaks a different language by mistake:
  discard the speech, keep the effects, lay a separate voice.

## Failure modes

- Judging a voice on English demo lines.
- An English-timed slot for an Arabic take; measure it.
- Digits in the script read in the wrong language.
- A Gulf line read with a Levantine accent, noticed by the client first.
- A dictionary entry in Arabic letters that silently does nothing.
- Treating Gemini's accent rating as a release: it is one input to
  the read-back and the reader panel, which decide.

Mini-example: a 12 s Ramadan evening piece for a coffee brand. Route:
separate voice, standard Arabic with one colloquial closing phrase;
price spoken as words after a test of one price; a 76 bpm instrumental
bed with oud and soft percussion, set 16 dB under the voice; proof of 12
s checked by transcript and accent rating; the Arabic editor attests the
line; the film goes to the client for release (LEDGER 4a) only after the
automated readers have listened.

## Choosing

Pick the Arabic voice route by the line and the stakes:

- A short, plain line, no numbers: the route that passed the test on
  this line; keep the accept rows.
- A line with numbers, a price or a brand name: a recorded or
  verified voice and a transcript check; models misread numerals.
- Gulf dialect required: name it in the script and test a sample
  before the full run; accent carry-over from English is the
  commonest fault.
- A real person's voice: rights and a label, per the voices part.
- Near alternative: dub with the host tool. Right for a fallback;
  wrong where dialect matters, per the fall-backs section.

## Decision rule

Test the exact line before the full run. A pass on a different line
is not a pass.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- ElevenLabs text to speech limits per request: eleven_v4 100,000 characters,
  flash_v2_5 40,000, flash_v2 30,000, multilingual_v2 10,000, eleven_v3 5,000;
  v4 lists 90+ languages, multilingual_v2 lists ar; the turbo ids are the
  older, slower twins of flash [S16407].
