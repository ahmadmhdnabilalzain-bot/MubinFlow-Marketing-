# Decide under uncertainty: expected value, break-even chance, sensitivity

Verified: 2026-12-14 (method file; the Choosing and traps sections added
today are the agency's own judgment, no vendor page governs it).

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
- Which item first when one window closes: "Cost of delay".
- A plan that slips, days left short: "Value per remaining day".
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

Ranked table (the part clients ask for): move every input by the
same share, say 10 per cent, one at a time; write the change in the
main output as a figure and a rank. The top two are tested first; one
that cannot flip the decision is dropped. Show the rank with the
base, low and high rows. [judgment]

## Cost of delay: which item first when a window closes

Use when the team can do one thing this quarter, or one item has an
expiry date and the others can slip.

1. For each item, value lost per week of delay: zero once a window
   closes means the whole value is lost if it is missed; an item with
   no window loses only its weekly value for the weeks it waits.
2. List every expiry date and each item's last possible start date.
3. Order by value lost if delayed over effort. Any item whose window
   closes before the others' last start date goes first.
4. Show the cost of delaying the item that can slip, as AED.

Rule and reason: an item that can slip loses only its delay; an item
that expires loses everything. The larger item is not first by size.

Worked case (invented, Hayat Furnishings): a venue booking for a
trade fair closes on 20 January, value AED 90,000 contribution, effort
two weeks. A catalogue refresh is worth AED 150,000 over the year,
effort five weeks, no window; late sales leak at AED 3,000 a week.
Do the venue first: skipping it loses AED 90,000. Delaying the
refresh by two weeks costs 2 x 3,000 = AED 6,000. Venue first, refresh
starts after. [judgment on the weekly leak]

## Value per remaining day: a plan that slips

Use when work runs late, the days left fall short of the list, or
the client asks what to drop. What is done cannot be got back:
spent so far is sunk, so it never sets the rate or the reason to go on.
For a staged budget the same idea reads: at risk = spent so far +
next stage, and only the next stage is a choice.

1. Read "days left" once: remaining or total? Work both if both
   read fairly and say which you used.
2. Per item: value still to get (total less banked) and effort still
   to do (total less spent).
3. Value per remaining day = value still to get over effort still to
   do. Write the wrong rate (value over total effort) beside it: it
   rewards an item for work already sunk.
4. Rank by it. An item whose window closes first goes first, even
   with a lower rate, if the others cannot be done after it.
5. Fill the days left in rank order. The item that does not fit is
   split or moved; cost it in AED a week.
6. Stop rule, written first: the day count past which the item falls
   below the next best (value still to get over the next best rate).
7. Tell the client what moved, what it costs and the new date.

Apply by reading `scripts/replan.mjs` for the arithmetic. Worked case:
[Lamsa Pilates replan](../examples/replan-lamsa-pilates.md).

## Test it: an audience or conversion assumption

A belief ("the 35 to 44 women convert best", "4 per cent of visits
enquire") is an assumption until a test says otherwise.

1. Write the belief, the number it implies, and the result that would
   make you drop it, before the test.
2. Run the cheapest test that can fail: two audience cells at equal
   budget, or the landing page's own rate over 30 conversions or more
   ([test and learn](test-and-learn.md)).
3. Done when the log says kept, dropped or unproven, with the figure.

## Judgmental forecasts: rules from the primary text

Read 2026-12-14 [S19606]. Where no data exists (a new offer, an
undated event) the numbers come from people, so structure the people.
1. Set the task in plain words; no emotive terms, no stray context.
2. Use a checklist of what matters and how it is weighted.
3. Write down the rule and the assumption behind each figure; having
   to justify a figure reduces bias.
4. Keep records and compare forecast with outcome when it arrives.
5. Separate the forecaster from the user of the forecast: whoever
   must hit the target should not set it. Raising a forecast to be
   safe (more stock, more reserve) belongs in planning, not in the
   forecast [S19606].
6. Beware anchoring: later guesses cling to the last known value
   [S19606].
Delphi: five to 20 experts, answers anonymous, a facilitator shares
the summary and the reasons, two or three rounds, then equal weights;
more rounds lose people [S19606]. For a small client: it runs five of
its own people through two rounds by message, not a meeting; we write
the questions [judgment].
Analogy: look at several similar cases and score the likeness; one
analogy misleads. The source's school-curriculum case: guesses of 18
to 30 months against analogues that took 7 to 10 years or never
finished [S19606].

## Choosing

- Binary go or no-go with money at risk: expected value and the
  break-even chance.
- Many uncertain inputs: sensitivity on the top two and a decision on
  which to test first.
- A window closing: cost of delay by item.
- A plan slipping: value per remaining day.
- A finished call: a post-mortem that separates luck from judgment.

## More traps

- Probabilities invented to fit the preferred option.
- Reporting an expected value with no range.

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
