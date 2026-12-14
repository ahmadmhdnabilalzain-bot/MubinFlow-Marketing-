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
