# Playbook: roll out a winner and record the learning

Trigger: a test has ended, a fix is ready, or a change must ship.
Output: a decision note, a roll-out record and a learning-log entry.
Effort: 1 hour per test.

## Inputs

The signed `experiment-plan`, the test read-out, `qa-report` for
the shipped page, `optimisation-plan` for what is next.

## Steps

1. Check the read-out ([checklist](../checklists/test-readout-review.md)):
   SRM passed, stopping rule followed, primary metric result with
   interval, guardrails fine. Done when the performance-lead signs it
   off.
2. Decide: `adopt`, `repeat`, `drop` or `park`, the learning-log
   schema's values, written exactly (numbered checks in the [read-out
   checklist](../checklists/test-readout-review.md#decision-field)).
   Ship is `adopt`, do not ship is `drop`, re-test is `repeat`. Rules:
   - Win on primary, no guardrail breach: ship to 100%.
   - Loss: keep the control; record why the hypothesis failed.
   - Flat: keep the simpler version or the cheaper to maintain; `repeat`
     only if the sample could not see the planned effect.
   - Any guardrail breach: do not ship; investigate.
3. Hand the client's developer the winner written out cleanly (not the
   test code). Done when the production page matches the winning variant
   in every language of the site and on mobile.
4. The client's team reads two weeks of figures after launch: the metric
   should hold near the tested level; a test effect that vanishes is
   often novelty or regression to the mean [judgment]. A large measured
   lift will usually shrink in rollout; plan on a smaller one
   [judgment].
5. Update dependents: ads that pointed to the old page, the
   `landing-page-spec`, copy and design assets; tell the client if its
   own emails link to the old page (we write none).
6. Write the learning log entry: hypothesis, change, result,
   sample, dates, what we believe now, what to test next, evidence
   grade. Keep it in the client folder; no client names in
   public files.
7. Feed forward: update the backlog scores; tell the ppc-specialist
   about any change affecting landing page experience; tell the
   performance-lead what changed in the numbers.

## Learning log entry format

- Id and date; page and segment.
- Hypothesis in one line.
- Result: lift with interval, sample, duration, SRM status.
- Decision (`adopt`, `repeat`, `drop` or `park`) and owner.
- Belief update: "visitors on mobile respond to X" with the grade.
- Next test.

## Decision points

- Do not generalise one test across pages or languages; log it as a
  lead for the next page.
- Old learnings expire: tag each with a re-check date six months out,
  because pages, traffic mix and seasons change [judgment].
- Failed tests are as valuable as winners when the learning is
  recorded.

## Failure modes

- Shipping a variant built for the test with leftover test scripts.
- Forgetting to update the Arabic page.
- Counting a test win in the client report as a permanent gain
  without the post-launch check.

## What to check first when a shipped winner underperforms

Implementation differences from the variant; traffic mix change;
tracking; seasonality; novelty.
