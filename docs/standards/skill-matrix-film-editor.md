# Skill matrix: the film editor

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

- **The edit suite** (`packages/edit/`): looks at footage, tries one
  change with before and after, renders stills, a draft and a final;
  writes OTIO, FCPXML and EDL. Run with
  `cd packages/edit && npx vitest run` (81 tests passed on
  2026-12-11, 2 skipped). Its FFmpeg engine is the draft tier only.
- **delivery-profiles** (`packages/delivery-profiles/`): what each
  platform takes, with a checker that refuses a file off its profile.
  125 tests passed on 2026-12-11.
- **A viewing panel**: two editors who did not cut the film, who watch
  it muted and with sound and score it on the final-film audit sheet.
  No tool does this today.

The agent counts as built only when every row has passed and the
owner has seen the proof work (4en). Today no row has had that step.

## Summary of state

Built: 3 rows. Partly built: 8. Not built: 1. Rows: 12.

## Rows

### F01. Choosing takes

- Mastery: picks the take with the fewest faults for each beat and
  uses the middle of a generated clip, where it is steadiest.
- Proof task: from six takes of three shots, choose and record why;
  an editor chooses blind; compare.
- Measured by: the edit suite's take sheet and the blind choice.
- Pass line: the choice matches the second editor in 3 of 3 shots;
  every cut sits clear of the first and last 0.5 second of a clip.
  Reference: a published editing text on coverage and take choice.
- State: partly built
- Backed by: skills/film-editor/playbooks/choose-takes.md,
  skills/film-editor/frameworks/generated-faults.md,
  packages/edit/src/takes.ts,
  packages/edit/tests/look.test.ts
- Gap: takes are laid side by side and recorded; no blind trial.

### F02. The first two seconds

- Mastery: opens on the strongest frame and holds a scroller, judged
  as a cover, muted, and alone.
- Proof task: cut the hook of five films and have the panel judge each
  three ways.
- Measured by: the rough-cut check and the panel.
- Pass line: 4 of 5 hooks pass all three tests for both panel
  editors. Reference: published platform guidance on early retention
  and public winning campaigns, read for structure only.
- State: partly built
- Backed by: skills/film-editor/checklists/rough-cut-check.md,
  skills/film-editor/frameworks/attention-in-the-emirates.md,
  skills/film-editor/playbooks/build-the-rough-cut.md
- Gap: no measure of a hook and no panel trial.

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
- Gap: shot changes are measured; no rule reads the gaps as a verdict.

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
- Gap: none for the timing. Taste in the choice of cut is F12.

### F05. Cuts, joins and continuity

- Mastery: every cut has a reason; joins hide no jump in light,
  position or eyeline; a wrong cut is named as wrong.
- Proof task: cut a scene of six shots with a character; list each
  join with its reason and check light and eyeline.
- Measured by: the rough-cut check and the panel.
- Pass line: 0 unexplained jumps found by both editors; every cut
  carries a stated reason. Reference: a published text on continuity
  editing and the 180-degree rule.
- State: partly built
- Backed by: skills/film-editor/frameworks/cuts-and-joins.md,
  skills/film-editor/playbooks/cut-for-continuity.md,
  skills/film-editor/examples/rimal-rough-cut.md
- Gap: no tool finds a jump cut; the panel has not been run.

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
- Gap: mechanics tested; no judgement of when to ramp.

### F07. Captions in Arabic and English

- Mastery: captions timed to the voice, split by language, read in
  time, in the right script and order.
- Proof task: caption a bilingual film and run the caption check.
- Measured by: the caption checks in edit and delivery-profiles.
- Pass line: no word under 0.15 s; words in order; runs split at a
  language change; a native reader finds 0 misreadings. Reference:
  published caption standards for reading speed and line length.
- State: partly built
- Backed by: skills/film-editor/checklists/caption-check.md,
  skills/film-editor/frameworks/reading-time.md,
  packages/edit/src/captions.ts,
  packages/delivery-profiles/src/captions-check.ts,
  packages/delivery-profiles/tests/captions.test.ts,
  packages/edit/tests/captions-beat.test.ts
- Gap: timing rules are tested; no native-reader trial on a render.

### F08. Picture lock and change control

- Mastery: the picture locks at the Creative Director's signature; a
  change after lock is a new version with a cost and a record.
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
- Gap: the gate refuses a narrated cut with no receipt; the change
  record is on paper.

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
  packages/viewer-av/src/viewer.ts,
  packages/viewer-frames/src/viewer.ts
- Gap: viewers exist; no seeded-fault set has been made or run.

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
- Gap: none for the file checks. The cover frame is judged by a person.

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
- Gap: none for the files. No named editing application has opened one.

### F12. A cut a leading studio would sign

- Mastery: a finished film whose story, rhythm and polish stand next
  to a leading agency's work for the same sector and platform.
- Proof task: cut three briefs; show them blind, with three agency
  films, to five judges who rank them.
- Measured by: the final-film audit and the blind ranking.
- Pass line: no cut ranked last by 3 of 5 judges; the audit shows 0
  failures. Reference: public work from award-winning agency films,
  read for technique only.
- State: not built
- Backed by: skills/film-editor/checklists/final-film-audit.md,
  skills/film-editor/examples/rimal-video-deliverable.md
- Gap: no blind ranking has been run; no reference set is kept.
