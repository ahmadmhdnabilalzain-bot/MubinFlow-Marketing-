# Work breakdown and responsibility matrix

Verified: 2026-12-14. Buffers collect the padding hidden in tasks and
are watched as a whole [S15509]; WIP is limited to keep flow
predictable [S15506]. Sizes are house rules [judgment].

## When to use it

Use when a roadmap or strategy item must become tasks other agents can
start. Do not use for a one-off request under half a day of work: make
one task with a brief and move on.

## The breakdown

Break the roadmap in four levels and stop at the lowest that an agent
can finish alone.

1. **Outcome**: the roadmap objective, with its KPI (for example "600
   booked jobs a month"). Never scheduled; it is the reason.
2. **Deliverable**: a thing a client or channel can receive (a
   landing page, a campaign build, a content batch). Each maps to an
   artifact id in `org/artifacts.json` where one exists.
3. **Task**: work by one owner that ends in a checkable output. Aim
   for 0.5 to 5 working days [judgment]. Over five days, split; under
   half a day, merge into a neighbour unless it is a hand-off or an
   approval.
4. **Step**: inside a task, owned by the agent. You do not schedule it.

Test every task with four questions: who owns it, what input does it
need, what exactly is the output, how do we know it is done. Missing
any answer means the task is not ready.

## Hand-offs and approvals are tasks

Most agency slippage lives between owners [judgment]. Give each of
these its own task with its own duration and owner:

- a sign-off (owner is the signer, for example `creative-director`);
- a client approval (owner is the Account Manager; the client is the
  dependency);
- a regulator or platform review (owner is whoever files it);
- trafficking, publishing or deployment;
- tracking verification before spend starts.

A plan without these tasks shows durations that are about work, not
about elapsed time, and will be late.

## Responsibility matrix

Use four letters: **R** does the work, **A** is accountable and signs
off (one per task), **C** is consulted before, **I** is informed
after. Rules:

- Exactly one A per task, always an agent in `org/org.json` who is
  the artifact's `signOff`, or the producer where `signOff` is null.
- R and A may be the same agent only where the artifact has no
  sign-off.
- Cap C at two per task. More consultation is a schedule risk; use I.
- The Project Manager is R for the plan and the report, C for
  everything else, and never A for content.

## Worked mini-example

Roadmap item: "Cut the quote form to five fields" for Daleel Home Care.

- Deliverable: shortened quote form live and tracked (page brief
  by the PPC Specialist, `landing-page-build` by the Web Developer).
- Tasks: T1 spec (R ppc-specialist, A performance-lead); T2 Arabic and
  English microcopy (R copywriter, A creative-director); T3 build (R
  web-developer, A operations-manager); T4 tracking test (R
  marketing-analyst, A account-manager); T5 client approval (R
  account-manager); T6 publish (R web-developer).
- T3 depends on T1 and T2; T6 depends on T3, T4 and T5. T4 cannot start
  until T3 is on staging. That chain is the critical path, not the
  five tasks as a list.
- No task is a split test on a website: we run none. The PPC Specialist may
  compare two ads, each leading to its own page: an ad test, under paid ads.

## Failure modes

- Tasks named by activity ("work on landing page") instead of output.
  Detect: no noun in the output field. Fix: rewrite as a deliverable.
- Hidden approvals. Detect: a task owned by two agents or ending "and
  sign off". Split it.
- Over-fine breakdown. Detect: more than about 60 open tasks per
  client at once. Merge steps into tasks.

## Choosing

Pick the breakdown by what you will control [judgment].

- By deliverable fits work billed per piece (a film, a site). It does
  not fit a package: break that by month and service.
- By phase fits a stage-gate project. It does not fit flow work.
- Stop splitting when a task has one owner, one output and an
  estimate of one to three days.
- Near alternative: a task list from memory. Why not: it misses
  approvals, which are tasks with an owner and a service level.
- Trap: a task with no done-when. Write it before assigning.
