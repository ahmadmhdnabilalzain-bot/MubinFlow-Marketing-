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

Worked case, Hibr Stationery, a second print press. Outlay AED 500k.
Strong demand 40 per cent, AED 1.1m contribution over three years;
modest 40 per cent, AED 0.5m; weak 20 per cent, AED 0.1m. Expected
contribution: 0.44 + 0.20 + 0.02 = AED 0.66m, net +0.16m. Even yearly
flows at 10 per cent are worth 0.829 of the undiscounted sum (2.487
over three years, divided by 3): 0.66m becomes 0.55m, net +0.05m. The
sign holds but the margin is thin; discounting is not optional.

## Break-even chance

The chance of the good state at which expected value equals the
outlay; the other states keep their relative weights.

1. Value the rest at their weighted mean: modest 40 and weak 20 weigh
   0.667 and 0.333: 0.667 x 0.5 + 0.333 x 0.1 = AED 0.367m.
2. Solve p x 1.1 + (1 - p) x 0.367 = outlay. Undiscounted outlay 0.5:
   p = 18 per cent. On the discounted basis the outlay is 0.5 / 0.829 =
   0.603: p = 32 per cent.
3. Compare with the grade of the estimate. A 40 per cent chance that is
   assumed, against a 32 per cent floor, is eight points of cushion on
   a guess: not enough to commit the whole outlay.
4. Decide: commit in stages. Release the first part of the outlay, name
   the signal that moves the chance (print orders pre-booked before
   the press is bought), and the number at which the next stage is released.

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

Worked case, Daleel Home Care, "same-day visit" promise flopped.
Evidence then: three reviews asking for speed (inferred). Measured:
bookings flat; dispatch met same day on 45 per cent of requests. Cause:
execution, not diagnosis: capacity was never checked. Change: a
capacity gate before any speed claim, logged in the angle log.
