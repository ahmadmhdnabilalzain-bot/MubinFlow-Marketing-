# Gulf voice shortlist (dated)

Verified: 2026-12-10. Re-read before every casting; the library
changes weekly. Read when a client asked for a Gulf dialect. No generated
voice speaks Emirati dialect in an advert, so voices labelled "Emirati"
are listed as data and are not cast for one.

This is a list of candidates to test, never a pick. Each one goes through the
[voice test](../playbooks/native-listener-test.md) first: Scribe transcribes the
audio and the transcript must match the script; no model rates the accent.

## How the list was made

A read-only call to the ElevenLabs shared-voice listing, language
`ar`, accent `gulf`, sorted by a year of use: 27 voices. [S23] No
voice carries an `ar-AE` locale, and the accent filter `emirati`
returned none; every Gulf-accent voice carries another locale
label. A label is the uploader's own word, not a test. [S23]
[unverified: no one has heard them]. The agent cannot hear; the
shortlist is data only. Every
voice on the list is untested.

## Candidates by job (read 2026-12-10)

Fields: name, id, who, use label, notice period (days the owner
promises before withdrawing a voice), moderation.

Advertising and short films:
- Fares, `5Spsi3mCH9e7futpnGE5`: man, middle-aged, "advertisement",
  most used of the 27 (134 million characters in a year); notice 90;
  moderated.
- Khalifa Emirati, `pu898dCezKb5nwKM5RJV`: man, middle-aged,
  narration; notice 730; moderated. Not cast unless the
  speech-to-text read-back and the Arabic gate (4me) passes it on the
  client's own line. [judgment]
- Mohammed, "Emirati", `cWKuRwIA5GW57OPMLC3A`: man, middle-aged,
  narration; notice 730; moderated.
- Yousuf, "Cinematic Emirati Narrator", `WcswLmU3iGeMrhxfWXKN`: man,
  middle-aged, narration; notice 730; not open to free plans.

Social and conversational:
- Hamad, "Natural Gulf", `E00MM01nXHc0GotrlbTi`: man, young, social;
  added 2026-12-01; notice 730; verified on `eleven_v4`.
- Misk, `2YA2Voh17n8BjKM2Lnw6`: woman, young, social; added
  2026-12-01; notice 730; verified on `eleven_v4`.
- Dana, "Modern Gulf", `pOXs6KAN1CzLNjepoMnn`: woman, middle-aged,
  social; notice 730; moderated; verified on `eleven_v4`.
- Lama, `ulJ49j1YlxrYnPoj5o12`: woman, young, social; notice 180.
- Sahl, `TfevL8tqOhb9PBTrfU9u`: man, middle-aged, conversational;
  notice not stated.

Open-weight candidate, not offered (no sample or measure exists):
- Audar-TTS-V1-Flash (AudarAI, 0.55 B, runs on CPU): claims Gulf and
  Emirati Arabic and clones a voice from a 5 to 15 second clip.
  Licence read in full 2026-12-16 [S40303]: s2.3 allows commercial use
  of the model and its Outputs, s2.6 sets no cap or field-of-use
  limit, s4.4 claims no ownership of Outputs. Duties on us: s14 the
  user indemnifies AudarAI, s9 the user answers for the law, and
  cloning is for consented voices only [S40304]. So client advertising
  is allowed; the weights licence is separate from the repository's
  Apache-2.0. Not cleared: no one has heard it, its shipped reference
  voices are not Emirati by their words, and the run is blocked (see
  `lab/voice-ab/MEASURES.md`). Vendor benchmark figures are theirs, not
  ours. The Emirati reference clip needs the speaker's consent. [S40305]

A woman-facing service (a clinic for women, a salon) takes a woman's
voice from the list; Arabic address to a woman is feminine and stated
in the script (see [spoken Arabic](../playbooks/spoken-arabic.md)).

## Rules for using the list

1. A voice with a notice of 180 days or less, or none stated, is a
   risk for a series: it may leave mid-year. Prefer 730 for a brand
   voice and keep the audio of every approved line. [S23][judgment]
2. A voice is used under the plan's terms and the voice owner's
   terms; check both on the day (see
   [sound rights](sound-rights-and-consent.md)). Free-plan use is
   not allowed for some voices (`free_users_allowed` false).
3. A model must be listed as verified for the voice: take the model
   from the voice's own record, and record it in the pass.
4. An "Emirati" name is a claim by the uploader. Do not tell a client a voice is
   Emirati until the voice test has passed in the sheet.
5. Never pick from the list by use count. Use is popularity, not fit.
6. A sound-alike of a known person is declined; a voice whose
   description names a real person is dropped.

7. A voice marked Infinity (a licensed ElevenLabs voice with an
   infinite notice period) stays available; prefer it for a series
   if it passes the voice test. [S33]

## Re-reading the list (monthly, or before each casting)

Ask the host's tool for the listing with these filters, or give the
person who runs it this spec: language `ar`; accent `gulf`; sort by
use over a year; page size 100; `min_notice_period_days` 365 to
see only stable voices. Record the date, the count, and any
voice that has left. A change of count by more than 3 is written in
the pass. [judgment]

## Choosing

- Advertising or short film with a man's voice: Fares, or another Gulf
  voice not presented as Emirati (not Khalifa Emirati, Mohammed or Yousuf
  for an advert). No voice is scored (the 2026-12-10 note is withdrawn,
  4mn); test each on the client's line.
- Social and conversational: Hamad, Misk or Dana; verified on v4, so
  the model need not be reopened. Misk and Dana for a woman-facing
  service.
- A long-running series: prefer a voice with a 730-day notice period
  over one with 90 or 180; a withdrawal mid-series means a new voice.
- A list older than a month: re-read before casting. Reusing a
  stale list fits no job, since voices are withdrawn.
- No candidate passes: formal Arabic (MSA), or a recorded person; a list
  entry is a candidate to test, never a pick.

## Worked example

Daleel Home Care asks for a Gulf voice for an Abu Dhabi spot. The sheet
says formal Arabic (MSA) with one Gulf greeting (not Emirati). Shortlist:
Fares, Sahl and Hamad (no voice is scored, 4mn). Each reads the price line ("من
مئتين وتسعين درهماً"), the
brand name and the phone line. Khalid's reader (Mariam) reads the script;
the Scribe transcript fills the sheet (accent not verified); Sahl wins on the
number line and calm tone. Notice period is not stated for Sahl, so the
approved audio is archived and a second voice is named as a spare.
No voice here is cleared until the read-back and the Arabic gate pass it.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
