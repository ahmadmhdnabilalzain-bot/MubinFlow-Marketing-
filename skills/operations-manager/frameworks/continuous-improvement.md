# Continuous improvement

Verified: 2026-12-06

Use to run improvement as a cycle with evidence rather than as
reaction to the loudest complaint. Not for emergencies: use the
incident playbook first, improve afterwards.

## Plan, do, check, act

The cycle: plan the change and its goal; do it; check results against
the goal; act, which means standardise it if it worked or restart with
a different plan if not [S5].

1. **Plan.** Pick one problem from the monthly operations figures, with a
   number.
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

When two people coded the causes, test the coding too, with
chance-corrected agreement: kappa = (raw agreement - chance) / (1 -
chance), where chance is the sum over causes of the two coders' shares
multiplied. Below about 0.6 the codes are not reliable: define the
confusable causes, re-code a new sample, log the second kappa, and
only then rank causes. Steps and script:
[quality system](../playbooks/quality-system.md), Error log.

## Retrospective

Hold it monthly, straight after the monthly operations figures is issued, and
after every incident or lost client. Its purpose is to plan ways to
raise quality and effectiveness [S40]. Inspect people, interactions,
processes, tools and the definition of done [S40]. Keep it to 45
minutes [judgment].

1. Open with the review's actions: for each, read the metric before
   and after. Done when each action is marked kept, adapted or undone.
2. Ask what the data did not explain (a spike, a stuck item). Done
   when each open question has an owner to investigate.
3. Choose at most three improvements. Done when each is one line in
   the change log (date, change, metric, owner, approver, review
   date, undo) and appears as an action in the next monthly operations figures.
4. Close with the process question: which SOP or checklist changes?
   Done when the SOP version and its change-log line are updated.

A long list is a list that will not be done; anything beyond three
waits in the backlog.

## Change log

One line per process change, kept in the monthly operations figures appendix:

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
