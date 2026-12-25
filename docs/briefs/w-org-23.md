ROLE: WORKER

# w-org-23: from 31 agents to 23

Read `docs/briefs/attachments/lean-rules.md` first and follow it.
Branch: `claude/w-org-23`, from `claude/adoring-rubin-ijyjx6`. Push only
there, open no pull request. Commit messages carry `[skip ci]`.
No paid call of any kind is needed or allowed in this unit.

## Goal

The owner, 25 December 2026: "apply this new organization chart and
merge it". The agency has 23 agents. The eight below are gone from the
code, not hidden: their work, knowledge and documents belong to the
agent that takes them.

| Gone | Taken by | Its pack becomes the shared pack |
|---|---|---|
| `colourist` | `film-editor` | `colour-grading` |
| `sound-designer` | `film-editor` | `sound-design` |
| `compositor` | `film-editor` | `compositing` |
| `community-manager` | `social-media-manager` | `community` |
| `trend-analyst` | `social-media-manager` | `trends` |
| `costing-analyst` | `project-manager` | `costing` |
| `crm-email-specialist` | `cro-specialist` | `crm-email` |
| `business-kit-designer` | `logo-designer` | `business-kit` |

## Decisions made (do not reopen)

1. **Ids stay.** The five that take work keep their ids, so filed
   records still read. Titles change: `film-editor` Film Editor,
   `social-media-manager` Social Media Manager, `project-manager` Project
   Manager, `cro-specialist` Conversion Specialist, `logo-designer` Brand
   Identity Designer. Everyone reports to whom they report to now.
2. **Knowledge is kept whole.** `git mv` each pack and its `evals/`
   folder to the name in the table; nothing in a guide is cut to make it
   fit. Inside, the reader is now the agent that took the work. Each new
   shared pack is bound to its agent, and stays bound to every agent
   that reads it today. An agent file stays under 600 lines.
3. **A mention is judged by its meaning.** `skills/colourist/` is a path
   and becomes the new pack; "ask the colourist" is a person and becomes
   the film editor; "the editor hands the lock to the colourist" is now
   one agent's next pass, and the sentence is rewritten, not swapped into
   "the film editor hands to the film editor". Plain craft words
   ("compositor thread", a browser term) are not the agent: leave them.
4. **Documents stay, all 100.** `producer`, `consumers`, `reviewers`,
   `signOff` and `approval` in `org/artifacts.json` move to the taking
   agent, with no name twice and no maker among its own consumers. The
   film passes (`grade-pass`, `sound-pass`, `composite-pass`) stay as
   separate documents, so each pass is still checked by itself.
5. **No agent checks its own work.** No document's maker is its reviewer,
   its signer or its approver. One case breaks this today:
   `website-concept` is made and signed by `creative-director`. Its
   `signOff` becomes `managing-director`, in the data and in every road
   that signs it (approval matrix, lifecycle, tools, tests).
   `quality-reviewer` with `creative-director`, `gulf-reader` with
   `arabic-editor`, `client-onboarding` with `account-manager` and
   `performance-lead` with its specialists stay separate agents.
6. **Models.** `film-editor` runs on `claude-opus-5-6`, because it now
   writes the sound prompts and prompt writers are on Opus (4hg). The
   other four stay on `claude-sonnet-5-6`. Change nobody else's model.
7. **Filed records keep their old names.** `spend/`, `jobs/` records,
   `docs/history/`, `docs/verification/`, the owner's words in
   `LEDGER.md` and signed Arabic records are the past: untouched. Reading
   an old record that names a gone agent must still work, through ONE
   table of past agents in `packages/contract` (gone id to taking id),
   used only when stored records are read, never for new ones. A new task
   or document for a gone agent is refused.
8. **What is replaced is deleted** (5cx): agent folders, runtime rows,
   settings, tests of a hand-over that no longer exists, mentions.
9. Never skip, loosen or quarantine a test. A test that names a gone
   agent is rewritten to prove the same thing of the taking agent. Never
   raise a size limit or ceiling to pass.

## Two tests that are red on GitHub, mend them too

- `tools/pool-exam.test.mjs:31`: `web-04` and `web-06` quote "and even
  Flux 3.1 for images", which left `docs/ledger/rules-in-force.md` when
  rule 5cv replaced it (website pictures by Nano Banana 3 only). Set both
  exam cases to the rule in force; do not touch the test.
- `tools/web-fix-site.test.mjs:72` ("headers: the policy is the page's
  own"): once wrote `undefined` to a file. Find the cause; run it 20
  times in a row to prove the mend.

## New tests (they fail on today's code)

- `org/org.json` holds exactly these 23 ids, each reached from the
  managing director, `reportsTo` and `manages` in agreement.
- No document's maker reviews, signs or approves it.
- No gone id stands anywhere but in the past (point 7): one test that
  scans the tracked files, with its allowed folders listed and a reason
  each. It must not trip on plain craft words.
- An old record naming a gone agent reads; a new one is refused.

## Files

In: `org/`, `agents/`, `skills/`, `evals/`, `docs/standards/`, `tools/`,
`CLAUDE.md` (the number 31 only), and code under `packages/` and `apps/`
where it names a gone agent. Out: `LEDGER.md`, `HANDOVER.md`,
`org/ledger-*` except rows that name a gone agent, and the talk between
agents (questions, hand-over confirmations, escalations, meetings, points
of a review), which `w-closed-loop` builds at the same time. In these
files change only an agent's name, nothing else:
`packages/contract/src/marketing-consult.ts`, `marketing-envelope.ts`,
`marketing-points.ts`, `marketing-tools.ts`, and
`packages/marketing/src/marketing/services/toolhost-{consult,meeting*,
misc,review,moves}.ts`, `orchestrator-*.ts`, `tools/lib/step-loop.mjs`.

## Work order

Data first (`org/`), then `npm run gen`, then code, packs, exams, docs.
Commit and push after each part, at least every 30 minutes. Work the
packs in parallel with your own scripts, but read each changed sentence.
After an edit under `skills/`, `evals/` or `docs/standards/`, refresh its
line-audit row as lean rule 9 says.

## Done when

- `npm run check` passes. Run its parts side by side, not one by one,
  and without overloading the machine. Every failure is named with its
  cause; one that also fails on the base branch is proven so.
- A live, unpaid walk of one order for each of the five taking agents
  through the real host with the runner's stand-in, its output filed in
  `docs/verification/org-23.md`.
- The base branch is merged once at the end and the checks run again.

## Report

To the lead, by `send_message` to `session_013JoX2gufpA9B8Vif9hnGGA`:
the head, each check with its numbers, what was deleted, what you found
and did not touch, and anything not done, said plainly.
