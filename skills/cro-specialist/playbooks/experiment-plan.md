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
  start and end inside the same regime and say so
  (the peak-season programme below).
- When arms share scarce supply, a user split is biased: use a
  [switchback or cluster
  design](../frameworks/marketplace-and-interference-tests.md).
- One decision metric: contribution per start where payment mix or
  fees change between arms ([statistics](../frameworks/test-statistics.md)).
- Never change the variant, traffic split or goal while live.

## Worked case (summary)

See [Rimal example](../examples/experiment-plan-rimal-roastery.md):
2.4% baseline, 11,000 sessions a week on the five best-selling product
pages. A +15% MDE needs about 30,440 per variant, 5.5 weeks; the plan
chooses a +25% MDE because the change is large (11,452 per variant,
2.1 weeks, rounded up to three whole weeks).

## Peak-season programme

Use when a large change must be live before a sale or Ramadan. The
calendar, not the sample, is the constraint: build the programme
backwards from the date the change must serve everyone.

1. List the regimes in the last 8 weeks and the next 10: sale weeks,
   White Friday, salary week, Ramadan lead-in, Ramadan, Eid
   ([UAE calendar](../uae.md)). Weekly starts that swing from 61,000
   to 94,000 mean a window that spans two regimes mixes them.
2. Fix the test window inside one regime: whole weeks (14 days is the
   floor), starting after the last sale ends and after the change is
   delivered, ending before the next regime starts. Say in the plan
   which regime the result is valid for.
3. Day one is for checks, not reading: an A/A replay of the last 8
   weeks of logs with the same assignment function (the false-win
   rate should sit near 5%), a live check that both arms log the same
   events, a first sample-ratio read. The days stay in the window;
   the read is of the whole 14 days.
4. Read once, at day 14. Week 1 against week 2 for novelty. Before
   then only the sample-ratio check and the guardrail harm stop.
5. Ramp a winner: 10% for two days, 50% for two days, 100%, with the
   old version switchable by the web-developer in minutes. Check the
   guardrails between steps.
6. Freeze: no other change to the money path from the ramp until a
   week after the peak (after Eid for a Ramadan sale). A second change
   in the window breaks the attribution of any result there.
7. Holdback: keep 5% of traffic on the old version for the first 14
   days of the peak. It is randomised, so it is a valid comparison in
   the new regime, but small: 5% of 80,000 starts a week for two
   weeks (8,000 starts) sees about a 3.5% relative change on a 46%
   baseline. If a holdback is refused, a before-and-after check at
   two weeks is labelled directional only: peak demand moves the rate
   by itself.
8. If the test is inconclusive or negative, the old version stays,
   whatever the launch date; say that in the plan the CEO signs.
9. No lift in the forecast comes from a vendor's claim or another
   shop's case study: plan on the low end of the interval from the
   client's own test, and show the forecast as a range.
10. Release: the client's authorised user releases the programme (pages,
    traffic share, guardrails, end date); `experiment-stats` and the
    Arabic check pass first. Hand-offs: web-developer builds and
    switches, marketing-analyst the events and the ratio check,
    ppc-specialist the pages ads point to.

Worked case (checkout, sale ends Sun 10 January, build delivered
Mon 11): window Mon 11 to Sun 24 January at 50/50 of all starts (about
134,000 starts, 67,000 an arm); read on Mon 25; ramp 10% on Tue 26,
50% on Thu 28, 100% on Sat 30; freeze from Tue 26 to a week after
Eid; 5% holdback to Mon 15 February. The stocking-up weeks before
Ramadan (from about 8 February) are outside the window and are named
as the reason to keep the holdback.

## Failure modes

- A test with no stated stopping rule.
- Changing a headline and an image together, then crediting the
  headline.
- Stopping a test when the chart looks good.
- Treating a winner on clicks as a winner on revenue.

## What to check first when a test result looks too good

Sample-ratio mismatch, duplicate events in one arm, a bug in the
control, a campaign or price change in the window, bot traffic.
