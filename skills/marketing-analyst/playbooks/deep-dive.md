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
