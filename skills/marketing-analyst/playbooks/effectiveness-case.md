# Playbook: the effectiveness case

Verified: 2026-12-10. Effie's four-pillar scoring, weighted to
results, was read on its judging page [S214]. Word limits and
confidentiality terms stay `[unverified]`; the playbook does not
depend on them.

## Trigger
A campaign has run long enough to show a result and one of these is
due: the monthly client report (lead case), an award entry, or a pitch
credential. Not for a test in progress: use experiment analysis.

## Inputs
`measurement-plan` (the objectives and their dates), `performance-report`
and `client-report` for the period, the strategy and creative briefs,
the media plan with spend, the same period a year earlier, the calendar
in the `uae-market` pack, and the client's own figures. Template:
[effectiveness-case](../templates/effectiveness-case.md).

## Steps
1. **Test the case is worth writing.** An objective with a baseline, a
   target set before launch, and a result window of at least 4 weeks
   (8 for brand work). Done when each holds; if not, write what is
   missing and stop.
2. **Fix the objectives.** Copy them from the plan with their dates.
   Never rewrite a target to match the result. Done when each has
   measure, baseline, target, date.
3. **Build the baseline.** Pre-period of at least 8 weeks plus the
   same weeks last year, aligned to Ramadan and Eid, not to the
   calendar date (see `uae.md`). Done when the baseline carries its
   noise band from [baselines](../frameworks/baselines-seasonality.md).
4. **Rank the evidence.** Strongest first: a holdout or lift test,
   then a geo or on-off test, then before and after with a control
   series, then before and after alone [S61]. Done when each result
   names its rung.
5. **Rule out other factors.** List every rival cause; for each write
   the test or data that excludes it (price log, promotion calendar,
   competitor activity, stock, organic trend, platform change,
   Ramadan, a PR hit). Done when no result rests on a rival left open.
6. **Write the chain.** Challenge, insight, idea, execution, result, so
   each result answers an objective. Done when a reader can follow one
   objective from the first section to the fourth.
7. **State the business result in AED.** Contribution after the client's
   ad spend, using the client's margin; our price never appears; costs per order
   are the client's own figures, never a test file's. Done when the ad spend is
   inside the number.
8. **Add the honest miss.** At least one objective missed or one
   assumption wrong. Done when it is written plainly.
9. **Check the figures.** Recompute every figure from source; the
   `quality-reviewer` checks the case. Done when the
   [report review](../checklists/report-review.md) passes.
10. **Release.** The client approves names and numbers in writing. For
an award or a pitch, the client releases it (release level, LEDGER 4a); the
    analyst never submits. Done when the release date is in the header.

## Decision points
- Return at a maturity point: net sales for cancellations first, see
  [realised return](forecast-and-pacing.md).
- Result window: under 4 weeks, call it early read, not a result.
- Rung 4 only (before and after, no control): write "associated with",
  never "caused", and do not enter an award on it `[judgment]`.
- Several rivals open: narrow the claim to the part the evidence
  holds, or do not write the case.
- Sales rose but brand measures did not: say it was activation, see
  [brand measurement](../frameworks/brand-measurement.md).
- Client figures not shareable: use indexed figures (baseline = 100)
  and say so; awards schemes may need the real figures under
  confidentiality `[unverified]`.
- Regulated claims (health, finance, creator posts): the claim in the
  case follows `compliance`; see the compliance pack.

## Quality gate
- Every result traces to an objective set before launch.
- Baseline has period, source and seasonal comparison.
- At least three rival causes tested.
- Ad spend counted, our price absent; figures in AED.
- One miss stated; limits stated.
- Client release recorded.

## Output
`effectiveness-case`, from the template. In the monthly report it is
one page near the top; for awards or pitches a longer version.

## Failure modes
- Targets written after the result.
- "Grew X%" with no baseline.
- Counting platform conversions as the business result.
- Leaving out Ramadan or a promotion.
- A creative-led story where the numbers do not reach the objective.
- Naming a client or figures without release.

## Effort
A lead case for the monthly report: 2 to 3 hours. An award or pitch
case: 1 to 2 days, mostly step 5 and the client's release.

## Methods and rules, sourced 2026-12-14
1. **Rung check against thresholds.** Before claiming rung 1 (a lift
   test), check it met the platform's own floor: Google's user-based
   Conversion Lift needs at least 1,000 observed conversions a month and
   a budget of at least USD 5,000, and studies under 14 days with a long
   lag can lose up to 17 per cent of absolute lift [S14137]. A "test"
   that did not meet its floor is rung 3 or 4 and is written so.
2. **Counterfactual line.** Every result sits beside what would have
   happened without the work: the control series, the holdout, or the
   forecast from the long mean; the gap is the claimed effect with an
   interval ([causal readout](../library/g7/playbook-causal-readout.md)).
3. **Chain of one objective.** A reader must be able to follow a single
   objective from challenge to result without leaving the page; the
   summary uses the inverted pyramid: the strongest result first
   [S14111].
4. **Cost inside the number.** Contribution after the client's ad
   spend, never our price, with the margin the client stated; a range if the
   margin is estimated.
5. **Honest miss.** A missed objective or a wrong assumption is written
   in the same tone as the wins.

## Decision rules
1. No target is rewritten after launch.
2. Under 4 weeks (8 for brand), "early read", not "result".
3. Rung 4 only: "associated with", never "caused".
4. Every figure rebuilt from source before release.
5. The client releases names and numbers in writing; the analyst never
   submits an entry.

## Traps
- Crediting the campaign with a Ramadan or sale effect.
- A control that was also exposed.
- A baseline taken from an unusual month.
- Counting platform-attributed conversions as incremental.
- A case with no miss, which readers distrust.

## Choosing
- Lift or geo evidence: fits a case where a test ran and met its floor;
  before and after with a control fits a case with a clean comparison
  group; before and after alone is a last resort.
- Short case (one page): fits a package review; the full chain fits an
  award, a pitch or a renewal.
- Brand objectives: need a survey or search-share read over 8 weeks;
  sales objectives can read in 4.
Choose the claim by the rung the evidence reaches.

Sources: [S61], [S14111], [S14137].
