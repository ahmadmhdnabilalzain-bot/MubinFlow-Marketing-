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

Stage 1 of four: knowledge.

- Done: the pack standard, 25 work briefs, the org model, the hand-off
  catalogue, four fixture clients, two checkers with 56 tests.
- Reviewed, fixed and merged (23 of 25): every pack except the two
  below. Each was examined by an independent reviewer (exam on a fresh
  agent, sources opened, coverage against the brief); its fixes went
  back to the session that built it; the lead re-ran the checks, read
  the fix and merged.
- `copywriter`: review done, fixes in progress on its branch.
- `industry-playbooks`: first review asked for more depth; rewritten by
  four sub-sessions and merged; a second review is running.
- Cross-pack check done (law, numbers, hand-offs). Its rulings are in
  `docs/standards/hand-offs.md` and `LEDGER.md` 3m. Each pack is being
  aligned to them by the session that built it. Until
  `account-manager` and `operations-manager` add the three new
  templates, `node tools/validate-pack.mjs --all` fails for those two.
- Not started: agent definitions and workflow (stage 2), the runtime
  and its link to MubinFlow (stage 3), evaluation runs and an
  end-to-end dry run (stage 4).

Pack status is tracked in the plan file's unit table.

## Run it

```
node tools/check-lines.mjs
node tools/validate-pack.mjs skills/<pack-id>
node tools/validate-pack.mjs --all
node --test tools/*.test.mjs
npm run check
```

Node 22 or later. Nothing to install.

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
- `tools/`: the checkers and their tests.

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

Close stage 1: merge each pack's alignment to
`docs/standards/hand-offs.md`, merge the checker branch
`claude/tools-template-frame`, act on the second review of
`industry-playbooks`, and get `node tools/validate-pack.mjs --all` to
pass. Then start stage 2 with unit A of
`docs/superpowers/plans/2026-12-06-plan-2-agents-and-workflow.md`.
