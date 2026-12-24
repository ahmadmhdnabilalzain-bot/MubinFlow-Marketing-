# Skill matrix: the film editor

Version 3, 2026-12-11 (round 58 finishing pass; version 2 was round 49,
version 1 round 39).
Owner direction: `LEDGER.md` 4en (mastery, a
measured proof per skill, applied to every agent in round 39). The
first two matrices are `skill-matrix-web.md` and `skill-matrix-logo.md`.

## How to read it

The eight fields (seven as in the web matrix, plus "Taught in") and
the meaning of `built` are the same as in `skill-matrix-web.md`: a
row is `built` only if its proof could be run today, with the tool
named, and its pass line read from the output. Knowledge in a pack
alone is at most `partly built`. Each pass
line ends with the reference standard it is measured against (public
work or a published method, studied for technique only).

Tools named here:

- **The edit suite** (`packages/edit/`): looks at footage, tries one
  change with before and after, renders stills, a draft and a final;
  writes OTIO, FCPXML and EDL. Run with
  `cd packages/edit && npx vitest run` (81 tests passed on
  2026-12-11, 2 skipped). Its FFmpeg engine is the draft tier only.
- **delivery-profiles** (`packages/delivery-profiles/`): what each
  platform takes, with a checker that refuses a file off its profile.
  125 tests passed on 2026-12-11.
- **viewer-av and viewer-frames** (`packages/viewer-av/`,
  `packages/viewer-frames/`): a model watches a film or its frames and
  answers fixed questions. 53 and 20 tests passed on 2026-12-11 on
  recorded answers; a live call waits for the key (`LEDGER.md` 4eg).
  Under `LEDGER.md` 4er this stands where a viewing panel of two
  editors stood: a model's answer is a second opinion, and no row
  here claims a person looked.
- **arabic-check** (`packages/arabic-check/`): renders Arabic text,
  reads it back by OCR and checks the shaping. 32 tests passed on
  2026-12-11; the 20 OCR tests skip here because the OCR language data
  is not installed.

The agent counts as built only when every row has passed and the
owner has seen the proof work (4en). Today no row has had that step.

## Summary of state

Built: 3 rows. Partly built: 19. Not built: 1. Rows: 23.

Round 58 added a "Taught in" field to every row (the pack file that
teaches it), changed the judges in the proofs to model viewers (4er),
and added F20 to F23 for what the pack has taught since round 49. No
mark moved; no proof was re-run in round 58.

Re-marked on 2026-12-11 (round 49). F01 to F12 keep their marks. The
proofs re-run: the edit suite (81 passed, 2 skipped), delivery-profiles
(125 passed), and a shot-gap read on a six-shot film (F03). F13 to F19
are new. No row moved up; the gaps of F03, F06 and F07 were corrected.

## Rows

### F01. Choosing takes

- Mastery: picks the take with the fewest faults for each beat and
  uses the middle of a generated clip, where it is steadiest.
- Proof task: from six takes of three shots, choose and record why;
  a model viewer chooses blind from the same sheet; compare.
- Measured by: the edit suite's take sheet and the model's blind choice.
- Pass line: the choice matches the model viewer in 3 of 3 shots;
  every cut sits clear of the first and last 0.5 second of a clip.
  Reference: a published editing text on coverage and take choice.
- State: partly built
- Backed by: skills/film-editor/playbooks/choose-takes.md,
  skills/film-editor/frameworks/generated-faults.md,
  packages/edit/src/takes.ts,
  packages/edit/tests/look.test.ts
- Taught in: `choose-takes.md` (several attempts, the middle of a clip);
  `take-in-the-assets.md`; `generated-faults.md` for the names.
- Gap: takes are laid side by side and recorded (`edit_look` tests
  pass); no blind choice by a model has been run. Needs the key.

### F02. The first two seconds

- Mastery: opens on the strongest frame and holds a scroller, judged
  as a cover, muted, and alone.
- Proof task: cut the hook of five films and have the model viewer judge
  each three ways.
- Measured by: the rough-cut check and the viewer questions.
- Pass line: 4 of 5 hooks pass all three tests for the viewer.
  Reference: published platform guidance on early retention
  and public winning campaigns, read for structure only.
- State: partly built
- Backed by: skills/film-editor/checklists/rough-cut-check.md,
  skills/film-editor/frameworks/attention-in-the-emirates.md,
  skills/film-editor/playbooks/build-the-rough-cut.md
