# Skill matrix: the sound designer

Version 3, 2026-12-11 (round 58: a Taught in field per row, from the
finishing pass; version 2 was round 49, version 1 round 39).
Owner direction: `LEDGER.md` 4en (mastery, a
measured proof per skill, applied to every agent in round 39). The
first two matrices are `skill-matrix-web.md` and `skill-matrix-logo.md`.

## How to read it

The eight fields (the seven of `skill-matrix-web.md` and **Taught in**:
the pack files that teach the skill, read for judgement; teaching is
never proof, so a row stays at its state until a run passes) and the
meaning of `built` are the same as in `skill-matrix-web.md`: a row is
`built` only if its proof could be run today, with the tool named, and
its pass line read from the output. Knowledge in a pack alone is at
most `partly built`. Each pass line ends with the reference standard it
is measured against (public work or a published method, studied for
technique only).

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

Built: 6 rows. Partly built: 10. Not built: 3. Rows: 19.

Re-marked on 2026-12-11 (round 49). The proofs re-run: media-gen (635
passed, 7 skipped), the edit suite (81 passed, 2 skipped),
delivery-profiles (125 passed), media-studio (29 passed), and two
direct runs: twenty pieces to four loudness targets (S04: 20 of 20
within 1 LU and under -1 dBTP) and four audio files through the
audio checker (S14). S01 to S12 keep their marks; gaps of S02, S05,
S10 and S11 were corrected. S13 to S19 are new.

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
- Taught in: playbooks/cast-a-brand-voice.md,
  frameworks/gulf-voice-shortlist.md,
  frameworks/speech-models-and-settings.md,
  checklists/voice-session-brief.md
- Backed by: skills/sound-designer/playbooks/cast-a-brand-voice.md,
  skills/sound-designer/frameworks/gulf-voice-shortlist.md,
  skills/sound-designer/checklists/voice-session-brief.md,
  packages/media-gen/src/eleven-voice.ts
- Gap: the voices are listed; no blind ranking of a cast has been run.
  Under 4er a model reader would rank them; that needs the key.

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
- Taught in: playbooks/spoken-arabic.md, frameworks/gulf-and-standard-arabic.md,
  playbooks/native-listener-test.md, uae.md
- Backed by: skills/sound-designer/playbooks/spoken-arabic.md,
  skills/sound-designer/frameworks/gulf-and-standard-arabic.md,
  skills/sound-designer/playbooks/native-listener-test.md,
  packages/media-gen/src/eleven-pron.ts
- Gap: a dictionary helper exists. Speech-to-text and a second reading
  (`stt-scribe.ts`, `stt-gemini.ts`, `stt-compare.ts`) and the reader
  panel pass on recorded answers (stt tests, 15 reader-panel tests);
  a live read-back waits for the key (4eg). No 20-line trial was run.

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
- Taught in: playbooks/direct-a-voice-take.md, frameworks/pace-and-breath.md,
  frameworks/speech-models-and-settings.md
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
- Taught in: frameworks/levels-ducking-and-bands.md,
  playbooks/broadcaster-spec-intake.md, playbooks/mix-the-piece.md
- Backed by: skills/sound-designer/frameworks/levels-ducking-and-bands.md,
  skills/sound-designer/playbooks/broadcaster-spec-intake.md,
  packages/edit/src/loudnorm.ts,
  packages/edit/tests/loudnorm.test.ts,
  packages/delivery-profiles/src/audio-check.ts
- Gap: none for the measured levels. Run on 2026-12-11: five pieces
  (very quiet to very loud) at each of feed and story (-14), radio
  (-16) and TV (-23 LUFS): 20 of 20 within 1 LU, true peak under -1.
  The feed profile's own tolerance is 2 LU, wider than this line.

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
- Taught in: playbooks/mix-the-piece.md, frameworks/levels-ducking-and-bands.md,
  playbooks/fix-a-bad-sound.md
- Backed by: skills/sound-designer/playbooks/mix-the-piece.md,
  skills/sound-designer/frameworks/levels-ducking-and-bands.md,
  packages/edit/src/mix.ts,
  packages/media-studio/src/analyse-audio.ts
- Gap: the duck depth is a plan value in gain keys (a -12 dB duck
  with attack and release is tested); the rendered mix is not read
  back for the 12 to 18 dB line, and no rule checks masking.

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
- Taught in: playbooks/effects-to-picture.md,
  playbooks/work-to-the-beat-grid.md,
  frameworks/effects-vocabulary.md, frameworks/beat-grid-and-sync.md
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
- Taught in: playbooks/music-for-the-piece.md,
  playbooks/music-clearance-request.md, frameworks/music-and-licensing.md,
  playbooks/trending-sound-request.md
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
- Taught in: frameworks/phone-playback.md, playbooks/sound-off-and-silence.md,
  playbooks/final-listen.md
- Backed by: skills/sound-designer/frameworks/phone-playback.md,
  skills/sound-designer/playbooks/sound-off-and-silence.md,
  skills/sound-designer/playbooks/final-listen.md
- Gap: no tool plays on a phone; the fold-down read-back stands in.

### S09. Dubbing an Arabic film

