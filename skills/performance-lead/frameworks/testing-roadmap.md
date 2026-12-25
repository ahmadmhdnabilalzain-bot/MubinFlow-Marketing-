# Prioritising a testing roadmap

Verified: 2026-12-14. The scoring and capacity rules are the agency's own
judgment; the platform test mechanics were read on Meta's A/B testing
page on 2026-12-14 [S18215], and the learning guides on [S18201] and
[S18202].

Use this each month to choose which tests run. Test design and
statistics are in the [measurement pack](../../measurement/SKILL.md)
and the PPC Specialist's testing playbook; this file is about choosing and
sequencing.

We run no split test on a website. The PPC Specialist may compare two ads,
each leading to its own page: that is an ad test, sold under paid ads.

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

## Platform test mechanics, read 2026-12-14

- Meta's A/B test splits the audience so that nobody sees both versions,
  asks for the same budget in both, a hypothesis before the variable,
  and advises against switching ad sets on and off by hand, which
  overlaps audiences [S18215].
- A Meta ad set exits learning after about 50 results in the week
  after its last significant edit [S18201]; a Google strategy is judged
  over at least 30 conversions, 50 for Target ROAS [S18202]. A test
  that cannot reach these counts in its window is read on cost per
  qualified result, not on the platform's status [judgment].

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
the stop-loss (the performance lead stops the test if cost per
result worsens by more than 40 per cent after the minimum spend)
[judgment]; and the action for each outcome (roll out, iterate, abandon).

## Default test plan for a new account

Use when the account has no test history. One test at a time under 100
conversions a month (Capacity rule). All figures here are [judgment].

1. Weeks 0 to 1, a gate, not a test: every conversion path (form, call,
   WhatsApp, booking) fires once and reaches the answering inbox.
2. Weeks 1 to 4, test 1: the offer and landing page for the one service
   that earns most. One change, one metric (qualified leads).
3. Weeks 5 to 8, test 2: one creative angle, Arabic-led against
   English-led (where the client chose both)
   by audience ([creative lever](creative-lever.md)).
4. Weeks 9 to 12, test 3: a reversible switch-off of brand search for a
   fixed window with a stop rule ([holdouts](
   incrementality-and-holdouts.md)), only once tracking has held 8 weeks.

Sample size per arm: about 16 x p x (1 - p) / d squared, where p is
the baseline rate and d the smallest absolute lift worth acting on
(roughly 80 per cent power at 5 per cent; the exact method is in
[test statistics](../../measurement/test-statistics.md)). Example: p =
5 per cent and a 30 per cent relative lift (d = 1.5 points) needs about
3,400 visitors per arm. If traffic cannot reach it in 4 weeks, test a
higher-rate step (click to form start) or a bolder change.

Read-date rules, written before launch:
- the read date is the day the sample is reached or day 28, whichever
  is first; never earlier, never after a peek decides it;
- the minimum is 14 days, so two full weekly cycles are inside;
- a window that holds Ramadan, Eid, a public holiday or the summer
  dip is declared in the plan, or moved ([UAE calendar](
  ../../uae-market/calendar-moving.md));
- no second change inside the window; if one lands, the read is
  confounded ([redesign](incrementality-and-holdouts.md)).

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

## Choosing

- One account, few tests a month: score with the ICE form, run the top one
  at a time. Does not fit: parallel tests on the same audience.
- Low conversion volume: tests on high-contrast changes only (offer,
  angle, page); skip small tweaks.
- A new account: the default plan above before any custom test.
- Platform rep suggests a test: require a hypothesis, a metric and a stop
  rule; see [platform rep advice](platform-rep-advice.md).
- Peak season: freeze testing two weeks before and read after.

## More traps

- Ranking by enthusiasm; the cost score must include approval days.
- Testing the same thing again because the last result was inconvenient.
- Overlapping tests that share an audience.

## Failure modes

- A backlog of tests nobody is sized to run.
- Testing button colours while the offer is unclear.
- Reading a test on platform-reported conversions when the question
  is lead quality; read it on qualified leads
  ([lead quality loop](../playbooks/lead-quality-loop.md)).