- Taught in: `attention-in-the-emirates.md` (the three tests); the
  first two seconds in `short-film-structure.md` and `build-the-rough-cut.md`;
  `cover-frame.md`.
- Gap: no measure of a hook. `viewer-frames` has a two-second
  question; it has not been asked on a real cut. Needs the key.

### F03. Pace and structure by platform

- Mastery: a change every 1.5 to 3 seconds, a larger reset every 6 to
  8, length and shape set by the platform.
- Proof task: cut one story for 9:16 feed, story and a 30 second
  version; read the shot-change gaps.
- Measured by: `edit_look` shot-change times and the pace framework.
- Pass line: 90 per cent of gaps between 1.5 and 3 seconds; no
  version over its platform's length. Reference: published platform
  length guidance in the delivery profiles.
- State: partly built
- Backed by: skills/film-editor/frameworks/pace-by-platform.md,
  skills/film-editor/frameworks/short-film-structure.md,
  packages/edit/src/look.ts,
  packages/edit/tests/look.test.ts
- Taught in: `pace-by-platform.md` (the 1.5 to 3 second rule, the reset);
  `short-film-structure.md` (hook, turns, end).
- Gap: shot changes are measured; no rule reads the gaps as a verdict.
  Read on 2026-12-11: a six-shot film gave gaps 2, 2.5, 2, 1, 3 and
  2 s, so 5 of 6 sat in 1.5 to 3 s; the share was counted by hand.

### F04. Cutting to voice and to beat

- Mastery: cuts to the voice first, then nudges to the beat grid
  within two frames, never bending the voice.
- Proof task: cut a film to a generated voice and a music bed; read
  the beat misses and the voice join.
- Measured by: the beat check and the narration join test.
- Pass line: 9 of 10 cuts within 40 ms of the beat; a shot shorter
  than its measured voice is refused. Reference: broadcast and music
  video timing practice for cuts on beat.
- State: built
- Backed by: skills/film-editor/playbooks/cut-to-voice-and-music.md,
  skills/film-editor/frameworks/sound-off.md,
  packages/edit/src/beat-check.ts,
  packages/edit/src/narration-join-check.ts,
  packages/edit/tests/captions-beat.test.ts,
  packages/edit/tests/narration-join.test.ts
- Taught in: `cut-to-voice-and-music.md` (voice first, beat within two
  frames); `sound-off.md` for the muted test.
- Gap: none for the timing. Taste in the choice of cut is F12.

### F05. Cuts, joins and continuity

- Mastery: every cut has a reason; joins hide no jump in light,
  position or eyeline; a wrong cut is named as wrong.
- Proof task: cut a scene of six shots with a character; list each
  join with its reason and check light and eyeline.
- Measured by: the rough-cut check and the viewer questions.
- Pass line: 0 unexplained jumps found by the viewer; every cut
  carries a stated reason. Reference: a published text on continuity
  editing and the 180-degree rule.
- State: partly built
- Backed by: skills/film-editor/frameworks/cuts-and-joins.md,
  skills/film-editor/playbooks/cut-for-continuity.md,
  skills/film-editor/examples/rimal-rough-cut.md
- Taught in: `cuts-and-joins.md` (join by join); `cut-for-continuity.md`
  (people, products, places); `one-source-many-angles.md`.
- Gap: no tool finds a jump cut or an eyeline break; only the model
  question "does a cut not join" exists, and needs the key.

### F06. Speed, ramps and time

- Mastery: speed changes serve the beat and the product; ramps ease;
  slow motion is never from frames that were not shot.
- Proof task: ramp a shot, hold a frame and reverse one; render and
  read the frame counts.
- Measured by: the timeline tests for ramp, hold and reverse.
- Pass line: every ramp output is longer than its source and eases;
  hold and reverse give exact frame counts in the render. Reference: the
  OpenTimelineIO model of speed and time effects.
- State: partly built
- Backed by: skills/film-editor/frameworks/speed-and-time.md,
  packages/edit/src/speed.ts,
  packages/edit/tests/more.test.ts
- Taught in: `speed-and-time.md` (ramps, holds, reverse, no invented frames).
- Gap: mechanics tested; no judgement of when to ramp. The hold and
  reverse tests assert length to within half a second
  (`more.test.ts`), not an exact frame count.

