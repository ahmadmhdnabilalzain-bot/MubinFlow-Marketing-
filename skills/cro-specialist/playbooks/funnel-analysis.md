# Playbook: analyse a funnel

Trigger: you need to know where people leave and who they are.
Output: the funnel section of a `cro-audit`, or a standalone note to
the performance-lead. Effort: 2 to 4 hours.

## Inputs

Analytics access ([analytics for CRO](../frameworks/analytics-for-cro.md)),
event list, the ad-group map, the last 8 weeks of data.

## Steps

1. Define steps from the visitor's view, five to eight at most, such
   as landing, service view, form start, form submit, qualified. Done
   when each step is a tracked event or page condition.
2. Test each event on a live visit. Done when every step fires once.
3. Build the funnel in GA4 exploration: open or closed as the
   journey requires, up to 10 steps and four segment comparisons at
   a time [S19]. Done when step counts reconcile with the raw events
   to within 5% [judgment].
4. Compute step rates and absolute losses. Rank steps by visitors
   lost times the value of the next step, not by percentage alone.
   Done when the top two leaks are named.
5. Segment the top leak by device, language, source, campaign, new or
   returning, time of day. Look for the segment whose rate is far
   below the rest. Done when one or two segments explain the leak,
   or you record that none does.
6. Check for artefacts: low counts and thresholding [unverified],
   consent loss, cross-domain breaks, bots, duplicate fires. Done when
   each is ruled out or noted.
7. Attach the question the data cannot answer (why) and route it to
   [user research](user-research.md).
8. Report: funnel table, leak ranking, segment finding, caveats, next
   action. Quality gate: every rate shows its numerator and
   denominator.

## Decision points

- Segments under 100 events: say "too small to read".
- A leak at step one (landing to next step) is usually match, speed
  or traffic fit; at the form it is friction; after the form it is
  follow-up speed or lead quality.
- If phone and chat dominate, the web funnel is a small part: add
  them ([counting](../frameworks/conversion-counting.md)) before
  declaring the site broken.

## Worked mini-example

Daleel: 4,200 sessions, 9% tap WhatsApp, 1.1% submit the quote form,
mobile 82% of traffic. Form starts 190, completes 46 (24%). The loss
is at completion; mobile completes 18%, desktop 41%. Hypothesis:
the 14-field form on a phone. Evidence grade A for the drop, C for
cause; next step recordings of the form on mobile.

## Failure modes

- Treating page exits as failures when the visitor called the number.
- Comparing funnels built on different definitions.
- Overlapping segments counted twice.

## Check first when numbers look wrong

Tag firing on a test visit; internal traffic filter; date range;
sampling and thresholds.
