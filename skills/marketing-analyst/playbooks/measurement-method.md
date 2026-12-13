# Playbook: choose the method, run it, write what it means

## Trigger
A budget decision needs evidence beyond platform numbers: "is this
channel worth it", "where should the next AED go", "did the new page
win", "which channels start and which finish sales".

## Inputs
Clean daily table (spend by channel, conversions, revenue in AED),
journeys from the CRM or analytics export, the `measurement-plan`,
past test records, the decision and its owner.

## Steps
1. **Write the decision and who owns it.** Done when a person could
   say yes or no to it.
2. **Pick the question** from the shared measurement pack's
   choosing-a-method file: page or offer (experiment), channel cause
   (lift test), budget split (mix model), path credit (attribution).
   Done when one tool is named, with the reason the others do not
   fit.
3. **Check the inputs against the tool's limits.** Mix model: 26 weeks
   or more of daily data and spend that moves. Lift test: enough
   markets and a pre-period that fits. Attribution: a few hundred
   converting journeys. Experiment: the sample size fixed first. Done
   when each limit is passed or the plan changes. A failed limit is a
   finding, not a reason to run the tool anyway.
   For a mix model write the spec first with
   [mix model spec](../frameworks/mix-model-spec.md): parameters
   against rows, collinearity, reverse causality, priors from tests.
4. **Fix the rules before running:** metric, minimum effect, stop date,
   and the sentence you will write for each outcome. Done when the
   rules are in the plan and unchanged by the result.
5. **Run the tool** (`packages/mix-model`, `packages/lift`,
   `packages/attribution`, `packages/experiment-stats`). If a tool is
   not in the runtime, say so and use the manual method in the
   measurement pack. Done when the output and its settings are saved
   with the report.
6. **Read it with the reading-method-results file.** Done when the
   first check for that tool has passed and the interval is quoted.
6a. **A wrong sign has three causes.** A coefficient with the wrong
   sign, or an implausible size, is not one problem. Test in order:
   (1) **Collinearity:** the channel's correlation with the event
   index and with the other channels; above about 0.8 widen its prior
   or test it. (2) **Reverse causation:** spend that follows demand;
   add query volume or the demand proxy as a control; trust a lift
   test over the coefficient. (3) **Omitted drivers:** price,
   promotions, Ramadan and Eid, stock; list the ones missing and add
   them. Done when each of the three is named with its test and the
   answer says which are ruled out. Worked:
   [wrong sign, Zaytoun](../examples/wrong-sign-zaytoun.md).
7. **Write the claim at the strength the design allows:** cause only
   from a lift test or a clean experiment; association from a model;
   contribution from attribution. Done when each sentence names its
   design.
8. **Turn it into a decision:** what, how much, by when, owner, and
   the next test that would change the answer. Done when the Performance
   Lead can act.

## Decision points
- **Tools disagree.** For cause, the lift test outranks the model, and
  the model outranks attribution [judgment]. Report all three and say
  which you trust.
- **Interval spans zero.** "Not shown at this size", with the size the
  design could see. Never "no effect".
- **Client wants one number.** Give the range and the decision it
  supports; one number hides the doubt.
- **A series steps after a setting change** (attribution window,
  conversion definition, consent mode). Do not infer the cause from
  the shape: pull the same dates twice, from the source, on two days,
  and run `node skills/marketing-analyst/scripts/pull-checks.mjs
  compare` with the tolerance quoted from the shared table (the
  platform export row of "Tolerances" in the measurement pack's
  data-quality checklist). If older dates moved, the history restates
  and the step is partly the setting; if older dates are unchanged
  and only recent dates rise as days pass, it is late attribution.
  Say which, with the figure, and flag any month spanning the change
  as a break. Worked: [Bayan Clinic](../examples/setting-change-bayan.md).
- **Mix model flags data too short.** Stop; propose the first lift
  test and a date to revisit.

## Quality gate
[Pre-handoff](../checklists/pre-handoff.md) passes. The report states
the question, the design, the sample, the interval and what the result
cannot say. No sentence turns attribution into cause.

## Output
A section in the `performance-report` or the `client-report`, or a
standalone note feeding the Performance Lead's `optimisation-plan`.

## Failure modes
- Running the mix model on thin history and reporting its curves.
- Moving a whole budget on one model's point estimate.
- Reading an early peek at a test as a result.
- Quoting a lift for all emirates when two were tested.

## Effort
One to three days; a lift test adds its run time (four weeks or more).