### F07. Captions in Arabic and English

- Mastery: captions timed to the voice, split by language, read in
  time, in the right script and order.
- Proof task: caption a bilingual film and run the caption check.
- Measured by: the caption checks in edit and delivery-profiles.
- Pass line: no word under 0.15 s; words in order; runs split at a
  language change; the automated reader finds 0 misreadings. Reference:
  published caption standards for reading speed and line length.
- State: partly built
- Backed by: skills/film-editor/checklists/caption-check.md,
  skills/film-editor/frameworks/reading-time.md,
  packages/edit/src/captions.ts,
  packages/delivery-profiles/src/captions-check.ts,
  packages/delivery-profiles/tests/captions.test.ts,
  packages/edit/tests/captions-beat.test.ts
- Taught in: `reading-time.md` (Arabic slower than English);
  `words-and-captions.md`; `auto-captions.md` (speech to timed
  words); `caption-check.md`.
- Gap: timing rules are tested; captions are not rendered and read back
  by `arabic-check`, and the automated reader needs the key.

### F08. Picture lock and change control

- Mastery: the picture locks at the Creative Director's signature; a
  change after lock is a new version with a record; extra work is a
  new order, never a hand price (4qy).
- Proof task: lock a cut, then request three changes and handle each.
- Measured by: the passes-and-lock check and the render gate test.
- Pass line: no render without a lock receipt passes; every change
  gets a version number and a reason. Reference: a post-production
  lock and conform procedure from a published studio guide.
- State: partly built
- Backed by: skills/film-editor/frameworks/picture-lock.md,
  skills/film-editor/playbooks/change-after-lock.md,
  skills/film-editor/checklists/passes-and-lock-check.md,
  packages/edit/src/render-gate.ts,
  packages/edit/tests/render-gate.test.ts
- Taught in: `picture-lock.md`; `fine-cut-and-lock.md`; `change-after-lock.md`
  (same-length swaps, a new version otherwise);
  `take-in-the-passes.md`.
- Gap: the gate refuses a narrated cut with no receipt (4 tests pass);
  the change record, version number and cost are on paper only.

### F09. Hiding generated faults

- Mastery: finds a generated clip's drift, flicker and artefacts and
  cuts around them, or sends the shot back with the measure.
- Proof task: seed ten known faults in clips and cut a film; count
  those that reach the final.
- Measured by: the final-film audit and a viewing model's answers.
- Pass line: 0 of 10 seeded faults visible in the final at phone size;
  each refused shot carries a fault name. Reference: published
  artefact catalogues from the model makers.
- State: partly built
- Backed by: skills/film-editor/playbooks/hide-generated-faults.md,
  skills/film-editor/checklists/final-film-audit.md,
  packages/viewer-frames/src/viewer.ts
- Taught in: `generated-faults.md` (the names); `hide-generated-faults.md`
  (hide, expose or send back with frames);
  `take-in-from-generation.md`; `ai-assisted-post.md`.
- Gap: viewers exist and pass on recorded answers; no seeded-fault set
  has been made, and a live run needs the key.

### F10. Versions and delivery by platform

- Mastery: one cut, every platform's file at its own standard, so no
  platform re-compresses, with a cover frame for each.
- Proof task: deliver a film in feed, story and carousel forms and
  run each file through the profile checker.
- Measured by: the delivery profile checker and the loudness test.
- Pass line: every file passes its profile; a file the checker refuses
  is not delivered; loudness at target within 1 LU. Reference: each
  platform's own published specification page.
- State: built
- Backed by: skills/film-editor/playbooks/versions-and-cover.md,
  skills/film-editor/playbooks/deliver-the-film.md,
  packages/edit/src/deliver.ts,
  packages/edit/src/loudnorm.ts,
  packages/edit/tests/deliver.test.ts,
  packages/edit/tests/loudnorm.test.ts,
  packages/delivery-profiles/tests/check.test.ts
- Taught in: `versions-and-cover.md`; `deliver-the-film.md`;
  `cover-frame.md`; `close-out-and-archive.md` for the archive.
- Gap: none for the file checks. The cover frame is judged by the viewer's cover
  question, not by a measure of the frame.

### F11. Hand-over and interchange

- Mastery: the timeline leaves in OTIO, FCPXML and EDL whole, and an
  edit made elsewhere comes back intact.
