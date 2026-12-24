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

## Run and sourced 2026-12-14
- **The worked example, rechecked.** A short `node` calculation gives
  the standard error 0.0158 and the interval for the 0.02 gap of
  minus 0.011 to plus 0.051, as above. The views each variant needs to
  detect a gap from 0.52 (80% power, 5% alpha, normal approximation):
  0.54 about 9,800; 0.56 about 2,400; 0.60 about 600. So the note's
  "about 10,000 each" holds, and a test built to see two points
  needs ten times the sample of one built to see eight.
- **Platform test design.** Meta's help page says an A/B test shows
  each version to a separate segment of the audience so nobody sees
  both, asks for a hypothesis before choosing the variable, wants the
  same budget on both versions, and does not recommend informal
  testing by switching ad sets on and off, which gives uneven delivery
  and unreliable results [S14115]. So a result from hand-built ad sets
  carries the delivery limit in step 2.

## Decision rules
1. **Decide the smallest gap that matters before the test**, and size
   the views from it; a test that cannot see that gap is not run.
2. **One primary metric.** Others are guardrails or notes.
3. **Draw is a result.** Log "not separable at this size", and either
   run longer, or choose the next variable.
4. **No winner on a guardrail loss.** A cover that wins taps and loses
   bookings is a loss.
5. **Holiday windows** are two tests, never pooled.
6. **An A/B verdict needs at least 14 days** (longer if the
   conversion cycle is longer); pausing one weak ad is the separate
   7-day rule below.
7. **Repeat before generalising.** A win on one creator or one week is
   a candidate pattern until a second run agrees `[judgment]`.

## Traps
- Peeking daily and stopping on the first gap ([signal vs noise](
  signal-vs-noise.md)).
- Reading hold rate from different definitions on two platforms.
- Calling the platform's "winner" a business result without the
  downstream metric.
- A comment thread read as proof of cause.

## Choosing
- Platform A/B tool: fits one platform, one variable, equal exposure;
  does not fit a cross-platform question.
- Hand-built ad sets: fit a quick directional look only; label the
  delivery imbalance.
- Interval on the gap: fits rates with counts; a model-based read
  ([Bayesian reading](../library/g7/bayesian-reading.md)) fits a team
  that will act on probabilities and has agreed priors.
- Qualitative read: fits explaining a result; it never replaces the
  counts.
Choose by the decision's smallest useful gap and the sample the
account can reach.

Sources: [S212], [S14115].

## Reading a script test: order, hook and hold, the turn-off rule

Read 2026-12-21; `[G]` is the owner-supplied guide, 2026-12-21.

**Reading order** [G]: spend, then cost per result, then cost per click,
then click rate, then hook rate, then hold rate.

- **Hook rate** is 3-second plays divided by impressions [G].
- **Hold rate** is 15-second plays divided by 3-second plays [G].
- Weak hook rate: the first frame or the hook line. Healthy hook, weak
  hold: the body or the turn. Healthy hold, weak clicks: the ask or the
  page after it [G][Z].
- Attention and clicks are diagnostics; the result is the enquiry or
  the sale, and its quality [N].

**Fair shot** [G]: an ad has had a fair shot at **three times the target
cost** of spend and **seven days**. Before that, read it and wait.

**Turn an ad off (pause) only when all four hold** [G]:

1. its ad set misses the target;
2. the ad spent three times the target with no lead;
3. its hook rate and hold rate trail the other ads in the set;
4. it gets no credit (attribution gives it none).

**Frequency above 2 on new people** (3 in prospecting) is a warning
flag to look at, not proof. An ad is fatigued when cost per result is
worse and frequency rises over 7 days; then add ads, not money [G].
**Refresh** a tired ad with new hooks, a new format or small changes [G].

**In the order.** The ads run keeps the days' plays when the platform
gives them, and the weekly record carries an **advisory note** from
these rules. It never pauses or deletes an ad on its own; the ads agent
decides, and an ad is paused, never deleted (4uo). With no target cost
set, the note says the rule waits.

Sources: `[G]` owner-supplied guide, 2026-12-21; `[Z]`
https://zeely.ai/blog/how-to-write-ad-scripts-that-convert/; `[N]`
https://anubhavbhatt.com/blog/how-to-write-an-ad-script/
