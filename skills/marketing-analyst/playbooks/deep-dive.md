# Playbook: run a deep dive

## Trigger
A question the weekly cycle cannot answer: why did cost per booking
rise, which audience is worth more, which creative wears out, where do
leads drop, which area converts.

## Inputs
The clean table at finer grain,
[cohort, LTV and funnel](../frameworks/cohort-ltv-funnel.md),
[analysis traps](../frameworks/analysis-traps.md), the question in
writing from the requester.

## Steps
1. **Restate the question as a decision.** "Should we move AED 5,000
   from A to B" beats "how is B doing". Done when the requester
   agrees the decision. Size the prize and rank the options with
   [opportunity sizing](../frameworks/opportunity-sizing.md) first.
2. **Write the hypotheses before pulling data**: two or three, each
   with what you would see if true. Done when each is falsifiable.
3. **Scope the data.** Window of at least two full cycles of the
   business rhythm (two weeks for weekly cycles; a full cycle for
   contracts). Done when sample sizes per cut exceed the minimum
   below.
4. **Run the cut.** Pick the method: funnel (where drop-off is),
   cohort (how groups behave over time), segment (who differs),
   creative (which asset wears out), place (which emirate or area),
   daypart. Done when each cut has counts and rates.
5. **Control for mix.** Re-cut by the biggest confounder (device,
   channel, language, new vs returning). Done when the pattern holds
   or the reversal is explained.
6. **Check significance and size.** Use
   [signal vs noise](../frameworks/signal-vs-noise.md). Done when each
   claimed difference states its interval or is called unproven.
7. **Translate to AED.** Value of acting on the finding, with a
   range. Done when the recommendation carries an impact estimate.
8. **Write one page**: question, answer, evidence, caveats, action,
   what to test next.

## Decision points
- **Minimum counts.** Do not compare segments with fewer than about 100
  clicks or 30 outcomes each `[judgment]`; pool or extend the window.
- **Many cuts.** Each extra cut multiplies false positives. Pre-state
  the cuts; treat a surprise from the twentieth cut as a hypothesis.
- **Creative fatigue.** Look at rate against frequency or impressions
  per user for one creative; act when the rate falls on rising
  frequency while peers hold.
- **Place.** For emirates or neighbourhoods use outcomes per capita
  of reach, not raw counts, and note delivery by platform geo.

## Quality gate
Hypotheses stated first; every cut has counts; one confounder check;
action and AED range present.

## Output
A one-page deep dive attached to the next `performance-report`
(sections 4 and 5), or a standalone note to the Performance Lead.

## Failure modes
- Data dredging: ending on the cut that "worked". Detect: many cuts,
  no prior hypothesis.
- Segment too small to carry a decision.
- Explaining noise with a story.

## Effort
Two to six hours.

## Minimum counts, worked and run 2026-12-14
NIST's handbook says there is no right sample size without assumptions
about the risk of a false alarm (alpha), the risk of a miss (beta) and
the spread [S14113]. So the "about 30 outcomes" line above is a floor,
not a test. Below, a Wilson 95 per cent interval for a rate, computed
here with a short script (`node`, run today):

| Outcomes | Base | Rate | 95% interval |
| --- | --- | --- | --- |
| 30 | 1,000 | 3.0% | 2.1% to 4.3% |
| 30 | 3,000 | 1.0% | 0.7% to 1.4% |
| 100 | 5,000 | 2.0% | 1.6% to 2.4% |
| 10 | 300 | 3.3% | 1.8% to 6.0% |
| 8 | 200 | 4.0% | 2.0% to 7.7% |

And the base needed per group to see a rise at 80% power and 5% alpha
(normal approximation, same script): 3.0% to 3.6% needs about 13,900
per group; 3.0% to 4.5% about 2,500; 10% to 12% about 3,800.
Read: a difference of 0.6 points on a 3% rate cannot be seen in a
UAE small-business account in one month; do not claim it.

## Decision rules
1. **Interval before story.** Print the interval beside every rate that
   drives a recommendation; if two intervals overlap widely, call the
   difference unproven.
2. **Size the prize first** ([opportunity sizing](
   ../frameworks/opportunity-sizing.md)); if the largest plausible
   gain is below the cost of the dive, stop.
3. **Hypotheses written before the pull**, with what would disprove
   them; a cut not named in advance is a hypothesis for next time.
4. **Window.** At least two cycles; when the window must cross a
   holiday, run a second window outside it and compare.
5. **Pool, do not split, below the floor.** Merge small segments into
   one "other" and say so.
6. **One recommendation**, with an AED range and the check that would
   change it.

## Traps
- Ranking creatives by rate with 5 outcomes each.
- A funnel step drop read as a fault when the base is a mix of traffic
  types; split by source first.
- Per-capita place comparisons using platform geography that is
  delivery, not residence.
- Reading a falling rate on rising frequency as fatigue when the
  audience also widened.
- Writing "significant" for an interval that excludes zero but is wider
  than the effect that matters.

## Choosing
- Funnel cut: fits "where do leads drop"; does not fit a question about
  who converts better.
- Cohort cut: fits retention and repeat value over time; needs at
  least a full cycle of history ([cohort, LTV and funnel](
  ../frameworks/cohort-ltv-funnel.md)).
- Segment cut: fits "which audience is worth more"; mind the minimum
  counts.
- Creative cut: fits wear-out; read rate against frequency for one
  creative while peers hold.
- Place and daypart: fit a delivery or staffing decision; do not fit
  small samples, where pooled weeks are the near alternative.
Choose the cut from the decision it must change, then check counts
before running it.

Sources: [S14113].