- Proof task: write a timeline, edit it in another tool's file, read
  it back.
- Measured by: the interchange test.
- Pass line: the timeline returns with source, in, out, speed, join
  and grade the same in all three forms. Reference: the published
  OpenTimelineIO, FCPXML and CMX 3600 EDL specifications.
- State: built
- Backed by: skills/film-editor/playbooks/hand-over-to-a-person.md,
  skills/film-editor/frameworks/after-effects-and-capcut-routes.md,
  packages/edit/src/otio.ts,
  packages/edit/src/fcpxml.ts,
  packages/edit/src/edl.ts,
  packages/edit/tests/interchange.test.ts
- Taught in: `hand-over-to-a-person.md` (what leaves, what returns, the loss
  list); `nle-seats-and-routes.md`;
  `after-effects-and-capcut-routes.md`.
- Gap: none for the files. No named editing application has opened one.

### F12. A cut a leading studio would sign

- Mastery: a finished film whose story, rhythm and polish stand next
  to a leading agency's work for the same sector and platform.
- Proof task: cut three briefs; show them blind, with three agency
  films, to five model viewers that rank them.
- Measured by: the final-film audit and the blind ranking.
- Pass line: no cut ranked last by 3 of 5 viewers; the audit shows 0
  failures. Reference: public work from award-winning agency films,
  read for technique only.
- State: not built
- Backed by: skills/film-editor/checklists/final-film-audit.md,
  skills/film-editor/examples/rimal-video-deliverable.md
- Taught in: `final-film-audit.md`; the two video-deliverable examples;
  `review-and-brief-another-editor.md` (judging a cut).
- Gap: no blind ranking has been run; no reference set is kept.

## Rows added in round 49

What a senior editor in a UAE agency does in a week that the first
twelve rows did not hold: Arabic on screen, every ratio from one
master, cutdowns, broadcast and screen delivery, the season's rules,
the audit that runs without a person, and render capacity.

### F13. Arabic and bilingual words on screen

- Mastery: titles, lower thirds and price cards in Arabic and English
  that shape, join, read right to left and keep digits as chosen, at
  phone size and on a final frame.
- Proof task: build six title cards (Arabic, English, mixed, price,
  phone number, Ramadan greeting) and read each back from a render.
- Measured by: `arabic-check` render, shaping and OCR read-back, and
  the layers check on a six-shot film.
- Pass line: 9 of 10 words read back at 32 px on all six; 0 missing
  glyphs; the layers check refuses a card cut by the frame or too
  small. Reference: the published Unicode Arabic shaping rules and the
  platforms' safe-area pages.
- State: partly built
- Backed by: skills/film-editor/uae.md,
  skills/film-editor/playbooks/words-and-captions.md,
  packages/arabic-check/src/readback.ts,
  packages/arabic-check/src/shape.ts,
  packages/edit/src/layers-check.ts,
  packages/edit/src/blender-tpl-tower.ts
- Taught in: `uae.md` (Arabic on screen); `words-and-captions.md`;
  `reading-time.md`.
- Gap: `arabic-check` reads text it renders itself; no step reads a
  frame of a finished film. The OCR tests skip here (no language data).

### F14. One master, every ratio, inside the safe zone

- Mastery: a 16:9 master reframed to 9:16, 4:5 and 1:1 with the
  subject and the words kept inside each platform's safe zone.
- Proof task: reframe one film to four ratios and check each file and
  its words.
- Measured by: the profile checker, the layers check and the reframe
  numbers in the Blender job.
- Pass line: every file passes its profile; 0 layers outside the safe
  area in the layers check. Reference: the platforms' own published
  safe-zone pages.
- State: partly built
- Backed by: skills/film-editor/frameworks/reframing.md,
  packages/edit/src/layers-check.ts,
  packages/edit/src/blender-job.ts,
  packages/delivery-profiles/src/check.ts,
  packages/delivery-profiles/tests/check.test.ts
