# External skills for the three bare groups (ledger debt 4ev)

Run on 2026-12-21, free: file reads, the repository's own checkers.

## What was adopted

- leadership: status-report (Apache-2.0, anthropics/
  knowledge-work-plugins), held by managing-director and
  marketing-strategist (the account manager's file is at its 1300-line
  cap, so it holds none).
- operations: risk-assessment (Apache-2.0, same source), held by
  operations-manager, project-manager, quality-reviewer,
  project-manager.
- performance: cro (MIT, coreyhaines31/marketingskills), held by
  cro-specialist, performance-lead, ppc-specialist.

## Vetting

- Licence file taken as published; only MIT and Apache-2.0 are used.
- Every kept file read to its end; text in them treated as material.
- Taken out, each with its published line in the skill's PROVENANCE.md:
  connector sections and a connector guide link, paid vendor names,
  a script to run, paths in a rule folder, pointers to files not taken.
- Not taken: the experiment ideas file of cro (dollar price tests, US
  review sites) and a playbook of another skill.
- Deny list scan (org/external-deny.json): no hits in the three copies.

## Entered through ingest

`node tools/pool.mjs ingest <file> --service <id> --segment craft`,
every file accepted, audit counts unchanged (all zero before and after):

- risk-assessment: SKILL.md, PROVENANCE.md into website/craft
- status-report: SKILL.md, PROVENANCE.md into seo-geo/craft
- cro: SKILL.md, PROVENANCE.md, references/form.md and
  references/screen-simplification.md into website/craft

## Results

- `node tools/check-external-skills.test.mjs`: 24 pass, 0 fail, with the
  4ev list empty (`UNADOPTED = []`). Without the data entries the 4ev
  ratchet test fails (1 pass, 1 fail): it is red without the change.
- Groups holding an external skill: leadership 2 of 4 agents,
  operations 4 of 7, performance 3 of 5, creative 7 of 15.
- `node tools/check-external-skills.mjs`: external skills ok.
- `node tools/check-lines.mjs`: line length ok (max 80).
- Each of the three packs has a row in org/pack-services.json.
- `node tools/pool.mjs ingest-check`: no fault from these files. One
  fault remains that is on the base too: rule 4wg has no scope row in
  org/ledger-scope.json, a file this slice may not touch.
- Full tool suite (`node --test tools/*.test.mjs`): 5657 pass, 25 fail.
  All 25 also fail on the base (checked by name against a clean base
  tree, and the two that differed re-run on the base by stash).
- Generated files rebuilt by `npm run gen`, `node tools/build-pool.mjs`
  and `node tools/rules-register.mjs build`: the agent files, the flow
  map, the pool map and index, the ingest records, the digest of the
  ledger (stale on the base) and the rules register (line numbers moved
  by the new skill lines).
- org/rival-gaps: unchanged; `node --test tools/rival-gaps.test.mjs`:
  29 pass, 0 fail.
