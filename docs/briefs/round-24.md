ROLE: WORKER

# Brief: round 24 (agency operations: effort, rounds, reviews, hot list)

Owner (`LEDGER.md` 4dr): the agents work the way a real agency works.
The study `docs/benchmarks/agency-ops/operating-model.md` and
`operating-model-b.md` ranks eight gaps with designs. Read both
first; this round builds gaps 1, 2, 5, 6 and 7 as designed there.
Gaps 3, 4 and 8 follow once the meetings (MT1) and consult (CN1)
units land; they are running now and edit `marketing-tools.ts`,
`toolhost.ts`, `orchestrator-todo.ts` and the protocol: in those
files make added lines only, and keep your logic in new files.

## Rules for every unit

- Touch only the files your unit names, plus new files and tests.
- No agent writes these records: the host does (the protocol's
  rule that agents record nothing about themselves stays).
- Lines at most 80 characters, files about 300 lines, functions about
  30 lines. British spelling.
- Checks: `node tools/check-lines.mjs`; each touched package's
  `npm run -s typecheck` and `npx vitest run`; root
  `npm run typecheck`; for pack files `pnpm install
  --frozen-lockfile`, `node tools/validate-pack.mjs --all` and
  `npm run -s gen:check`; `node --test tools/*.test.mjs`.
- Time limit 120 minutes. Branch `claude/r24-<unit id, lower case>`.
  Push only there; no pull request. Report to session
  `session_013JoX2f6CmJZ8tHqNeYqcwr` with `send_message`: what you
  built, the checks and results, and what is not done.

## EF1. The effort record (gap 1)

The host writes one row per finished task when `task_update` marks
it done (`packages/marketing/src/marketing/services/toolhost-misc.ts`
`marketingToolTask`; add a call, put the logic in a new
`effort.ts`): `client`, `task`, `agent`, `artifact`, `kind` (work,
review, sign-off, meeting, consult, escalation: from the task's
artifact and step), `jobRef` (the task's source document or work
request), runs used and the model cost the host already records for
the task's agent runs, start and end. A new record kind in the
contract (new file). A read view for the operations manager, project
manager and account manager through the existing document-reading
path, summed by client, agent and kind for a period. Update the
operations-manager and project-manager packs where they speak of
"time entries" or "hours" (`capacity-planning.md`,
`scope-and-change-orders.md`) to name this record and its fields.
Tests: one row per finished task, none for a task not done, a replay
does not duplicate, the sums equal the rows.

## RM1. Rounds used against rounds sold (gap 2)

Per client and deliverable kind: rounds sold come from the signed
proposal (`feedbackRounds` in
`packages/contract/src/marketing-art-proposal.ts`); rounds used are
the returns the host already counts on each document envelope
(`toolhost-revision.ts`). New `rounds-meter.ts`: on each return,
compare; at 80 per cent raise an alarm to the account manager
through the existing alarm path (the one `alarm_answer` answers),
naming the change-order route; at the limit, raise it again and have
the host refuse to start a further unpriced round (the return is
recorded, the next maker task waits on a signed `change-order`).
Tests: a scope of two rounds raises at the second return and holds
the third; a signed change-order releases it.

## QB1. Quarterly review and promise review (gaps 5 and 6)

Contract shapes only, plus packs. `marketing-art-account-plan.ts`: a
quarterly review section with one row per objective of the last
signed `roadmap-90d` (objective, measure, target, result, source,
what changes next quarter); the shape refuses a missing objective.
`marketing-art-ops-review.ts` (and `-rows.ts`): three promise lines
(what was sold, what the client now measures, what changed without
a signed order), each "changed without an order" row with an owner
and a change-order reference or a reason; the shape refuses them
empty. Update the account-manager and operations-manager playbooks
that fill these documents, and their fixtures and tests.

## HL1. The daily hot list (gap 7)

A host view, not an artifact, for the project manager: open tasks
across the clients they serve, ordered by due date, then the
client's risk (the status colour the host already holds), then age;
blocked tasks first with their reason. New `hot-list.ts` in the
marketing services, exposed through the existing read path; a line
in `skills/project-manager/` (the daily or weekly playbook that
fits) telling the project manager to start each period from it.
Tests: ordering with three clients and mixed due dates, blocked
first, a cancelled task absent.
