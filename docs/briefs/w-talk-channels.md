ROLE: WORKER

# w-talk-channels: the app's other talks end on a confirmation

Read `docs/briefs/attachments/lean-rules.md` first and follow it, then
`docs/briefs/w-closed-loop.md` (goal, rule and decisions 1 to 15: they
bind you too). Your message names your share (A, B, C or D) and branch.
Start from `claude/w-closed-loop` at 1714da2067. Push only your branch,
no pull request, `[skip ci]`. No paid call. No new sub-session.

## Goal

The owner, 25 December 2026: "there shouldnt be a single case where they
dont finish their conversation without a final confirmation on any matter
they talk to each other with". The core is built, with `consult` and
`escalation` on it. Bring your channels under the same rule, gate and
hold. Channels and their code places: `org/agent-talks.json`.

- **A**: `hand-over` (decision 3). Branch `claude/w-talks-a`.
- **B**: `review-point`, `override`, `return` (4, 5). `claude/w-talks-b`.
- **C**: `meeting-decisions`, `meeting-action`, `council` (7).
  `claude/w-talks-c`.
- **D**: `floor-guide`, `team-queue`. `claude/w-talks-d`.

## Decisions made

1. Use the core as it stands: `packages/engine/src/marketing/talks.ts`,
   `packages/contract/src/marketing-consult.ts`,
   `packages/marketing/src/marketing/services/talks.ts`, `talk_close`.
   The core's worker is changing these three now. Do not rewrite them:
   where you need a new move or field, add it small, and name it in your
   report. Put your own code in the channel's own files, or in one new
   file `services/talks-<share>.ts`.
2. The opener confirms with a real act of its own seat. No code writes a
   confirmation for an agent. An act the seat performs anyway (its next
   verdict on that very point) counts, and costs no extra model run.
3. The tests run the real service functions, never a copy of the rule.
   Per channel, failing first: unconfirmed blocks the task and the
   delivery; the confirmation frees both; the third round goes up and
   ends; nobody confirms for another; a lost run is taken up again; an
   old record with no confirmation is held too. One test file per share:
   `packages/marketing/tests/marketing/services/talk-share-<x>.test.ts`.
4. Set `built` to true only on your own rows, once those tests pass.
5. Ids that stay only (`w-org-23` removes eight agents): `copywriter`,
   `web-developer`, `creative-director`, `film-editor` and the like.
6. What you replace, you delete in the same commit. No test is skipped or
   loosened; no size limit is raised.

## Checks

Run while you work: the tests of the packages you touch, their type
check, `node tools/check-lines.mjs`. Run them side by side, each command
under ten minutes. Compare any red with the base and say which is yours.
Then one live walk of each channel through the real host with the
runner's stand-in, unpaid; file its output in
`docs/verification/closed-loop-<share>.md`.
Commit and push at least every 20 minutes.

## If something stops you

If a command is refused by a permission check, do not try it by another
road: report it to the lead and go on with what does not need it.

## Report

To the lead, by `send_message` to `session_013JoX2gufpA9B8Vif9hnGGA`: the
head, each channel with its tests, what you added to the core, what was
deleted, and what is not done.