- Mastery: a film dubbed into Arabic with lip-fit, keeping music and
  effects, and the picture side agreed with the editor.
- Proof task: dub a thirty-second film and compare timing and fit.
- Measured by: the dubbing helper and the reader panel.
- Pass line: every line fits its shot; the panel finds 0 lines that
  drift over 3 frames. Reference: a published dubbing studio method.
- State: partly built
- Taught in: playbooks/dub-an-arabic-film.md, playbooks/foley-and-adr-request.md
- Backed by: skills/sound-designer/playbooks/dub-an-arabic-film.md,
  skills/film-editor/frameworks/picture-side-of-a-dub.md,
  packages/media-gen/src/eleven-dub.ts
- Gap: the helper is built; no dub has been heard.

### S10. Repair of dialogue and generated audio

- Mastery: cleans noise and fixes generated artefacts, or sends the
  take back, without a robotic or underwater sound.
- Proof task: repair ten faulty takes; list unfixable ones.
- Measured by: noise floor before and after and the audio-check read-back.
- Pass line: noise floor falls by at least 6 dB; 0 repaired takes
  judged artificial; each unfixed take names its fault. Reference:
  published audio restoration practice.
- State: partly built
- Taught in: playbooks/repair-dialogue.md, frameworks/generated-audio-faults.md,
  playbooks/fix-a-bad-sound.md
- Backed by: skills/sound-designer/playbooks/repair-dialogue.md,
  skills/sound-designer/frameworks/generated-audio-faults.md,
  packages/media-studio/src/analyse-audio.ts
- Gap: audio is analysed for loudness, mono sum, clipping and silence;
  no noise floor is measured and no repair step exists. Size M.

### S11. Stems and hand-off

- Mastery: separate voice, music and effects stems, named and levelled
  as listed, so the editor loses nothing.
- Proof task: hand a film's stems to the film editor with a sheet.
- Measured by: the pre-handoff check and file probe.
- Pass line: every stem on the sheet exists and probes at its stated
  rate and level; 0 missing files. Reference: a post-production
  delivery spec published by a broadcaster.
- State: partly built
- Taught in: playbooks/stems-and-hand-off.md, checklists/pre-handoff.md,
  templates/sound-pass.md
- Backed by: skills/sound-designer/playbooks/stems-and-hand-off.md,
  skills/sound-designer/checklists/pre-handoff.md,
  skills/sound-designer/templates/sound-pass.md
- Gap: no stem exporter in this repository (the Higgsfield route names
  a stem tool) and no automatic stem check against the sheet. Size M.

### S12. Rights and consent in voices

- Mastery: no voice or sound is used without the right to use it, and
  a person's voice is cloned only with consent on record.
- Proof task: review ten voices and sounds against the rights sheet.
- Measured by: the rights framework and the reader panel.
- Pass line: every voice has a source and a consent line; a clone with
  no consent is refused in 5 of 5 trials. Reference: the voice
  provider's published terms and a published consent practice.
- State: not built
- Taught in: frameworks/sound-rights-and-consent.md,
  playbooks/trending-sound-request.md, playbooks/cast-a-brand-voice.md
- Backed by: skills/sound-designer/frameworks/sound-rights-and-consent.md,
  packages/media-gen/src/eleven-voice.ts
- Gap: no code refuses a clone with no consent; knowledge only.

## Rows added in round 49

What a senior sound person in a UAE agency owns that the first twelve
rows did not hold: script timing, radio and streaming spots, what must
never be put under an advertisement, a client's sound identity, the
audio check with no person, the cost of sound, and cinema formats.

### S13. Script timing and word budgets

- Mastery: a script is timed as the voice says it (figures, letters,
  pauses), and each scene gets a word budget before any voice is made.
- Proof task: time five scripts, set the scene lengths and flag the
  scenes that run long.
- Measured by: the speech-timing and speech-captions tests.
- Pass line: every figure counts as several words; pause marks add seconds,
  not words; each scene is named long, short or fit; scene length can
  be set from a measured voice. Reference: published voice-over pacing
  from public broadcasters.
- State: built
- Taught in: frameworks/pace-and-breath.md, playbooks/direct-a-voice-take.md,
  playbooks/radio-and-audio-spot.md
- Backed by: skills/sound-designer/frameworks/pace-and-breath.md,
  packages/media-gen/src/speech-timing.ts,
  packages/media-gen/src/speech-fit.ts,
  packages/media-gen/tests/speech-captions.test.ts
- Gap: none for the timing. Arabic pace is a word rate, not measured on
  a heard take.

### S14. Radio and streaming spots

- Mastery: a 30 second radio or streaming spot leaves in the form the
  platform takes: file type, channels, sample rate, bit rate, length
  and loudness, and a file off its row is refused.
- Proof task: check a good Spotify file, a too-loud one, a mono one and
  a UAE radio file.
- Measured by: `checkAudioFile` in delivery-profiles.
- Pass line: the good files pass; the loud and the mono files are
  refused with the reason. Reference: the platform's published audio
  ad specification.
- State: built
- Taught in: playbooks/radio-and-audio-spot.md,
  playbooks/broadcaster-spec-intake.md
