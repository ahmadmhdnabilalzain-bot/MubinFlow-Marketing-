# Handover

## START HERE

- This repository holds an AI marketing agency for UAE businesses: 17
  agents, each with a senior-level knowledge pack, working through a
  client lifecycle from onboarding to reporting. It will link into the
  MubinFlow platform as the "Social media and digital marketing" module
  group.
- Read in this order: this file; `LEDGER.md` (owner decisions and the
  lead's calls); `docs/standards/knowledge-pack.md`;
  `docs/superpowers/specs/2026-12-06-marketing-agency-module-design.md`;
  `docs/superpowers/plans/2026-12-06-plan-1-knowledge-packs.md`.
- The integration branch is `claude/zen-fermi-i987q2`. `main` holds
  only the first commit. No pull request is opened unless the owner
  says "open the pull request".
- The way of working is in `CLAUDE.md`: a lead session plans, briefs,
  monitors, reviews and merges; Sonnet 5.5 sub-sessions build.

## What this project is

The owner's direction of 2026-12-06 is kept word for word in
`docs/direction/2026-12-06-owner-direction.md`. In short: ten service
areas to master, 17 roles at senior level, a pipeline of 13 agents, and
an org chart that says who signs off what. The machine-readable form is
in `org/org.json` and `org/artifacts.json`.

## Current state (2026-12-06)

Stage 1 of four (knowledge) is built and accepted; stage 2 has
started.

- All 25 knowledge packs are merged: 17 role packs and 8 shared packs,
  about 900 files. Each was examined by an independent reviewer (an
  exam taken by a fresh agent holding only the pack, a sample of
  sources opened, coverage against the brief), fixed by the session
  that built it, re-checked by the lead and merged. One pack
  (`industry-playbooks`) was rewritten after its first review and
  reviewed again.
- The packs were then aligned to `docs/standards/hand-offs.md`: one
  meaning for sign-off, review, client approval, release and standing
  release; one header for every hand-off document; one home for each
  kind of fact; break-even on contribution. Every check passes:
  `node tools/validate-pack.mjs --all`, `node tools/check-org.mjs`,
  `node tools/check-lines.mjs`, 209 tool tests.
- A final cross-pack check of the finished tree found a last set of
  small disagreements and one larger gap: worked examples that did not
  follow their own templates. The standard (now version 6) makes a
  template and its examples one contract, and the checker enforces
  the structure. Every pack's writer made its pack pass: all 25 packs
  are merged and `npm run check` passes.
- Stage 2 (agents and workflow) is planned in
  `docs/superpowers/plans/2026-12-06-plan-2-agents-and-workflow.md`.
  Merged: unit A and A2 (the contract package: the shared frame, a
  registry, field kinds, tests that tie a schema to its template and
  example), unit C (the release policy and the order of work as
  generated constants, the inputs of the seven tools, the record of a
  standing release) and units D and D2 (`org/lifecycle/`,
  `org/release-policy/`).
- Running: ten schema units (`docs/briefs/s2-b-artifact-schemas.md`,
  branches `claude/s2-b1` to `claude/s2-b7b`), unit A3 (the three
  pilot schemas rewritten to their fixed templates,
  `claude/s2-a-foundation`) and unit E (the workflow rules,
  `claude/s2-e`).
- The schema units read each example field by field and found fields
  the examples leave out. A unit records each one in
  `packages/contract/tests/fixtures/marketing/<id>.patches.json`; the
  pack's writer then fills the example. The aim is that every patches
  file ends up empty.
- Not started: unit F (the shared protocol and the 17 agent files),
  unit G (the walk-through proof), the runtime and its link to
  MubinFlow (stage 3), evaluation runs and an end-to-end dry run
  (stage 4).

Pack status is in the unit list of plan 1; stage 2 units are in
plan 2.

## Run it

```
node tools/check-lines.mjs
node tools/validate-pack.mjs skills/<pack-id>
node tools/validate-pack.mjs --all
node --test tools/*.test.mjs
npm run check
```

Node 22 or later and pnpm 10.28.0; `pnpm install --frozen-lockfile`
before the TypeScript checks. `npm run gen` rebuilds the generated
files of `packages/contract/src/` from `org/`.

## Where things are

- `skills/<pack-id>/`: a knowledge pack. `SKILL.md` is its router.
- `evals/<pack-id>/`: the tests an agent takes on that pack.
- `org/org.json`: roster, reporting lines, pipeline order, stages.
- `org/artifacts.json`: every hand-off document, its maker and signer.
- `org/packs.json`: what each pack must contain; the checker reads it.
- `docs/standards/`: the pack standard, the hand-off and release
  rules, and the fixture clients.
- `docs/briefs/`: one brief per pack, and how to start a sub-session.
- `docs/verification/`: one note per finished pack.
- `org/lifecycle/`, `org/release-policy/`: the order of work and who
  may do what at each release level.
- `packages/contract/`: a schema for each hand-off document, the
  shared frame, the tool inputs; generated constants from `org/`.
- `tools/`: the checkers, the generators and their tests.

## How to start or resume a sub-session

See `docs/briefs/README.md` for the exact call and the kickoff message.

## Known limits and open questions

- Islamic calendar dates for 2027 in the packs are estimates until
  announced.
- Legal content is guidance for marketers; nothing here is legal
  advice, and no file claims compliance.
- No agent yet runs for a real client: connections to social, ad and
  messaging accounts are stage 3 and need the owner's accounts.
- The exam each reviewer runs uses scenarios written by the pack's own
  author, so a high score shows a pack answers its own tests. Later
  reviewers add questions of their own; stage 4 needs scenarios written
  independently of every pack.
- Arabic wording in the packs has had no native review.
- Some official pages refuse automated reading; facts that rest on
  them are tagged `[unverified]` in the packs and need a person with a
  browser.

## Next step

1. Merge each schema unit (`s2-<unit>: pushed <sha>`): check its
   scope, run `npm run check`, read each schema against its template,
   join the stage files two units share, run `npm run gen`.
2. Merge each pack's example fixes (`<pack>: examples <sha>`), then
   have the unit that owns the artifact empty its patches file.
3. Merge unit E after an independent review. Write the brief for
   unit F and start it; then unit G.
