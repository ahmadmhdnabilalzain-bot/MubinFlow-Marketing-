# Reading a creative test and the test record

Verified: 2026-12-06 (definitions and platform test tools).

## When to use
When a creative test ends or someone calls a winner: a hook, angle,
proof, presenter, length, cover frame, caption, music or placement
comparison. The design and the record belong to the Strategist (its
creative testing framework); the sample rules and intervals are in
[signal vs noise](signal-vs-noise.md). This file is the reading.

## Reading steps
1. **Confirm the definition and period.** Same metric definition for
   every variant (for example "viewed past the opening seconds" as the
   platform defines it), same dates, same time zone. Done when the
   definition is written beside the result.
2. **Check the delivery.** Impressions per variant within about 10% of
   each other and from the same audience; otherwise name the imbalance
   as a limit. Platform split tools give equal exposure; ad sets built
   by hand do not. [judgment]
3. **Check the held variables.** The record says one variable differs.
   If the cut, caption and audience also changed, there is no test.
4. **Count outcomes.** Under 30 outcomes per variant or under about 100
   clicks, report direction only ([signal vs noise](signal-vs-noise.md)).
5. **Compute the gap and its interval** for the primary metric only.
   For a rate, the interval for a difference is the gap plus or minus
   1.96 x sqrt(p1(1-p1)/n1 + p2(1-p2)/n2). If it spans zero, the result
   is unproven, not "no effect".
6. **Read the guardrail and the downstream metric.** A cover that wins
   taps and loses bookings is a loss. Look at lead quality or orders
   where the data exists.
7. **Add the qualitative read**: comments, replies, sales questions.
   They suggest a reason; they do not prove one.
8. **State the likely driver without overstating causation**: "the
   opening is the most likely cause, since nothing else differed".

## What each variable is read on
- Hook or opening visual: share past the opening seconds, then action.
- Message angle and proof point: action rate and lead quality.
- Presenter or voice: hold and action; note that proof may change too.
- Length and pacing: completion and action, never completion alone.
- Cover frame: tap or view-through from equal impressions, then action.
- Caption and call to action: action rate.
- Music or treatment: hold and recall; recall needs a survey.
- Format or placement: each placement read alone; never pool.

## The record (what the analyst checks is complete)
Hypothesis; variable and variants; audience and split; dates and any
holiday or sale; primary metric, guardrail and minimum sample; counts
and interval; limits; decision and next test. A record with no
limits row is incomplete. Platform listing tools report a draw when the
gap is under the minimum detectable effect set at the start [S212]; log
a draw as a result.

## Worked mini-example: Rimal Roastery (fictional)
Two cuts, 14 days, 2,000 views each. Hold rates 0.54 and 0.52. Standard
error of the gap: sqrt(0.54 x 0.46 / 2,000 + 0.52 x 0.48 / 2,000) =
0.0158; 1.96 times that is 0.031; the interval for 0.02 is minus 0.011
to plus 0.051. Spans zero: unproven. The note to the Strategist says the
cuts are not separable on this sample, that about 10,000 views each
would be needed to detect a gap of this size (check with the measurement
pack's formula), and recommends the angle test next.

## Reading fatigue against a test
Fatigue is a change within one creative over time; a test is a
difference between creatives at the same time. Use the fatigue read
in the [deep dive](../playbooks/deep-dive.md); act on it with the
Performance Lead.

## Failure modes
- A winner on 12 conversions.
- Reading a test that crossed Ramadan, Eid or a sale as one period.
- Pooling placements, then explaining the average.
- Giving the reason as fact when only the result is known.
