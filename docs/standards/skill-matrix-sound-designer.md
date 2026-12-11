# Skill matrix: the sound designer

Version 1, 2026-12-11. Owner direction: `LEDGER.md` 4en (mastery, a
measured proof per skill, applied to every agent in round 39). The
first two matrices are `skill-matrix-web.md` and `skill-matrix-logo.md`.

## How to read it

The seven fields and the meaning of `built` are the same as in
`skill-matrix-web.md`: a row is `built` only if its proof could be
run today, with the tool named, and its pass line read from the
output. Knowledge in a pack alone is at most `partly built`. Each pass
line ends with the reference standard it is measured against (public
work or a published method, studied for technique only).

Tools named here:

- **media-gen** (`packages/media-gen/`): the voice, effects and music
  adapters, the narration gate that sorts a take good, soft or bad by
  drift, and the dubbing and pronunciation helpers. Run with
  `cd packages/media-gen && npx vitest run` (635 tests passed on
  2026-12-11, 7 skipped; the skipped ones need a live key).
- **The edit suite** (`packages/edit/`): loudness to a target, mix,
  beat check. 81 tests passed on 2026-12-11, 2 skipped.
- **delivery-profiles**: the platform loudness and audio checks.
- **media-studio**: renders sound events into a composition.
- **The audio read-back**: speech-to-text of the export against the
  script, loudness measured, the reader panel for Arabic wording and
  dialect (`docs/standards/automated-review.md`). The agent reads
  numbers and transcripts and does not hear; the read-back is the
  gate and is not an ear.

The agent counts as built only when every row has passed and the
owner has seen the proof work (4en). Today no row has had that step.

## Summary of state

Built: 3 rows. Partly built: 8. Not built: 1. Rows: 12.

## Rows

### S01. Casting a brand voice

- Mastery: chooses the voice from the brand's character, not the
  nicest demo, and records why and how it may be used.
- Proof task: cast voices for a bank, a clinic and a snack brand from
  five candidates each; the panel ranks fit.
- Measured by: the voice session brief and the panel's blind rank.
- Pass line: the panel ranks the choice first or second in 3 of 3
  brands; each choice has a written reason and a usage record.
  Reference: published brand voice and casting guides.
- State: partly built
- Backed by: skills/sound-designer/playbooks/cast-a-brand-voice.md,
  skills/sound-designer/frameworks/gulf-voice-shortlist.md,
  skills/sound-designer/checklists/voice-session-brief.md,
  packages/media-gen/src/eleven-voice.ts
- Gap: the voices are listed; no blind panel has ranked a cast.

### S02. Gulf and standard Arabic speech

- Mastery: the right register for the piece, Gulf or standard, with
  names, numbers and brand terms pronounced as a local would.
- Proof task: voice twenty lines (prices, phone numbers, place names)
  and read each back by speech-to-text and the reader panel.
- Measured by: the voice test sheet and the pronunciation
  dictionary.
- Pass line: 0 mispronounced names or numbers in 20 lines on the
  read-back and the panel; every fix is saved to the dictionary. Reference: a
  published Arabic broadcast style guide.
- State: partly built
- Backed by: skills/sound-designer/playbooks/spoken-arabic.md,
  skills/sound-designer/frameworks/gulf-and-standard-arabic.md,
  skills/sound-designer/playbooks/native-listener-test.md,
  packages/media-gen/src/eleven-pron.ts
- Gap: a dictionary helper exists; the read-back runs on recorded answers
  until the key is set (4eg).

### S03. Directing a take and pace

- Mastery: a voice take with the right pace, breath and emphasis,
  fitted to its shot without speeding the voice.
- Proof task: voice ten lines to ten shots; read the drift of each
  take from the narration gate.
- Measured by: the narration gate and its tests.
- Pass line: each take sorts good, soft or bad by measured drift; a
  soft take is retried once; 3 misses stop the line. A speed change
  is refused. Reference: broadcast voice-over pacing published
  by public broadcasters.
- State: built
- Backed by: skills/sound-designer/playbooks/direct-a-voice-take.md,
  skills/sound-designer/frameworks/pace-and-breath.md,
  packages/media-gen/src/narration-gate.ts,
  packages/media-gen/src/speech-fit.ts,
  packages/media-gen/tests/narration.test.ts
- Gap: none for timing. Delivery and feeling are S01 and S02.

### S04. Loudness and delivery levels

- Mastery: every piece lands at its platform's loudness with true
  peak under the limit, measured, never judged by ear.
- Proof task: mix five pieces for feed, story, TV and radio and run
  the checks.
- Measured by: the loudness tests and the audio profile checker.
- Pass line: every piece within 1 LU of target and under the true-peak
  limit; a file off its profile is refused. Reference: EBU R 128 and
  each platform's own published level.
- State: built
- Backed by: skills/sound-designer/frameworks/levels-ducking-and-bands.md,
  skills/sound-designer/playbooks/broadcaster-spec-intake.md,
  packages/edit/src/loudnorm.ts,
  packages/edit/tests/loudnorm.test.ts,
  packages/delivery-profiles/src/audio-check.ts
- Gap: none for the measured levels.

### S05. The mix: ducking and bands

- Mastery: voice leads; music and effects sit under it by a measured
  amount and clear its band, in the same mix on every device.
- Proof task: mix a film with a voice, a bed and three effects; read
  the level of each against the voice.
