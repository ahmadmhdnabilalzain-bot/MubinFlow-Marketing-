# Reading the result of each method, and what not to claim

Use after a tool has run. For each: what the output means, the first
check, and the sentence you may write. Numbers are in AED and carry
their interval. A range you cannot write is a result you cannot
report.

## Mix model (MX1)

The output has channel contributions, return on spend with intervals,
saturation and adstock curves, and a suggested re-allocation with its
uncertainty.

- First check the data-length flag. Under about 26 weeks the output
  must say the data is too short to trust. Stop; do not read the rest
  as advice.
- Second, check that spend moved. A channel with flat spend cannot be
  separated from the baseline; its interval will be wide. Wide means
  "unknown", not "average".
- Read the interval, not the point. If the return intervals of two
  channels overlap, you cannot say one beats the other.
- The re-allocation suggestion is a direction with a spread. Move at
  most a fifth of a channel's budget on it, and test the move
  [judgment].
- Say: "The model suggests search is nearer saturation than social;
  the evidence is moderate; we will test with a 20 percent shift."
- Do not say: "social returns 3.2 on every dirham" or "the model
  proves". A model fitted to history shows association under its own
  assumptions.

## Lift test (LT1)

The output is the lift with an interval from a synthetic control, the
pre-period fit, and the power figure (smallest lift the design could
see for the budget and duration).

- Check the pre-period fit first. If the control did not track the
  treated markets before the start, the readout is not trustworthy,
  whatever its interval says.
- Check the minimum detectable lift against what the business needs.
  If the design could only see a 30 percent lift and the result is
  inside it, the honest line is "not shown", never "no effect".
- Interval spans zero: report "no reliable lift at this size". Offer a
  longer run or more markets.
- Say: "Retargeting added 9 percent more orders in the test emirates
  (interval 2 to 16 percent); incremental cost per order AED 85."
- Do not say: the result holds for every emirate, every season or
  every budget. It covers these markets, this period and this spend.
- Spill-over is real across emirates (people cross borders daily); the
  readout is a lower bound on the true effect when control saw ads
  [judgment].

## Attribution (AT1)

The output has credit by channel under Markov removal effect and
Shapley value, beside first, last, linear and time decay.

- The output must carry the line that attribution shows contribution,
  not cause. Keep it in the report.
- Read the spread across models. A channel whose credit changes a lot
  between first and last click is a channel whose role depends on the
  rule; that is the finding.
- Check journey volume. Under a few hundred converting journeys the
  Markov and Shapley numbers are unstable; show them with that note.
- Say: "Social opens journeys and search closes them; removing social
  would cut about a fifth of the conversion paths we can see."
- Do not say: "social caused 20 percent of sales." Untracked people,
  walk-ins and WhatsApp leads are not in the paths. For cause, point to
  a lift test (LT1).

## Experiment (AB1)

The output has the frequentist and Bayesian readouts, the sample ratio
check, the sequential boundary, the variance-reduced estimate (CUPED)
if a pre-period metric was supplied, and the planned sample.

- Sample ratio check first. A mismatch means the split is broken; no
  readout counts ([test statistics](test-statistics.md)).
- Read the sequential boundary if anyone looked early. Looking is
  fine with a sequential rule; calling a win from a fixed-sample p
  value at an early look is not.
- Use the Bayesian chance to beat control as a plain-language aid, not
  as a second chance to pass a test the frequentist readout failed.
- CUPED only helps when the pre-period metric predicts the outcome.
  Check the correlation; if low, it did nothing.
- Say: "Variant B lifted conversion by 0.6 points (interval 0.1 to
  1.1) on 11,400 visitors per arm; ship."
- Do not say: "B is 97 percent better" from a relative lift on a small
  base, or any claim about revenue if the test was sized for
  conversion.

## One report, four tools

When more than one tool has run, put them side by side with each
one's question and limit. Where they disagree, the lift test outranks
the model, and the model outranks attribution, for questions of cause
[judgment]. Say which one you trust and why.
