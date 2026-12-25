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
  and apply by reading `skills/marketing-analyst/scripts/pull-checks.mjs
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

## Platform lift thresholds, read 2026-12-14 [S14137][S14138]
Google's Conversion Lift help says a user-based study needs at least
1,000 observed conversions a month and a campaign budget of at least USD
5,000 (about AED 18,400 at the 3.6725 peg; the rate was not re-read
today), a compatible conversion action, and a run of at least 7 days,
with more than 14 recommended; a study with a long lag run under 14 days
can lose up to 17 per cent of absolute lift. The tool shows a certainty of lift
from
50 to 95 per cent and gives budget guidance toward 90 per cent
[S14137]. The geography version has a feasibility status (aim for
"high"), a minimum detectable iROAS, and typically needs a higher budget
than the user-based one [S14138]. So for most UAE small-business
accounts the platform lift tool is not available, and the ladder drops to
holdouts, on-off tests or an honest "not shown".

## Decision rules
1. **Check eligibility before promising a test**: conversions a month,
   budget, lag, and a clean control; write the result of the check.
2. **Pick the lowest rung that answers the decision**: platform lift,
   geo or on-off, then observational.
3. **Fix the metric, window and stop rule before the start.**
4. **Run at least a full cycle**, and two for a lagged outcome.
5. **A long-lag business runs longer than 14 days**, or the result is
   read as a floor.
6. **Report a draw as a draw.**

## Traps
- Promising a lift study to a client whose volume cannot support it.
- Reading platform certainty as the probability the business gains.
- A geo test across Ramadan or an Eid sale.
- Stopping at the first positive reading.
- Comparing the study's lift to platform-attributed conversions.

## Choosing
- Platform user-based lift: fits an account over the stated conversion
  and budget floors on one platform.
- Geo lift: fits a larger budget with separable regions and offline
  outcomes included.
- Holdout or on-off: fits a mid-size account with a stable baseline; a
  weak-evidence label travels with it.
- Observational read: fits no test being possible; always labelled.
- Mix model: fits several channels and a long history
  ([mix model spec](../frameworks/mix-model-spec.md)).
Choose the lowest rung that the volume, budget and lag allow.

Sources: [S14137], [S14138].
