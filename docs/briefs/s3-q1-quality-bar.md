# Brief: stage 3, unit Q1: the quality bar

ROLE: WORKER

Branch: `claude/s3-q1`. Lead: the session that started you. Time
limit: 90 minutes. Open no pull request. Do the work yourself.

## Goal

One standard, `docs/standards/quality-bar.md`, that says in checkable
terms how good a piece of media must be before this agency lets it
out, and how that is judged. The owner's instruction is that the work
must be better than that of the leading Dubai agencies
(`docs/direction/2026-12-06-owner-direction-21.md`) and must meet his
specification of a professional media creator
(`docs/direction/2026-12-06-owner-direction-27-blueprint.md`; the
lead's reading is `LEDGER.md` sections 4t and 4x). The packs hold the
craft; this document holds the bar and names where each part of it is
measured. It restates no craft.

Done when the checks pass and a reviewer holding only this document
and the packs it points to could score a finished piece and reach
the same pass or fail as another reviewer.

## Read first

`CLAUDE.md`; `LEDGER.md` 4k, 4r to 4x; the blueprint, sections 1, 24,
26, 27 and 29 in full and the rest by its headings;
`docs/research/s3-benchmark.md` and its three parts;
`docs/standards/hand-offs.md`; `docs/standards/knowledge-pack.md`
(for house style only); the scoring and checking files the packs
hold: `skills/video-editing/scoring-sheet.md`, `final-check.md`,
`inputs.md`; `skills/media-generation/scoring-sheet.md`,
`judging.md`; `skills/video-production/plan-scoring.md`,
`quality-checklist.md`; the creative director's and the graphic
designer's review checklists (`skills/creative-director/checklists/`,
`skills/graphic-designer/checklists/`); the copywriter's;
`skills/compliance/SKILL.md` for claims; `skills/platform-specs/`
`delivery-ceilings.md`. `docs/standards/fixture-clients.md`.

## Decisions made (do not revisit)

- **The release scorecard** is the blueprint's: one hundred points
  over ten areas with its weights (objective and audience fit 10,
  concept and originality 10, story and script 10, visual quality 10,
  editing and pacing 15, audio and sound 10, brand consistency 10,
  factual and product accuracy 10, technical delivery 10, rights and
  safety 5). Pass mark 85 for a routine piece, 90 for a campaign's
  leading piece. A critical failure refuses a piece whatever its
  total; the list is the blueprint's 24.1.
- **Each area is fed, not re-invented.** For each area name the pack
  lines, checks and inputs that feed it (by file and heading), who
  scores it, and how the packs' own scales convert to the area's
  points. Where the packs hold nothing that feeds an area, say so in
  your report to the lead, not in the document, and write the area's
  criteria from the blueprint.
- **No one scores their own work.** The maker scores first; the
  recorded score is the reviewer's (the role that signs the document
  off under `org/artifacts.json`), with the viewer's report and the
  measurements as inputs where sound or motion is judged.
- **Nothing is guessed.** An area whose evidence is missing is `not
  scored`; a piece with an area not scored does not pass: it is held
  until the evidence exists. The two things that always need a
  person stay as the packs say (Arabic lettering on screen, the last
  listen of a paid broadcast spot).
- **Against the market.** From the benchmark parts, list what the six
  agencies' public work shows, as observations only, with no client
  name and no judgement of any agency, and beside each the line this
  agency holds itself to, written so that it can be checked on a
  finished piece (for example: captions on every spoken piece, in the
  language spoken; a bilingual piece as two compositions when one
  frame is crowded; the brand visible in the first second; loudness
  measured against the destination). Say plainly what the study could
  not see (sound was not heard; social accounts sat behind sign-in).
  The document never says the agency is better than anyone: it states
  a bar.
- **The six practical tests** of the blueprint's section 26 are the
  proof that the bar can be met. For each: the task, the fixture
  client it uses (from `fixture-clients.md`; choose so that the six
  between them cover food, a service business and a regulated
  sector), what must be delivered, and the pass rule: the scorecard
  at 90 or more, no critical failure, scored by a reviewer that did
  not make the piece. Test C needs raw interview footage and test B a
  real product screen: say what a person or the client must supply.
- **The delivery package**: the blueprint's section 27 "at delivery"
  list, as the list a piece is checked against, each item with the
  document or record that holds it (`org/artifacts.json`).
- No status of work, no weakness of the product, no price, no claim
  of compliance, certification or award. British spelling.

## Shape

At most 300 lines of at most 80 characters. Plain headings: what the
bar is for; the scorecard; critical failures, each with the check
that finds it; who scores and when; against the market; the six
tests; the delivery package; how the bar changes (the lead, on the
owner's direction or on evidence from results).

## Limits

Touch only `docs/standards/quality-bar.md`. If a pack file you point
to lacks the heading you need, point to the file and report the gap.
If a rule here cannot be met, stop and report.

## Checks

`node tools/check-lines.mjs`, `npm run check`.

## Report

Send the lead a message, and repeat it as your final message:
`s3-q1: pushed <sha>`; check results; for each of the ten areas what
feeds it and what you found missing in the packs; each benchmark
observation you used with its file and line; what you could not
decide; skipped; deviated and why; risks. End commit messages with
the trailer your session's own attribution reminder gives.
