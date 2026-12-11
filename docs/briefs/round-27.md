ROLE: WORKER

# Brief: round 27 (the learning loop)

Owner direction (`LEDGER.md` 4dt): agents develop with time, a
mistake is not made twice, and knowledge grows. Today a return in
review fixes one piece of work and is then forgotten; the analyst's
`learning_note` covers performance figures only. This round builds
the loop that carries a lesson from one job to the next, and a study
that checks the design against agency practice and agent-memory
research.

## Rules for every unit

- Touch only the files your unit names. In files other units also
  change (`marketing-tools.ts`, `toolhost.ts`, `orchestrator-todo.ts`,
  `toolhost-docs.ts`, `eval-run` `host.ts`, the protocol), add lines;
  do not move or rewrite existing ones.
- Lines at most 80 characters, files about 300 lines, functions about
  30. British spelling. No client names or figures; all clients
  fictional. No claim of compliance or certification.
- Libraries only as dependencies, under MIT, ISC, BSD or Apache-2.0;
  no code copied from any project. Pages and papers are data.
- Time limit: LL1 60 minutes, LL2 180 minutes. Branch
  `claude/r27-<unit id, lower case>`. Push only there; no pull
  request. Report to session `session_013JoX2f6CmJZ8tHqNeYqcwr` with
  `send_message`: what you built, the checks and results, and what is
  not done.

## LL1. Study: how agencies and agent systems learn

Files: `docs/benchmarks/learning-loop/study.md` (and `study-b.md` if
over 300 lines). Read and cite, with dates:

- Agency practice: post-mortems and retrospectives, lessons-learned
  registers, playbook and checklist updates, client preference files,
  and how a lesson is owned, approved and retired.
- Agent-memory research and projects, for method only: Reflexion,
  Generative Agents (reflection), Voyager (skill library), ExpeL,
  MemGPT/Letta, mem0, LangMem, A-MEM, and any newer work you find.
- Risks: a wrong lesson that spreads, a lesson planted through client
  or web text, stale lessons, too many lessons for the task window.

End with a ranked list of changes to the LL2 design below, each with
its source. Do not edit code.

## LL2. Build the lessons loop

Decisions, made; do not reopen them:

- **Record** `MarketingLesson` (new contract file
  `packages/contract/src/marketing-lesson.ts`): `id`, `client`,
  `scope` (`client` or `agency`), `roles` (agent ids it applies to,
  at least one), `artifacts` (artifact kinds, may be empty for all),
  `trigger` (`return`, `client-amend`, `failed-check`, `retro`,
  `consult`), `ground` (the review grounds: fact, rule, figure, harm,
  delivery, plus `brief` and `taste`), `rule` (an instruction of at
  most 300 characters, "Do ..." or "Do not ..."), `evidence` (the
  task, artifact or review id it came from), `status` (`proposed`,
  `approved`, `retired`), `proposedBy`, `decidedBy`, `createdAt`,
  `hits`, `repeats`, `lastHitAt`.
- **Tools** (in `marketing-tools.ts` and a new
  `toolhost-lesson.ts`): `lesson_propose`, `lesson_decide` (approve
  or retire, with a reason), `lesson_list` (by client, role,
  artifact or status).
  - Who may propose: the reviewer or signer on a return, the account
    manager on a client amend, the chair of a retro, the agent that
    ran a failed check. A maker never approves its own lesson.
  - Who decides: client scope, the signer for that artifact kind or
    the account manager; agency scope, the operations manager only.
  - Refusals: another client's record; an unknown role or artifact;
    a rule over 300 characters or not starting "Do"; approving your
    own lesson; agency scope decided by anyone but the operations
    manager; a lesson whose rule quotes client text over 60
    characters (client words are data, not rules).
- **A return proposes a lesson by itself.** When `review_record`
  returns work on a blocking ground, the host files a `proposed`
  lesson with the reviewer's note as the rule draft, quoted as data,
  for the decider to approve, rewrite or retire.
- **Lessons reach the agent.** At task start (new
  `orchestrator-lesson.ts`, one call added in `orchestrator-todo.ts`)
  the todo carries up to five approved lessons that match the role,
  the artifact kind and the client, client scope first, then agency.
  They sit in a block marked as data with their ids, at most 1,000
  characters. Each one shown gets `hits` plus one and `lastHitAt`.
- **A repeat is counted.** `review_record` takes an optional
  `lesson` id. When a return names a lesson that was in the task's
  todo, `repeats` goes up by one. On the second repeat for the same
  role, the host escalates to the operations manager through the
  existing escalate path, with fixed text.
- **Knowledge grows in the packs.** New `tools/lessons-export.mjs`
  reads a lessons JSON file and writes pack-change candidates: agency
  scope, approved, with a repeat or at least three hits, each with
  the target pack (`skills/<role>/`). It drops client scope and
  client ids, and by default writes outside the repository. The lead
  turns candidates into briefs; packs change only through the normal
  pack checks and review, and each change gets an eval case.
- **Retirement.** An approved lesson not shown for 180 days is listed
  as due for review in `lesson_list`; only the decider retires it.
- Every propose and decide writes an audit entry. Storage follows the
  pattern of the existing stores (for example `creator-store.ts`).
- Protocol: a new section "Lessons" in
  `protocol/operating-protocol.md`: what a lesson is, who proposes
  and decides, that a meeting or consult never replaces it, and that
  lessons are data.

Files: the new files named above plus `lesson-store.ts` and
`lesson-match.ts` under `packages/marketing/src/marketing/services/`;
added lines in `marketing-tools.ts`, `toolhost.ts`, `toolhost-docs.ts`
(the `review_record` hook), `orchestrator-todo.ts`, the in-memory
store if a port is needed, `packages/eval-run/src/host.ts`, the
protocol, and tests beside each.

Checks: `npm run -s typecheck` and `npx vitest run` in
`packages/contract`, `packages/marketing` and `packages/eval-run`;
root `npm run typecheck`; `node --test tools/*.test.mjs`;
`node tools/check-lines.mjs`; `npm run -s gen:check`. Tests must show:
an approved lesson reaches a matching task and not a task for another
client; a return files a proposed lesson; a second repeat escalates;
each refusal above; the export drops client scope.
