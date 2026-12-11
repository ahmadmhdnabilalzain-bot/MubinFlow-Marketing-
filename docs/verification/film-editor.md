# Verification: film-editor pack

## What was built

A role pack at `skills/film-editor/`: router, twenty-three playbooks,
fifteen frameworks, two templates (`rough-cut` and `video-deliverable`),
four checklists, four worked examples, and the UAE, tools and sources
files. Evals at `evals/film-editor/`: questions, scenarios and rubrics
(the original set, the senior-bar set, and the `fm` and `fx4` sets).

## Coverage map

- Structure of a short vertical film, first two seconds, turns, end:
  `frameworks/short-film-structure.md`,
  `frameworks/attention-in-the-emirates.md`.
- Pace by platform and length: `frameworks/pace-by-platform.md`.
- Cuts and joins and when each is wrong: `frameworks/cuts-and-joins.md`.
- Cutting to music and to speech: `playbooks/cut-to-voice-and-music.md`.
- Several angles from one source: `playbooks/one-source-many-angles.md`,
  `frameworks/reframing.md`.
- Speed changes: `frameworks/speed-and-time.md`.
- Choosing a take: `playbooks/choose-takes.md`,
  `playbooks/take-in-the-assets.md`.
- Timing words on screen with the voice: `frameworks/reading-time.md`,
  `playbooks/words-and-captions.md`.
- Cover frame: `frameworks/cover-frame.md`.
- Versions by platform: `playbooks/versions-and-cover.md`.
- Picture lock and change: `frameworks/picture-lock.md`,
  `playbooks/fine-cut-and-lock.md`, `playbooks/change-after-lock.md`.
- Captions in Arabic and English: `frameworks/reading-time.md`,
  `frameworks/sound-off.md`, `uae.md`.
- The edit suite's tools: `tools.md`, `playbooks/drive-the-edit-suite.md`.
- Faults of generated footage and the edit's answer:
  `frameworks/generated-faults.md`, `playbooks/hide-generated-faults.md`.
- Taking in the grade, sound and composite passes:
  `playbooks/take-in-the-passes.md`, `checklists/passes-and-lock-check.md`.
- The two documents: `templates/rough-cut.md`,
  `templates/video-deliverable.md` with their four examples.
- Added since: auto captions (`playbooks/auto-captions.md`), creator
  style (`playbooks/cut-creator-style.md`), same-day event edits
  (`playbooks/same-day-event-edit.md`), AI-assisted post
  (`playbooks/ai-assisted-post.md`), hand-over to a person
  (`playbooks/hand-over-to-a-person.md`), close-out and archive
  (`playbooks/close-out-and-archive.md`), reviewing and briefing an
  editor (`playbooks/review-and-brief-another-editor.md`), the film
  brief (`playbooks/write-a-film-brief.md`,
  `frameworks/film-brief-structure.md`), the grade-sound-composite
  intake, seats and routes (`frameworks/nle-seats-and-routes.md`,
  `frameworks/after-effects-and-capcut-routes.md`), and the picture
  side of a dub (`frameworks/picture-side-of-a-dub.md`).

## Checks

- `node tools/check-lines.mjs`: passes.
- `node tools/validate-pack.mjs skills/film-editor`: passes on a copy of
  the repository whose `org/` data carries the new pack row, the
  `rough-cut` artifact and the changed maker of `video-deliverable`; it
  waits for part R on the real data.

## Finishing pass (round 58, 2026-12-11)

Checked by automated readers and the repository checks; no person
checked any line.

- Router: every file in the pack is linked from `SKILL.md` and no link
  is dead (a script walked every file and every `../` link).
- No file was removed: no file is covered by a newer judgement file.
- Sources: `validate-pack` reports 27 sources and the citation check
  passes, so no source line is left uncited.
- The skill matrix `docs/standards/skill-matrix-film-editor.md` is now
  version 3: a "Taught in" field on every row, the judges in the
  proofs changed to model viewers, and rows F20 to F23 for what the
  pack taught after round 49. No state mark moved; no proof was re-run.
- Findings, left unchanged as the brief asks (lines where a person
  reads, approves or confirms): `evals/film-editor/rubric-bar.md` line
  59 (a person reads Arabic) and line 97 (the film needs the person on
  site); `checklists/final-film-audit.md` line 36 ("a person's
  confirmation where the check is judgment"); `playbooks/
  same-day-event-edit.md` line 20 (a person to approve and release).
  The `arabic-editor` reading Arabic on screen
  (`frameworks/picture-side-of-a-dub.md` line 11 and two examples) names
  a role, not a person.

## What remains

- The pack row in `org/packs.json` and the artifacts of part R.
- The templates and examples of `video-deliverable` that sit in the
  graphic designer's pack move when part R changes its maker.
- Facts that rest on the edit suite's README (branch `claude/s4-ed`) wait
  for its tools to be added to the product.

## Mastery build (2026-12-10)

Two units were added.

- Unit 1, creator-style cut: `playbooks/cut-creator-style.md`. Covers
  hooks, pace, captions, native feel, and the checks that still apply
  (disclosure, meaning, generated people, permit and rights, regulated
  clients).
- Unit 2, picture side of a dub: `frameworks/picture-side-of-a-dub.md`.
  Covers conform arithmetic, lip-sync for a visible mouth, and subtitle
  and on-screen text timing for an Arabic version. The voice side is
  named as the `sound-designer`'s `sound-pass`.
- Evals: `evals/film-editor/questions.md` (six questions),
  `scenarios-3.md` (scenarios 19 and 20) and their entries in
  `rubric.md`.

Checks run on this branch: line length, validate-pack, check-org, tool
tests and the generated-file check (results in the lead's report).

To measure in the first real job:

- whether creator-style cuts hold a first-6-frames spoken hook better
  than the studio cut for each client;
- the working sync window of 1 frame early to 3 frames late at 24 fps
  against real dubbed shots;
- the share of Arabic phrases that overrun their slot, to replace the
  judgement figures with a measured one.

Sources read on 2026-12-10: ITU-R BT.1359 (S22), the TikTok creative
page (S2) and Netflix's Arabic guide (S3: 20 characters a second for
adults; a search excerpt that said 23 was not borne out).
