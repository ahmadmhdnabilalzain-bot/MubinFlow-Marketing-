# Playbook: an effectiveness case

Verified: 2026-12-14 (method file; the Choosing and traps sections added
today are the agency's own judgment, no vendor page governs it).

Writes the `effectiveness-case` artifact (shape in the
document-shapes pack) for a monthly
report, an award entry or a pitch credential. The point is proof that
survives a sceptical board, not a good story.

## Trigger

A campaign has run long enough to read (see step 1); a quarter closes; a
client asks "did it work".

## Evidence standards

The IPA runs the Effectiveness Awards and a databank of cases on
the principle that effectiveness is judged by business results that
the activity can be shown to have caused [S60]. A case written in that
style, or the CIM's, shows: the business problem, an objective in
business terms, the insight, the idea, the results, and the work done to
rule out other causes. Entry rules change by year: read the current
guide before an award entry [unverified, entry guide not readable on
2026-12-10].

## Steps

1. **Check the case can be made.** Enough time passed (two purchase
   cycles for a repeat product), enough volume (30 or more conversions a
   month on the main KPI), tracking from before the start, a baseline.
   If not, write a "progress report", not a case.
2. **State the business objective** in revenue or margin, with the
   starting figure, the target and why it was ambitious.
3. **List every other cause** that could explain the result: price
   change, season, a rival's move, PR, distribution, economy,
   Ramadan timing, a change of tracking. For each, write the
   evidence it did or did not drive the result.
4. **Show the cause.** Use the strongest evidence available, in order:
   a holdout or lift test; a geo split; a before-and-after with a
   comparable control; a dose-response (more activity, more result);
   a time-series with the other causes removed. Say which. Platform
   reported conversions alone are not proof [S12; measurement pack,
   attribution file].
4b. **Sums before the test.** A proposed test or survey is
   unfinished without the power sum, the leakage line and the stop
   rule. Apply by reading `scripts/test-math.mjs` for the arithmetic.
   1. Power sum. Geo test: standard error = weekly area noise x
      square root of 2 over the square root of (areas per arm x
      weeks), from the client's own noise; the smallest effect seen
      is 2.8 times that; area-weeks needed for the effect wanted
      (see [geo test power](../frameworks/geo-test-power.md)).
   2. Leakage line. Where shoppers cross emirate lines a geo split
      leaks: use a time-based on-and-off or a customer-level
      holdout, and say so.
   3. Stop rule. The date, the sample or the result at which the
      test ends, written before it starts.
   4. A claim that rests on a survey: who was asked, how many, how
      chosen. Give the margin for that n and the n for the margin
      wanted. Name selection bias (who answered) and survivorship
      (who is no longer there to ask).
   5. Propose the cheapest test that can fail.
   Done when each proposed test shows its sum, its leakage line and
   its stop rule. Worked case:
   [Safar Luggage](../examples/test-sums-safar-luggage.md).
5. **Report results as a ladder**: reach, behaviour, business result,
   return. Give the figure, the period, the method and the grade.
   Show negatives too (a metric that fell).
6. **Compute return on contribution** (not gross margin), with cost as
   the media spend and what the client paid others, never our price:
   contribution added by caused sales divided by cost.
7. **Write the limits**: what the evidence cannot show, the non-UAE
   limits of any benchmark cited, what you would test next.
8. **Independent check**: the Marketing Analyst re-computes the numbers; the
   Account Manager checks the client's figures; the client releases (release
   level, LEDGER 4a). The agent never claims an award or a rating.

## Choosing

- Monthly report: link the claim to a business-side count and a baseline.
- Award entry or pitch credential: the full standard, with a control or
  holdout where one exists and the limits stated.
- No control: before and after with confounds named; call it a read.
- Client wants a bigger number: show the range and the method; never one
  figure from the best week.

## More traps

- Crediting one channel with a result several produced.
- Quoting platform conversions as the outcome.

## Quality gate

A reader with no stake can follow the chain from spend to cash and
see the rival explanations dealt with. Every figure has a source and a date.

## Failure modes

- Claiming the whole growth. Fix: share caused by the activity only.
- Reach figures as results. Fix: the ladder.
- Hiding a weak quarter. Fix: report it with the cause.

## Worked example

The [Rimal Roastery case](../examples/effectiveness-case-rimal-roastery.md).
