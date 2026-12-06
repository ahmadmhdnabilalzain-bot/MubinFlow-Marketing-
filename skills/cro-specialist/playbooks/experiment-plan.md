# Playbook: design and analyse an A/B test

Trigger: a Test-lane hypothesis. Output: `experiment-plan`
([template](../templates/experiment-plan.md)), later the read-out.
Effort: 2 to 3 hours to plan, 1 hour to analyse. Rules and numbers are
in [test statistics](../frameworks/test-statistics.md).

## Inputs

`optimisation-plan` (what the performance-lead has prioritised), the
hypothesis from the backlog, `landing-page-build` and `qa-report` for
the page under test, `performance-report` for the baseline, and
`measurement-plan` for the event names.

## Steps

1. State the hypothesis and primary metric; one metric only. Done
   when the metric has an exact event definition.
2. Pull the baseline: last 8 weeks, same traffic, same device mix.
   Done when the baseline and the weekly eligible traffic are recorded
   with their dates.
3. Choose the minimum detectable effect: the smallest change that
   would justify the work, and no smaller than what the traffic can
   detect. Done when the MDE is written with its reason.
4. Compute sample size per arm and weeks needed; round up to whole
   weeks and at least two. Done when feasibility is decided:
   up to 4 weeks run; 5 to 8 only for a large redesign; over 8,
   move to [low-traffic](low-traffic-pages.md).
5. Pick guardrails: lead quality or revenue, speed, refunds, error
   rate. Done when each has a harm threshold.
6. Choose the tool and method (see [tools](../tools.md)); plan for
   flicker, caching and consent. Done when the variant renders without
   flash on a throttled mobile connection.
7. Write the stopping rule: fixed end date or sample, no early
   stopping except guardrail breach; or the tool's sequential method
   with its documented limits [S19].
8. QA the variants on phone and desktop, English and Arabic, with the
   events firing. Done when a test conversion shows in each arm.
9. Launch; at day 3 run only the sample-ratio check and the
   guardrails, not the result ([statistics](../frameworks/test-statistics.md)).
10. At the end date: SRM check, then the result with its interval,
    guardrails, and segments as leads. Decision and learning go to
    [roll-out and learning](rollout-and-learning.md).
11. Quality gate: [test read-out review](../checklists/test-readout-review.md)
    and the pre-handoff checklist. Send to performance-lead.

## Decision points

- Where the page serves both languages, test them as separate
  experiments or segment results in advance. Combined results hide
  opposite effects.
- Multiple variants cost sample size per arm; cap at one variant
  and the control on sites under 50,000 visits a month [judgment].
- Redirect tests lose some visitors and can create SRM; prefer
  in-page changes.
- Do not run tests during major seasonal shifts (Ramadan start, Eid,
  white Friday) unless the test is about the season; if you must,
  start and end inside the same regime and say so.
- Never change the variant, traffic split or goal while live.

## Worked case (summary)

See [Rimal example](../examples/experiment-plan-rimal-roastery.md):
2.4% baseline, 11,000 sessions a week on the five best-selling product
pages. A +15% MDE needs about 30,440 per variant, 5.5 weeks; the plan
chooses a +25% MDE because the change is large (11,452 per variant,
2.1 weeks, rounded up to three whole weeks).

## Failure modes

- A test with no stated stopping rule.
- Changing a headline and an image together, then crediting the
  headline.
- Stopping a test when the chart looks good.
- Treating a winner on clicks as a winner on revenue.

## What to check first when a test result looks too good

Sample-ratio mismatch, duplicate events in one arm, a bug in the
control, a campaign or price change in the window, bot traffic.
