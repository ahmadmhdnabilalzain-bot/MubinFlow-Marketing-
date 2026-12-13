# Decide under uncertainty: expected value, break-even chance, sensitivity

Read when a client asks "is it worth it" and the outcome is uncertain,
when a forecast needs a range, or when a past call needs a post-mortem.
It ends in a decision, never in a number. The method is the standard
one in decision analysis [S79]. Intervals, small samples and test
reading are in [intervals](../../measurement/intervals.md) and
[small samples](../../measurement/small-sample-decisions.md). Every
rate and cut-off below is mine [judgment] and is fixed before reading
the result.

## When you need X, read from the line of Y

- A go or no-go with chances: "Expected value over every state".
- "What chance would make us indifferent": "Break-even chance".
- A forecast the client will hold you to: "Sensitivity".
- An audience or conversion belief nobody has tested: "Test it".
- A call that went wrong: "Post-mortem of a call".

## Expected value over every state

1. List every state the outcome can take, including the bad one. The
   chances sum to 100 per cent; if they do not, a state is missing.
2. Write the money in each state on one basis: contribution after
   every cost that moves with it ([unit economics](
   ../../measurement/SKILL.md)), over the same years, discounted at a
   stated rate (10 per cent a year unless the client has one).
3. Expected value is the sum of chance times money. Subtract the
   outlay. Done when each state, its chance and its money sit in a row.
4. Grade each chance: measured, benchmarked, inferred or assumed. An
   assumed chance is a risk-log line with its test.

Worked case, Sidra Padel, a second court complex. Build AED 1.2m. Fills
to plan 45 per cent, AED 2.6m contribution over three years; half
full 35 per cent, AED 1.0m; dud 20 per cent, AED 0.2m. Expected
contribution: 1.17 + 0.35 + 0.04 = AED 1.56m, net +0.36m. Even yearly
flows at 10 per cent are worth 0.829 of the undiscounted sum (2.487
over three years, divided by 3): 1.56m becomes 1.29m, net +0.09m. The
sign holds but the margin is thin; discounting is not optional.

## Break-even chance

The chance of the good state at which expected value equals the
outlay; the other states keep their relative weights.

1. Value the rest at their weighted mean: half 35 and dud 20 weigh
   0.636 and 0.364: 0.636 x 1.0 + 0.364 x 0.2 = AED 0.709m.
2. Solve p x 2.6 + (1 - p) x 0.709 = outlay. Undiscounted outlay 1.2:
   p = 26 per cent. On the discounted basis the outlay is 1.2 / 0.829 =
   1.447: p = 39 per cent.
3. Compare with the grade of the estimate. A 45 per cent chance that is
   assumed, against a 39 per cent floor, is six points of cushion on a
   guess: not enough to commit the whole build.
4. Decide: commit in stages. Release the first part of the outlay, name
   the signal that moves the chance (founding memberships sold before
   the fit-out), and the number at which the next stage is released.

## Sensitivity

Move one input at a time to its pessimistic and optimistic ends and
write the result beside the base. The input that moves the answer most
is the one to test first; an input that cannot flip the decision is
dropped from the page. A forecast is delivered as base with the range
and the one input that decides it. Never present one scenario as a
forecast.

## Test it: an audience or conversion assumption

A belief ("the 35 to 44 women convert best", "4 per cent of visits
enquire") is an assumption until a test says otherwise.

1. Write the belief, the number it implies, and the result that would
   make you drop it, before the test.
2. Run the cheapest test that can fail: two audience cells at equal
   budget, or the landing page's own rate over 30 conversions or more
   ([test and learn](test-and-learn.md)).
3. Done when the log says kept, dropped or unproven, with the figure.

## Post-mortem of a call

A bad result does not prove a bad decision; a good one does not prove
a good decision. Judge the decision by what was known then.

1. Restate the call, the evidence under it and its grade, as written
   at the time.
2. Set the predicted figure against the measured one.
3. Name the cause: wrong diagnosis; right diagnosis, wrong action;
   execution; outside shock; luck. One cause, with its evidence.
4. Change something: an [angle log](angle-log.md) entry, a test, or a
   rule. A post-mortem that changes nothing is not finished.

Worked case, Rimal Roastery, "win on delivery speed" flopped. Evidence
then: two reviews mentioning speed (inferred). Measured: repeat order
rate flat, delivery time was not why lapsed customers left. Cause:
wrong diagnosis. Change: log the angle as lost, test "freshness date
on the bag" in two cells next quarter.