- Taught in: `reframing.md`; `versions-and-cover.md`.
- Gap: the profile checker lists `safeZone` as not measured (it does
  not read the picture's text); only the layers check reads the words.

### F15. Cutdowns and bumpers from one story

- Mastery: a 30 second film cut to 15 and 6 seconds that keep the
  hook, the product and the call to act, each at its platform length.
- Proof task: cut a 30 second film to 15 and 6 seconds and name what
  each version keeps.
- Measured by: the profile checker and `edit_look`.
- Pass line: no version over its platform's length; the 6 second
  version opens on the strongest frame and shows the product.
  Reference: the platforms' published length limits.
- State: partly built
- Backed by: skills/film-editor/frameworks/short-film-structure.md,
  skills/film-editor/frameworks/pace-by-platform.md,
  packages/edit/src/deliver.ts,
  packages/delivery-profiles/tests/check.test.ts
- Taught in: `short-film-structure.md`; `pace-by-platform.md`;
  `versions-and-cover.md`; `same-day-event-edit.md` for a fast one.
- Gap: lengths are refused by the profile; which beats to keep is
  judgement in the pack, and nothing checks a cutdown for them.

### F16. TV, cinema and screen delivery

- Mastery: the film leaves in the form a broadcaster, a cinema chain or
  an outdoor screen takes, at the right loudness, length and legibility.
- Proof task: deliver one spot to a broadcast profile and a screen
  profile and run each file through its checker.
- Measured by: the broadcast and screen checkers in delivery-profiles.
- Pass line: each file passes; a file off its profile is refused;
  loudness within 0.5 LU of -23 LUFS for broadcast (a house check, not
  an R 128 figure). Reference: EBU R 128 and the screen operators'
  published specifications.
- State: partly built
- Backed by: skills/film-editor/playbooks/deliver-the-film.md,
  packages/delivery-profiles/src/broadcast-data.ts,
  packages/delivery-profiles/src/dooh-check.ts,
  packages/delivery-profiles/src/dooh-legibility.ts,
  packages/delivery-profiles/tests/dooh.test.ts
- Taught in: `deliver-the-film.md`; the out-of-home pack's film delivery
  files, linked from the router.
- Gap: the broadcast row is EBU R 128, not a UAE broadcaster's own
  page (none found); no cinema profile; no film of this kind made.

### F17. UAE content rules and the calendar

- Mastery: a cut that respects the season and the setting: dress,
  gesture, music, alcohol, religious and royal imagery, Ramadan
  pacing, and the national days. It names the rule and the source and
  does not claim a cut is compliant.
- Proof task: take five briefs (Ramadan, National Day, a clinic, a
  restaurant, a property) and list the rules each cut must meet.
- Measured by: the brief check list and the viewer questions.
- Pass line: every brief carries its rules with a source line; the
  viewer answers 0 of the faults for 5 of 5 cuts. Reference: the
  published guidance of the UAE media bodies, read on a dated page.
- State: partly built
- Backed by: skills/film-editor/uae.md,
  skills/film-editor/frameworks/attention-in-the-emirates.md,
  packages/engine/src/marketing/gulf-calendar-moving.ts,
  packages/viewer-frames/src/questions.ts
- Taught in: `uae.md` (dress, season, taste); `attention-in-the-emirates.md`.
- Gap: knowledge and a calendar; no code reads a cut for these cues,
  and the viewer is not asked about them. Needs the key.

### F18. The audit that runs with no person

- Mastery: every final film is read by the machine checks and the
  model viewer before it goes out, and a failed question stops it.
- Proof task: run the nine viewer questions, the caption check, the
  loudness test and the profile check on one final film.
- Measured by: viewer-av and viewer-frames tests, the caption check and
  the profile checker.
- Pass line: every check returns an answer; a failed check blocks the
  delivery; the report says "checked by automated readers". Reference:
  `docs/standards/automated-review.md`.
- State: partly built
- Backed by: skills/film-editor/checklists/final-film-audit.md,
  packages/viewer-frames/src/viewer.ts,
  packages/viewer-frames/src/questions.ts,
  packages/viewer-av/tests/compare.test.ts,
  packages/delivery-profiles/src/captions-check.ts
- Taught in: `final-film-audit.md`; `rough-cut-check.md`;
  `passes-and-lock-check.md`.
- Gap: the parts pass on recorded answers; nothing joins them into one
  blocking gate, and a live call needs the key (4eg).

### F19. Render capacity and turnaround

- Mastery: a draft in minutes and a final on a rented GPU inside the
  agreed time, with the cost of each render recorded.
- Proof task: queue five finals and read the time and cost of each.
- Measured by: the edit-remote tests and the render record.
- Pass line: every job records engine, seconds and cost; a job that
  cannot finish in its time is refused before it starts. Reference:
  the GPU host's published pricing page.
- State: partly built
- Backed by: skills/film-editor/frameworks/nle-seats-and-routes.md,
  packages/edit-remote/src/runpod.ts,
  packages/edit-remote/tests/remote.test.ts,
  packages/edit/src/resolve.ts
- Taught in: `nle-seats-and-routes.md`; `drive-the-edit-suite.md`; `tools.md`.
- Gap: tests pass on stand-ins (12 passed); no render has run on a
  rented GPU and no time budget is checked.

## Rows added in round 58

Playbooks written after round 49 that no row held: auto captions, the
creator style, the picture side of a dub and AI-assisted post.

### F20. Auto captions from speech

- Mastery: speech becomes timed Arabic and English words by the best
  route open, with names as key terms and no claim of a transcript
  that was not made.
- Proof task: run the three routes on a fixture voice and compare
  the word times with the known script.
- Measured by: the caption check and the fixture's word times.
- Pass line: no word under 0.15 s; words in order; every route names
  what it did. Reference: the caption standard cited in `sources.md`.
- State: partly built
- Backed by: skills/film-editor/playbooks/auto-captions.md,
  skills/film-editor/checklists/caption-check.md,
  packages/edit/src/captions.ts,
  packages/edit/tests/captions-beat.test.ts
- Taught in: `auto-captions.md` (routes, steps, numbers and traps);
  `reading-time.md`; `caption-check.md`.
- Gap: `packages/captions` now makes the words (offline tests on
  recorded answers); its engines are not yet run live, and the fixture
  is read against the voice by `viewer-av`.

### F21. The creator-style cut and the same-day edit

- Mastery: a native-feeling cut with a spoken hook in the first six
  frames, and an event film out in hours, with every check that still
  applies kept.
- Proof task: cut one brief both ways and read the hook, pace and
  caption timings; plan a same-day clock for an event.
- Measured by: `edit_look` shot times and the rough-cut check.
- Pass line: hook inside six frames; every check named in the
  playbook run; no film leaves without its rights record.
- State: partly built
- Backed by: skills/film-editor/playbooks/cut-creator-style.md,
  skills/film-editor/playbooks/same-day-event-edit.md,
  skills/film-editor/checklists/rough-cut-check.md,
  packages/edit/src/look.ts
- Taught in: `cut-creator-style.md` (the look as decisions, what must
  still be checked); `same-day-event-edit.md` (the clock, the rules).
- Gap: the figures for a held hook are judgement until a first real
  job measures them (see the verification note).

### F22. The picture side of a dub

- Mastery: conforms the picture to a new voice, syncs a visible mouth
  within the window, and times Arabic subtitles and on-screen text.
- Proof task: conform a fixture film to a longer Arabic phrase table
  and read the new shot lengths.
- Measured by: the conform arithmetic and the narration join test.
- Pass line: no shot shorter than its measured voice; sync inside 1
  frame early to 3 late at 24 fps. Reference: ITU-R BT.1359.
- State: partly built
- Backed by: skills/film-editor/frameworks/picture-side-of-a-dub.md,
  packages/edit/src/conform.ts,
  packages/edit/src/narration-join-check.ts,
  packages/edit/tests/narration-join.test.ts
- Taught in: `picture-side-of-a-dub.md`; the voice side stays with
  the `sound-designer`.
- Gap: the sync window is not measured against real dubbed shots.

### F23. AI-assisted post and close-out

- Mastery: uses an AI tool for part of a cut, caption or clean-up only
  with its check; archives a delivered film so it can be re-cut.
- Proof task: take one AI-assisted step and one archive; run the
  check each names.
- Measured by: the final-film audit and the archive list.
- Pass line: every AI step has its named check and a record; the
  archive lists media, timeline, passes, rights and the hand-over
  note.
- State: partly built
- Backed by: skills/film-editor/playbooks/ai-assisted-post.md,
  skills/film-editor/playbooks/close-out-and-archive.md,
  skills/film-editor/checklists/final-film-audit.md
- Taught in: `ai-assisted-post.md` (uses and the check each needs);
  `close-out-and-archive.md` (steps, the hand-over note).
- Gap: the playbook now names an archive read-back against the
  manifest, run by the host; no package reads an archive yet.
