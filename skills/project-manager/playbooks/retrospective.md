# Hold the retrospective

## Trigger

A project, phase or 90-day plan closes, or a red item resolves, or at
the monthly review of the cycle-time log.

## Inputs

Final plan and baseline, the `task-log`, change log, risk register,
delivery metrics, rework list, monthly operations figures (the Operations
Manager's
read of the period), client feedback from the Account Manager.

## Steps

1. **Gather the facts first**: planned versus actual dates per
   deliverable, buffer used, on-time rate, rework rate, items that
   went red and why ([delivery metrics](../frameworks/delivery-metrics.md)).
   Done when a one-page fact sheet exists before anyone talks.
2. **Ask each agent** three questions in writing: what slowed you,
   what helped, what would you change. Done when every agent who owned
   tasks has answered.
3. **Group causes**: brief quality, client delay, capacity, tool,
   estimate error, scope change, external. Done when each late item is
   in one group.
4. **Find the three largest causes** by days lost. Done when each has
   a number.
5. **Choose at most three changes**, each with an owner, a date and a
   measure of success. More than three means none happen.
6. **Feed estimates back.** Update the norms: replace judgement ranges
   with the new 50th and 85th percentile where 10 or more items exist
   ([estimation norms](../frameworks/estimation-norms.md)); record
   differences in a "estimate versus actual" table.
7. **Share**: the Operations Manager and the Account Manager receive
   the summary; client-facing lessons go through the Account Manager.
8. **Archive**: close the plan version, store the log and metrics.

## Decision points

- Client caused the delay: record it as a fact for the Account Manager
  and adjust the kickoff agreement for the next phase; do not use the
  retrospective for blame.
- A process change needs another agent's pack or the platform: send a
  request to the Operations Manager.
- A single big miss versus many small: fix the big one first; many small
  ones signal the estimating method.
- Nothing went wrong: still record the estimate versus actual; small
  drifts in estimates are the next problem.

## Quality gate

Every change has an owner, a date and a measure; the norms table is
updated with the evidence behind each change.

## Output

Retrospective note (one page, in the project folder, linked from the
last `status-report`); updated estimation table.

## Failure modes

- A talking shop with no changes.
- Changes with no owner.
- Using averages across unlike items.
- Judgement ranges never replaced by data.
- Lessons learned and lost: the note is not linked from the next plan.

## Effort

About 90 minutes of preparation and writing; the written round replaces
a meeting.

## Choosing

Verified: 2026-12-14. A time-boxed review that ends with few changes
[S15505][S15507]; blameless in form, with defined triggers and
tracked actions [S15511]. Timings are house rules [judgment].

- Project or phase closed: full eight steps, 45 to 90 minutes.
- Red item resolved: a 20-minute review of that item only.
- Client caused the delay: record the fact for the Account Manager;
  do not make it a blame session.
- Many small slips: the estimating method is the cause; update the
  norms.
- Nothing went wrong: still record estimate versus actual.
- Same cause twice: raise it to the Operations Manager.

## Traps

- More than three changes; none happen.
- Talk before the facts: the loudest memory wins.
- An action with no owner, date or measure.
- Naming a person where the system gave them incomplete information.
- Filing the summary and not reading it at the next kickoff.
