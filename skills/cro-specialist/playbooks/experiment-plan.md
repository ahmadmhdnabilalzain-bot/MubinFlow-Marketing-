# Playbook: design and analyse an A/B test

Verified: 2026-12-14 (method file; no vendor page governs it; the Choosing
and traps sections added that day are the agency's own judgment.)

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

0. Scope test ([UAE specifics](../uae.md), scope test): buyer,
   platform and law all UAE? If not, write one line, give no numbers
   or copy for that country, pass it to the account manager and plan
   the UAE part only. Segments are UAE segments (language, device,
   source, city, nationality group of UAE residents).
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
8. QA the variants on phone and desktop, in every language of the
   page, with the events firing. If a variant changes a form, open the
   design-system form rules in [form design evidence](
   ../frameworks/form-design-evidence.md) (section "Design-system
   form rules") and the [forms playbook](forms-and-lead-flows.md)
   first. Done when a test conversion shows in each arm.
9. Launch; at day 3 run only the sample-ratio check and the
   guardrails, not the result ([statistics](../frameworks/test-statistics.md)).
10. At the end date: SRM check (GrowthBook warns only below p 0.001,
    its default [S39900]; this pack flags 0.001 to 0.01), then the
    result with its interval, guardrails, and segments as leads.
    Decision and learning go to
    [roll-out and learning](rollout-and-learning.md); write the
    decision as `adopt`, `repeat`, `drop` or `park`, never a
    paraphrase ([decision field](
    ../checklists/test-readout-review.md#decision-field)).
    GrowthBook defaults for the other health checks [S40803]:
    - SRM: chi-squared test, warns below p 0.001 (organisation
      setting). Trust nothing: fix the cause, restart the test.
    - Pre-exposure bias check: significance threshold 0.001, from a
      two-sample t-test on the absolute difference in pre-exposure
      means, sequential testing off. Bonferroni-corrected over all
      goal and guardrail metric-arm pairs (2 goals, 2 guardrails,
      2 variation arms: 8 tests); secondary metrics, slices and
      quantile metrics are left out. Check SRM and multiple
      exposures first; then outliers (cap the metric), timestamps
      of daily data, exposure lag (metric delay), and unit mismatch.
    - Multiple exposures: a unit seen with two variation ids; fix the
      hashing id or the assignment query. No threshold is stated in
      the docs read; do not quote one.
11. Quality gate: [test read-out review](../checklists/test-readout-review.md)
    (a form test: also the form files named in step 8)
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
   ([UAE calendar](../uae.md)). Weekly starts that swing from 37,000
   to 52,000 mean a window that spans two regimes mixes them.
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
5. Ramp a winner: 10% for two days, 50% for two days, 100%, with the old
   version switchable by the client's developer in minutes. Check the
   guardrails between steps.
6. Freeze: no other change to the money path from the ramp until a
   week after the peak (after Eid for a Ramadan sale). A second change
   in the window breaks the attribution of any result there.
7. Holdback: keep 5% of traffic on the old version for the first 14
   days of the peak. It is randomised, so it is a valid comparison in
   the new regime, but small: 5% of 55,000 starts a week for two
   weeks (5,500 starts) sees about a 3.3% relative change on a 58%
   baseline. If a holdback is refused, a before-and-after check at
   two weeks is labelled directional only: peak demand moves the rate
   by itself.
8. If the test is inconclusive or negative, the old version stays,
   whatever the launch date; say that in the plan the client signs.
9. No lift in the forecast comes from a vendor's claim or another
   shop's case study: plan on the low end of the interval from the
   client's own test, and show the forecast as a range.
10. Release: the client's authorised user releases the programme (pages,
    traffic share, guardrails, end date); `experiment-stats` and the
    Arabic gate pass first. Hand-offs: the client's developer builds and
    switches, marketing-analyst the events and the ratio check,
    ppc-specialist the pages ads point to.

### Worked: a peak-season retail plan (Rafa Pantry, fictional)

Rafa Pantry is an online grocer in the UAE. Last 8 weeks of checkout
starts, oldest first: 44k, 43k, 52k, 49k, 40k, 37k, 38k, 39k (weeks
3 and 4 held National Day and a sale). Start to paid order 58 per cent
(mobile 55, desktop 70; mobile is 80 per cent of starts: 0.8 x 55 +
0.2 x 70 = 58). Payment: card 40, Apple Pay 24, cash on delivery 30,
wallet 6 per cent; 6 per cent of COD orders are refused at the door.
Average basket AED 190; contribution AED 24 per delivered order; a
refused order costs AED 31 (packing, delivery, spoiled chilled
goods). The year-end offer ends Sun 3 January 2027; the developer
delivers a redesign (slot picker before payment, substitution
choices, wallet first, summary above the form) on Mon 4 January. The
client wants it for everyone for the Ramadan sale from Mon 8
February, with "four arms, one per change" and a vendor's "wallet
first lifts 30 per cent" in the forecast.

Method: each step below is a decision with a number or a date.

1. **Regimes.** From the series: ordinary weeks about 39,000 starts;
   weeks 3 and 4 are not ordinary. Next: the stocking-up weeks from
   about Mon 25 January, Ramadan from about Mon 8 February (estimate),
   Eid al-Fitr about 9 to 10 March (estimate). A window from 4 to 17
   January sits in the ordinary post-offer regime only.
2. **Arms.** Two: the redesign as delivered against the old checkout.
   The four changes ship as one build, so single-change arms are a
   later test after the peak. Four arms would need 4 x 12,550 =
   50,200 starts at +3 per cent before any correction, which the
   traffic allows, but the build does not exist.
3. **Sample.** n = (1.96 + 0.8416)^2 x [p1(1-p1) + p2(1-p2)] /
   (p1 - p2)^2 at p1 = 0.58, +3 per cent (p2 = 0.5974): about 12,550
   per arm. The 14-day floor gives 2 x 39,000 = 78,000 starts, 39,000
   an arm, which detects about +1.7 per cent. The floor sets the
   length, not the sample.
4. **Dated window.** Mon 4 to Sun 17 January at 50/50 of all starts.
   Day one: A/A replay of the last 8 weeks with the same assignment
   function (false wins near 5 per cent), both arms log the same
   events, first sample-ratio read. One read, Mon 18 January; week 1
   against week 2 for novelty.
5. **One decision metric.** Contribution per checkout start: paid rate
   x delivered share x AED 24, less refused orders x AED 31. Control:
   0.58 x (1 - 0.30 x 0.06) x 24 - 0.58 x 0.30 x 0.06 x 31 = 13.67 -
   0.32 = AED 13.35. Mobile, Arabic and Apple Pay are leads only.
6. **Guardrails with thresholds.** COD refusal rate: control 6.0 per
   cent of about 6,786 COD orders an arm (39,000 x 0.58 x 0.30); stop
   if the arm is more than 1.5 points above control (the test sees
   1.1 points). Payment failure: stop at +0.5 points on 3.1. Average
   basket: stop at -3 per cent (below AED 184.3). Mobile p75 LCP no
   worse than 2.5 s. Support contacts per 1,000 orders: stop at +20
   per cent. Arabic and RTL parity checked on the first-day replay.
7. **Stopping.** Sample-ratio check by chi-square daily, never read
   the result at p below 0.001; no early stop except a guardrail
   harm; nothing else before day 14.
8. **Ramp.** If positive: 10 per cent Tue 19 January, 50 per cent Thu
   21, 100 per cent Sat 23, the old checkout switchable by the client's
   developer in minutes; guardrails read between steps.
9. **Freeze.** No other change to checkout, price display or payment
   methods from Tue 19 January to Wed 17 March (a week after Eid).
10. **Ramadan stocking risk.** The window ends before the stocking-up
    weeks, when baskets, COD share and substitution demand differ;
    a rate read in January does not carry into them. Say so in the
    plan the client signs. Keep a 5 per cent holdback to Sun 21
    February (the first two stocking-up weeks and the first two
    Ramadan weeks): at about 55,000 starts a week it is about 5,500
    starts over two weeks against 104,500, which sees about 3.3 per
    cent relative on 58 per cent. If refused, a before-and-after read
    is labelled directional only.
11. **Forecast.** No vendor's 30 per cent, no shop's case study. Plan
    on the low end of the client's own interval, shown as a range.
12. **Release.** The client's authorised user releases pages, split,
    guardrails and dates; `experiment-stats` and the Arabic gate
    pass first. Hand-offs: the client's developer builds and switches,
    marketing-analyst events and ratio check, ppc-specialist the
    pages ads point to.

## Choosing

- Enough traffic for the planned sample in 8 weeks or fewer: a two-arm
  fixed or sequential test with one primary metric. Does not fit: a
  multi-arm test on a small site.
- Change to a form, price display or checkout: a test with guardrails
  (refund, average order value, contribution per session).
- Change that is a defect fix: ship, do not test.
- Two ideas sharing one page: run in sequence; never overlapping tests
  on the same visitors.
- Peak season: either run a full cycle or do not read across the shock;
  see the peak programme above.
- Too little traffic: the [low-traffic playbook](low-traffic-pages.md).

## More traps

- Stopping when the graph is green with no stopping rule.
- Changing the variant mid-test.
- Reading a segment finding as the result when the primary metric is flat.
- A test with no named owner for the decision.

## Failure modes

- A test with no stated stopping rule.
- Changing a headline and an image together, then crediting the
  headline.
- Stopping a test when the chart looks good.
- Treating a winner on clicks as a winner on revenue.

## What to check first when a test result looks too good

Sample-ratio mismatch, duplicate events in one arm, a bug in the
control, a campaign or price change in the window, bot traffic.
