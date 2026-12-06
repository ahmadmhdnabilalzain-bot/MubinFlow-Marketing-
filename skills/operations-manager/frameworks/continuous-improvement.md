# Continuous improvement

Verified: 2026-12-06

Use to run improvement as a cycle with evidence rather than as
reaction to the loudest complaint. Not for emergencies: use the
incident playbook first, improve afterwards.

## Plan, do, check, act

The cycle: plan the change and its goal; do it; check results against
the goal; act, which means standardise it if it worked or restart with
a different plan if not [S5].

1. **Plan.** Pick one problem from the ops-review, with a number.
   Write the hypothesis ("if review is batched twice daily, queue age
   at review falls from 3 days to 1"), the metric, baseline, owner and
   check date. Done when all five are written.
2. **Do.** Run it small: one client, one stage, two weeks
   [judgment]. Done when the trial started on the stated date.
3. **Check.** Recompute the same metric the same way. Done when the
   result is compared with baseline and with natural variation (the
   spread of the last six weeks).
4. **Act.** Adopt: update the SOP, train, log it. Adapt: change the
   plan and rerun. Abandon: undo, log why. Done when the SOP or the
   log carries the outcome.

## Root cause before fix

For a repeated error, ask why up to five times, but stop where the
answer is something you can change [S39]. The method has limits: it
can stop at symptoms and depends on the investigator's knowledge
[S39].
So test the last cause with data (does the error rate drop when it
is absent?) before changing a process around it.

## Retrospective

Hold a short review monthly, and after every incident or lost
client. Its purpose is to plan ways to raise quality and
effectiveness [S40]. Inspect people, interactions, processes, tools
and the definition of done [S40]. Keep it to 45 minutes [judgment].
Output: at most three improvements, each with an owner, metric and
date. A long list is a list that will not be done.

## Change log

One line per process change, kept in the ops-review appendix:

`date | change | reason and metric | owner | approved by | review date |
result | undo`

Rules: no change goes live without a line; the review date is
chased; a result is "kept", "adapted" or "undone". If a metric moves
and no log line exists in the period, find out what changed before
claiming a cause.

## When the standard move is wrong

- If the metric is noisy (fewer than 10 items in the period), do not
  declare success or failure: extend the trial.
- If the problem is a person's skill or an unclear priority, do not
  write a process; coach or clarify.
- Two simultaneous changes on one stage make the result unreadable;
  queue the second.
