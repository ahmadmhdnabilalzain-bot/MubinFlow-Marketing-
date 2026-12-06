# Prioritising a testing roadmap

Use this each month to choose which tests run. Test design and
statistics are in the [measurement pack](../../measurement/SKILL.md)
and the CRO specialist's craft; this file is about choosing and
sequencing.

## Score each candidate test

Give each idea a score from 1 to 5 on four questions and multiply
the first three, then divide by the fourth (an ICE-style score)
[judgment]:

- **Impact:** how large is the lift if it wins, in AED per month?
- **Confidence:** how strong is the evidence it will win (diagnosis
  data, past test, research), not enthusiasm?
- **Ease:** hours of work and risk of breaking tracking.
- **Time to read:** weeks needed to reach a decision.

Rank by score, then re-order for dependencies: fix tracking before
bid tests; fix the landing page before spending to test audiences.

## Capacity rule

A client with under 100 conversions a month cannot read more than one
conversion-rate test at a time [judgment]. Split traffic into too
many cells and every cell stays unreadable. Put the test budget
(10 to 15 per cent of media, see
[allocation and pacing](allocation-and-pacing.md)) toward one or two
large tests, not ten small ones.

## Order of operations

1. **Measurement fixes** (call tracking, WhatsApp events, offline
   conversion upload).
2. **Offer and landing page** (largest effect for small accounts).
3. **Creative angles** ([creative lever](creative-lever.md)).
4. **Audience and structure** (broad against segmented, languages).
5. **Bidding strategy and targets.**
6. **Channel-level incrementality tests** (holdouts and geo tests).

## Decision rules before launch

Write, before the test begins: the single metric; the minimum
detectable lift that would justify the work; the maximum duration;
the stop-loss (the owner stops the test if cost per result worsens by more than
40 per cent after the minimum spend) [judgment]; and the action for
each outcome (roll out, iterate, abandon).

## What to do with results

- **Win:** roll out in steps and recheck after a conversion cycle;
  regress to the mean is normal, so expect about half the lift.
- **Loss:** keep it in the learning log with the reason; a loss with
  a cause is worth as much as a win.
- **Flat:** treat as "no evidence"; do not ship it and do not call it
  a failure; test a bolder variant.
- **Peeking:** do not stop on a good-looking early day.

## Worked example: Tharwa Advisory

Four ideas for a AED 12,000 account: LinkedIn lead form with
qualifying questions; landing page with a diagnostic checklist;
Arabic search campaign; remarketing to the CRM list. Scoring puts the
qualifying-question form first (impact 4, confidence 4, ease 4,
time 2: score 32) because spam and unqualified leads inflate cost per
qualified lead. Roadmap: month 1 form; month 2 landing page;
month 3 Arabic search; remarketing waits for the consent check in the
compliance pack.

## Failure modes

- A backlog of tests nobody is sized to run.
- Testing button colours while the offer is unclear.
- Reading a test on platform-reported conversions when the question
  is lead quality; read it on qualified leads
  ([lead quality loop](../playbooks/lead-quality-loop.md)).