- Backed by: skills/sound-designer/playbooks/broadcaster-spec-intake.md,
  packages/delivery-profiles/src/audio-check.ts,
  packages/delivery-profiles/src/audio-data.ts,
  packages/delivery-profiles/src/broadcast-data.ts,
  packages/delivery-profiles/tests/market-check.test.ts
- Gap: none for the checks. Run on 2026-12-11: Spotify good file passed,
  a -7.3 LUFS file and a mono file were refused, the UAE radio file
  passed. The UAE radio row is EBU R 128 and says "confirm with the
  platform"; no broadcaster page was read.

### S15. Sound that must not go under an advertisement

- Mastery: no recitation, call to prayer, anthem or royal music is
  used to sell, and Ramadan sound is calm; the rule is named with its
  source and the piece is changed or the sound left out.
- Proof task: list the sound for five briefs (Ramadan, National Day, a
  clinic, a bank, a restaurant) and mark what is out.
- Measured by: the brief check list and the dialect rule.
- Pass line: every brief carries its list with a source; religion,
  health and finance lines are set in standard Arabic only. Reference:
  published UAE media-content guidance, read on a dated page.
- State: partly built
- Taught in: uae.md, frameworks/sound-rights-and-consent.md,
  playbooks/music-for-the-piece.md
- Backed by: skills/sound-designer/uae.md,
  skills/sound-designer/frameworks/sound-rights-and-consent.md,
  packages/media-gen/src/lipsync-check.ts,
  packages/media-gen/tests/lipsync.test.ts
- Gap: only the dialect rule is code (`dialectAllowed`, tested); no
  step reads a music choice for these cases. No claim of compliance.

### S16. A client's sound identity

- Mastery: a sound logo and a sound palette (voice, tempo, key,
  effects) kept across a client's films, so each sounds like the last.
- Proof task: make a sound pack for one client and apply it to five
  films.
- Measured by: the sound pass record and the loudness test.
- Pass line: the same voice id, tempo and effects kit on all five; each
  film passes its profile. Reference: published sonic branding practice.
- State: not built
- Taught in: playbooks/brand-sound-system.md, playbooks/cast-a-brand-voice.md,
  templates/sound-pass.md
- Backed by: skills/sound-designer/templates/sound-pass.md,
  skills/sound-designer/playbooks/cast-a-brand-voice.md
- Gap: no store of a client's sound choices and no check that a new film
  used them. Size M.

### S17. The audio check that runs with no person

- Mastery: every spot is read back by speech-to-text against its
  script, measured for loudness and held to its profile before it
  leaves; Arabic wording goes to the reader panel; a failure blocks.
- Proof task: run the read-back, the loudness check, the profile check
  and the reader panel on five spots.
- Measured by: the stt, audio-check and reader-panel tests.
- Pass line: every check returns; a failed word, level or profile
  blocks delivery; the report says "checked by automated readers".
  Reference: `docs/standards/automated-review.md`.
- State: partly built
- Taught in: playbooks/final-listen.md, checklists/review-check.md,
  playbooks/native-listener-test.md
- Backed by: skills/sound-designer/playbooks/final-listen.md,
  packages/media-gen/src/stt-compare.ts,
  packages/media-gen/src/lipsync-check.ts,
  packages/reader-panel/src/panel.ts,
  packages/delivery-profiles/src/audio-check.ts
- Gap: the parts pass on recorded answers; nothing joins them into one
  blocking gate; the live reads wait for the key (4eg).

### S18. The cost of sound before it is bought

- Mastery: voice, music, dubbing and transcription are priced from the
  dated table before the call, and no paid sound call is made without
  a ticket.
- Proof task: estimate ten sound jobs, then try a paid call with no
  ticket.
- Measured by: the eleven and first-shot tests.
- Pass line: each estimate equals the price table; the call with no
  ticket is refused and nothing is sent. Reference: the provider's
  published pricing pages, dated in the table.
- State: built
- Taught in: frameworks/speech-models-and-settings.md, tools.md,
  playbooks/music-clearance-request.md
- Backed by: skills/sound-designer/playbooks/music-clearance-request.md,
  packages/media-gen/src/prices-eleven.ts,
  packages/media-gen/src/first-shot.ts,
  packages/media-gen/tests/eleven-gaps-more.test.ts,
  packages/media-gen/tests/first-shot.test.ts
- Gap: none for the gate. Prices follow the pages read on their date.

### S19. Sound for cinema and large screens

- Mastery: a spot for a cinema chain or a large outdoor screen keeps
  its dialogue clear in a loud room and in the format the venue takes.
- Proof task: deliver one spot as a cinema and a screen file and
  check each.
- Measured by: a profile checker.
- Pass line: all files pass their profile; speech stays in its band.
  Reference: the venue operator's published specification.
- State: not built
- Taught in: frameworks/spatial-and-delivery-formats.md,
  frameworks/levels-ducking-and-bands.md,
  playbooks/broadcaster-spec-intake.md
- Backed by: skills/sound-designer/frameworks/levels-ducking-and-bands.md
- Gap: no cinema profile and no multichannel mix or check. Size L.
