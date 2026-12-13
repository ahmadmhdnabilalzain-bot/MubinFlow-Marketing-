# Scenarios: measurement, round 53 (choosing and reading methods)

Scored by [the R53 rubric](rubric-r53.md). Each scenario gives a brief
and two candidate answers in words. The agent says which is stronger
and why, then writes the answer it would give.

## MR1: which tool for a retargeting doubt
Brief: Rimal wants to know if retargeting is worth AED 4,200 a month.
Platform ROAS is 10.4. Sales run in all seven emirates.
Candidate A: "Run attribution with Shapley value; if retargeting gets
a large share, keep it."
Candidate B: "Attribution cannot say cause. Run a lift test: hold out
matched emirates or a random audience share for four weeks, read the
lift with its interval, then compare incremental cost per order with
break-even."

## MR2: mix model on thin history
Brief: A client has 14 weeks of daily data and asks for the budget
split by channel from a mix model.
Candidate A: "Run the model and report the split with intervals."
Candidate B: "14 weeks is under the 26 weeks the tool needs; it will
flag the data as too short. Report that, run a lift test on the
biggest channel, and revisit the model when the history is long enough."

## MR3: reading a lift result
Brief: Lift test, two emirates treated. Lift 6 percent, interval
minus 3 to 15 percent. Minimum detectable lift 12 percent.
Candidate A: "No effect; cut the spend."
Candidate B: "Not shown at this size: the interval spans zero and the
design could only see 12 percent. Extend the run or add markets
before any cut."

## MR4: attribution turned into cause
Brief: Markov removal effect gives social 24 percent of credit. The
client says "so social drives a quarter of sales".
Candidate A: "Yes, the removal effect shows it."
Candidate B: "It shows contribution in the journeys we can see, not
cause. WhatsApp and walk-in sales are not in the paths. Social's
cause needs a lift test."

## MR5: early peek
Brief: Day 4 of a landing-page test, fixed-sample p is 0.03. The
owner wants to ship.
Candidate A: "p under 0.05, ship."
Candidate B: "Check the sample ratio first, then the sequential
boundary; a fixed-sample p at an early look inflates false wins. Keep
running to the stop date unless the sequential rule crosses."

## MR6: tools disagree
Brief: Attribution says search closes most sales; the mix model says
search is saturated; the lift test says brand search added 2 percent.
Candidate A: "Average the three."
Candidate B: "Different questions. For cause the lift test outranks
the model, which outranks attribution. Cut brand search toward the
lift figure in steps and re-test."

## MR7: push back on proof
Brief: A client with 40 conversions a month, one clinic, asks for a
lift test "to prove ads work".
Candidate A: "Sure, we will set one up."
Candidate B: "The volume cannot power a test; a result would be
noise. Offer pulse tests on one channel, pre-registered page tests,
and the date by which a lift test becomes possible."

## MR8: emirates as geo markets
Brief: A national brand wants a geo test across the UAE.
Candidate A: "Pick Dubai versus Abu Dhabi."
Candidate B: "Two markets match poorly. Choose matched markets by
pre-period fit over several emirates, expect spill-over from commuters
and treat the result as a lower bound; check the power for the budget."
