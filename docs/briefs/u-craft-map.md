ROLE: WORKER

# Brief: craft maps for every agent, units M1 to M4 (4gt, 4gw)

Your kickoff message names your unit. Lead:
`session_01CnH9wt6XhAcUhHV3HNiWX3`. Branch `claude/u-map-<m1..m4>`
from `origin/claude/adoring-franklin-htqrwx`. Push only there, at
least every 30 minutes. Open no pull request. Time limit 150
minutes; check `date -u`. Progress line to the lead at 75 minutes,
report at the end, both with `send_message`.

## Why

Read `LEDGER.md` 4gs, 4gt, 4gu, 4gv and 4gw. Each agent must be at
the level where no human does the job better, and the owner will not
name the gaps one by one. You find them.

## Your agents

- M1: managing-director, marketing-strategist, performance-lead,
  account-manager, client-onboarding, project-manager,
  operations-manager, costing-analyst.
- M2: copywriter, arabic-editor, gulf-reader, trend-analyst,
  marketing-analyst, seo-specialist, ppc-specialist,
  crm-email-specialist.
- M3: social-media-manager, community-manager, cro-specialist,
  web-developer, graphic-designer, logo-designer,
  business-kit-designer, creative-director.
- M4: film-producer, film-editor, colourist, compositor,
  sound-designer, generation-specialist, quality-reviewer.

## What to do, per agent

1. Write the craft map: every area of knowledge and skill that the
   best practitioner of this role in the world would hold, in a tree
   (domain, area, topic), at least 60 topics per agent. Build it
   from the profession's own sources (the standard textbooks and
   courses, the vendor certifications' syllabi as lists of topics,
   senior job descriptions, the tools' documentation tables of
   contents, award juries' criteria), not from the pack. Name each
   source.
2. Read the agent's pack and every shared pack its `agents/<id>/
   agent.md` lists. For each topic mark: held (name the file),
   thin (name the file and what is missing), or missing.
3. List the tools a top practitioner uses for the role, each with:
   whether the agency can use it (open-source, free, or already in
   `LEDGER.md`; anything paid is marked "needs the owner"), and
   whether the pack teaches it to vendor-documentation depth.
4. Rank the thin and missing topics by how often a UAE client's work
   would need them, and group them into units of work of about 10
   to 25 topics each, each with the files it would add.

Write `docs/assessment/craft-map/<agent>.md` for each agent (under
about 300 lines; split into `-2.md` if needed) and one
`docs/assessment/craft-map/<unit>-summary.md` with the ranked units
across your agents. No pack file is changed.

Rules: the repository is public: describe gaps plainly but say
nothing about any exam or its results; no client names; UAE only;
British spelling; lines at most 80 characters.

## Checks

`node tools/check-lines.mjs`.

## Report

Branch and tip; per agent: topics, held, thin, missing counts; the
top 5 units; what the brief got wrong.
