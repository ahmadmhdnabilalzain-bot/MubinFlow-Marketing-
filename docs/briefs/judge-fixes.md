ROLE: WORKER

# FX1 to FX4: fix the packs from the judges' findings

## Why

Eight judges scored the two rehearsals (Northline, Harbour Roast) as
"level with the category, with named fixes". The owner's bar is
better than the category (LEDGER 4cm). Fix the packs so the agents
stop making these mistakes; do not edit the rehearsal files.

Read first: all files in `docs/assessment/enterprise/judging/`, then
the rehearsal files they cite in `docs/assessment/enterprise/`.

## Decisions already made (do not reopen)

- People in any film, picture or creator piece are AI characters;
  clients accept that (4cq). Where a judge asked for real talent,
  real creators only or "no generated people", write the fix as an
  AI character held consistent across shots, never as real talent.
- Price is not judged and is never compared with other agencies'
  fees (4cs, 4ch, 4cl). Ignore every price finding.
- No claim of compliance, certification or regulator acceptance.

## Units (file sets do not overlap)

- **FX1 idea, copy, Arabic**: `skills/creative-director`,
  `copywriter`, `arabic-editor`, `gulf-reader`, `community-manager`.
  An ownable idea and hero story test; calques list (for example
  "من الحبّة إلى الكوب", "محاصيل", "احصل على"); official place
  names; feminine imperatives and counted nouns; full Arabic scripts;
  every reply set and seasonal greeting written, not promised; an
  approved Arabic holding line before release.
- **FX2 media and measures**: `skills/performance-lead`,
  `ppc-specialist`, `marketing-analyst`, `marketing-strategist`.
  Flowchart with stated CPM assumptions; current Meta objectives and
  frequency caps; reports cover every KPI by market; incrementality
  and holdouts; one forecast used across documents; reserve counted
  once; pacing worded truthfully (behind is behind); the break-even
  test reported; paid start dates after the launch they support;
  pause switch on every platform.
- **FX3 consistency and delivery**: `skills/account-manager`,
  `project-manager`, `quality-reviewer`, `crm-email-specialist`.
  A cross-document gate (same numbers, dates and weekdays in every
  file); a brief-to-deliverable checklist so no asked-for plan is
  missing (influencer, maps listings, launch event); no internal
  costs on client-facing pages; access checklist rows (till export,
  measurement partner); merge fields with Latin names and gender by
  member.
- **FX4 production specs**: `skills/film-editor`, `graphic-designer`,
  `generation-specialist`, `colourist`. A film brief with timecodes,
  sound and shot list; lens and light per frame; no stock look; AI
  characters held across shots; product and place fidelity rules.

Add one eval scenario per fix to the pack's `evals/<pack>/`.

## Checks, branch, time, report

`node tools/check-lines.mjs`, `node tools/check-org.mjs`,
`node tools/validate-pack.mjs skills/<pack>` for each pack touched.
SKILL.md stays at or under 250 lines. Branch in your kickoff message;
push only there; no pull request. 60 minutes. Report to session
`session_013JoX2f6CmJZ8tHqNeYqcwr` with send_message: per fix, the
file changed and the eval added.
