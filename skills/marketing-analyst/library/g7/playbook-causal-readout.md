# Playbook: causal readout without a test

Trigger: the client asks "what did this cause" for a campaign, price
change, opening or content push that ran without randomisation.

Inputs: start and end dates, the exact change, candidate control units
(emirates, stores, products, channels) not exposed, weekly outcome
history for at least 8 pre-weeks (30 points for synthetic control),
known events in the window.

## Steps
1. Write the question and the claim you may make: effect size with an
   interval, or "not shown".
2. Choose controls before looking at the post period; write the list.
3. Check exposure: spillover, shared budgets, competitor moves, sales
   events in either group.
4. Pre-trends: plot both series; compare pre slopes; stop if they
   diverge ([causal methods](causal-methods.md)).
5. Fit DiD with robust errors, or CausalImpact for one treated unit;
   record the model settings.
6. Placebo: rerun on a fake date and on a control unit; a "lift" there
   voids the result.
7. Sensitivity: change the control set and the window by 2 weeks;
   report the range.
8. Convert to AED and compare with spend; report profit, not only
   units ([promotion lift](promotion-lift.md)).
9. Write with the limits: what was assumed, what could break it.

## Quality gate
- Controls fixed before the post period was read.
- Pre-trend plot included.
- Placebo result stated.
- Interval and a sensitivity range shown.
- The words "caused" or "drove" are used only if the gate passed;
  otherwise "associated with".
- Rejected method named: why a geo test or survey was not used.

## Failure modes
- Controls chosen after seeing the result.
- Short history (under 8 pre-weeks) treated as proof.
- Control market also exposed to the campaign.
- One lucky window reported.

Sources: [S6201], [S6219], [S6221].

## Settings and a run, read 2026-12-14 [S14133]
The CausalImpact page states its two key assumptions: the control
series were not themselves affected by the intervention, and the
relationship between controls and the treated series set in the
pre-period stays stable afterwards; a violated control can bias the
effect either way [S14133]. Its defaults: data are standardised before
fitting, the local-level prior standard deviation is 0.01 (a choice for
stable, low-noise data), and a seasonal component is added by setting the
season length (7 for day of week). A fitted `bsts` model can be passed
in for full control [S14133].

Difference-in-differences, run in code on invented weekly orders, 8 weeks
before and 8 after, treated city against one control city: treated mean
100.9 before and 119.3 after (+18.4); control 81.3 before and 84.8 after
(+3.5); the effect is +14.9 orders a week over the control's
drift. Say
beside it that one control city is a weak control, and that the pre-trend
plot and placebo are still to run.

## Decision rules
1. Controls chosen and logged before the post period is read.
2. Under 8 pre-weeks: "not shown" is the claim.
3. One treated unit with several candidates: CausalImpact or synthetic
   control; many treated and control units: difference-in-differences
   with robust errors.
4. A placebo that shows a lift voids the result.
5. Report the range across control sets and windows, not the best run.
6. "Caused" needs the gate; else "associated with".

## Traps
- A control exposed through shared budget or a rival's reaction.
- Seasonality shared by treated and controls but modelled only in one.
- Using a post-period-built control set.
- A short pre-period with a promotion inside it.
- Quoting the posterior interval as if it covered the assumptions.

## Choosing
- Difference-in-differences: fits several treated and control units
  with parallel pre-trends.
- CausalImpact or synthetic control: fits one treated unit with several
  untouched controls and a long pre-period.
- Geo or lift test instead: fits any case where a test can still run;
  these methods fit only what already happened.
- "Not shown": fits thin history or no clean controls.
Choose by the number of treated units, the controls and the history.

Sources: [S6201], [S6219], [S6221], [S14133].