- Measured by: the mix tool's levels and a spectrum read.
- Pass line: music sits 12 to 18 dB under speech while speech is on
  and returns after; no effect masks a speech band. Reference: the
  published broadcast mix practice for dialogue first.
- State: partly built
- Backed by: skills/sound-designer/playbooks/mix-the-piece.md,
  skills/sound-designer/frameworks/levels-ducking-and-bands.md,
  packages/edit/src/mix.ts,
  packages/media-studio/src/analyse-audio.ts
- Gap: mix and analysis exist; no ducking depth or masking rule.

### S06. Effects to picture and the beat grid

- Mastery: effects land on the picture's events and the music on the
  editor's grid, within two frames.
- Proof task: place effects on ten events and a bed on a grid; read
  the misses.
- Measured by: the sound event and beat tests.
- Pass line: 9 of 10 events within 40 ms; a name outside the kit or
  a time outside the film is refused. Reference: published sound
  design practice for hard effects on action.
- State: built
- Backed by: skills/sound-designer/playbooks/effects-to-picture.md,
  skills/sound-designer/playbooks/work-to-the-beat-grid.md,
  packages/media-studio/src/sound-events.ts,
  packages/edit/src/beat-check.ts,
  packages/media-studio/tests/sound-events.test.ts
- Gap: none for placement. Choosing the right effect is judged.

### S07. Music choice and rights

- Mastery: music fits the piece and the rights cover the use, with
  the licence and the plan's limits recorded.
- Proof task: choose music for five pieces and a clearance record for
  each.
- Measured by: the clearance request sheet.
- Pass line: every piece has a licence line naming the platform and
  term; 0 tracks used without a record. Reference: the providers'
  published music terms, read on a dated page.
- State: partly built
- Backed by: skills/sound-designer/frameworks/music-and-licensing.md,
  skills/sound-designer/playbooks/music-clearance-request.md,
  skills/sound-designer/playbooks/music-for-the-piece.md,
  packages/media-gen/src/eleven-music.ts
- Gap: nothing checks a record before a render; music fit is judged.

### S08. Phone playback and the muted viewer

- Mastery: the film works on a phone speaker and with no sound, and
  sound never explains a gap in the picture.
- Proof task: play five films on a phone speaker and muted; list what
  is lost.
- Measured by: the read-back sheet and the phone fold-down read-back.
- Pass line: every film passes muted and on the phone speaker with 0
  lost lines; the review sheet records the device. Reference: public
  platform data on muted viewing.
- State: partly built
- Backed by: skills/sound-designer/frameworks/phone-playback.md,
  skills/sound-designer/playbooks/sound-off-and-silence.md,
  skills/sound-designer/playbooks/final-listen.md
- Gap: no tool plays on a phone; the fold-down read-back stands in.

### S09. Dubbing an Arabic film

- Mastery: a film dubbed into Arabic with lip-fit, keeping music and
  effects, and the picture side agreed with the editor.
- Proof task: dub a thirty-second film and compare timing and fit.
- Measured by: the dubbing helper and a listener panel.
- Pass line: every line fits its shot; the panel finds 0 lines that
  drift over 3 frames. Reference: a published dubbing studio method.
- State: partly built
- Backed by: skills/sound-designer/playbooks/dub-an-arabic-film.md,
  skills/film-editor/frameworks/picture-side-of-a-dub.md,
  packages/media-gen/src/eleven-dub.ts
- Gap: the helper is built; no dub has been heard.

### S10. Repair of dialogue and generated audio

- Mastery: cleans noise and fixes generated artefacts, or sends the
  take back, without a robotic or underwater sound.
- Proof task: repair ten faulty takes; list unfixable ones.
- Measured by: noise floor before and after and a listener.
- Pass line: noise floor falls by at least 6 dB; 0 repaired takes
  judged artificial; each unfixed take names its fault. Reference:
  published audio restoration practice.
- State: partly built
- Backed by: skills/sound-designer/playbooks/repair-dialogue.md,
  skills/sound-designer/frameworks/generated-audio-faults.md,
  packages/media-studio/src/analyse-audio.ts
- Gap: audio is analysed; no repair step has been run.

### S11. Stems and hand-off

- Mastery: separate voice, music and effects stems, named and levelled
  as listed, so the editor loses nothing.
- Proof task: hand a film's stems to the film editor with a sheet.
- Measured by: the pre-handoff check and file probe.
- Pass line: every stem on the sheet exists and probes at its stated
  rate and level; 0 missing files. Reference: a post-production
  delivery spec published by a broadcaster.
- State: partly built
- Backed by: skills/sound-designer/playbooks/stems-and-hand-off.md,
  skills/sound-designer/checklists/pre-handoff.md,
  skills/sound-designer/templates/sound-pass.md
- Gap: no stem exporter and no automatic stem check.

### S12. Rights and consent in voices

- Mastery: no voice or sound is used without the right to use it, and
  a person's voice is cloned only with consent on record.
- Proof task: review ten voices and sounds against the rights sheet.
- Measured by: the rights framework and a reviewer.
- Pass line: every voice has a source and a consent line; a clone with
  no consent is refused in 5 of 5 trials. Reference: the voice
  provider's published terms and a published consent practice.
- State: not built
- Backed by: skills/sound-designer/frameworks/sound-rights-and-consent.md,
  packages/media-gen/src/eleven-voice.ts
- Gap: no code refuses a clone with no consent; knowledge only.
