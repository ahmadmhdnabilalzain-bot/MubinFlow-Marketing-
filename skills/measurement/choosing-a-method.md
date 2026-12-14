# Choosing a method: mix model, lift test, attribution, experiment

Verified: 2026-12-14. Data minimums re-read from the vendors' pages
([incrementality](incrementality.md): [S18009], [S18010], [S18008]).

Four tools answer four different questions. Pick by the question, not
by which tool is newest. The tools live in `packages/mix-model` (MX1,
`runMixModel`),
`packages/lift` (LT1, `matchMarkets`, `readout`),
`packages/attribution` (AT1, `attribute`) and
`packages/experiment-stats` (AB1, `readout`). If a tool is not present in the
runtime, say so and use the manual method in the linked file; never
invent its output.

## Start from the decision

Write the decision first: "move AED 20,000 a month from search to
social", "keep or drop retargeting", "ship the new landing page". Then
ask what kind of claim the decision needs. A cause claim needs a
design. A contribution claim needs only paths. A page-level choice
needs a randomised split. Money across channels over months needs a
model plus at least one test to anchor it.

## The four questions

- **Did this change make more people convert?** Use the experiment
  maths (AB1): a randomised split of visitors, with a sample size fixed
  before the start. Read it with [test statistics](test-statistics.md).
  Right for pages, emails, creative, offers. Wrong for a channel's
  total effect, because people see ads in many places.
- **Did this channel cause sales we would not have had?** Use a lift
  test (LT1): matched emirates or a held-out audience, a pre-period,
  a readout with an interval. This is the only one of the four that
  answers cause for a channel. Read it with
  [incrementality](incrementality.md).
- **How should the whole budget be split, and where is it saturating?**
  Use the mix model (MX1): daily spend by channel against revenue.
  It needs enough history and spend that moves. The in-house tool
  refuses under 56 days (its code) and flags short data. Vendor
  guidance is much higher: Meridian says two
  years of weekly data gives too few points for a national model of 26
  parameters, and Robyn asks for at least two years [S18009][S18010].
  Believe the tool when it says the data is too short and fall back to
  a lift test or a pulse test. Treat the answer as a hypothesis that a
  lift test then confirms.
- **How do the paths we can see share the credit?** Use attribution
  (AT1): Markov removal effect and Shapley value beside first, last,
  linear and time decay. It describes recorded journeys. It does not
  say what the ads caused. For cause, run the lift test.

## Why not just one

Each tool fails where another is strong. Attribution cannot see people
who were never tracked, and gives credit to ads that reached people
already set to buy. A mix model sees totals but not paths, and leans
on assumptions when spend barely varies. A lift test is clean but
covers one channel, one period and a few markets. An experiment tests
one change on one surface. The senior move is to name which weakness
matters for this decision and choose the tool that is not weak there
[judgment].

## Order of work for a new client

1. Fix tracking first ([data-quality checklist](data-quality-checklist.md)).
   All four tools read the same events; bad events spoil all four.
2. Attribution to learn the shape of journeys. Cheap, and it shows
   which channels open and which close.
3. Experiments on pages and offers: fastest, and they build the habit
   of fixed rules before looking.
4. One lift test on the channel with the most spend and the most
   doubt, usually brand search or retargeting.
5. A mix model once there is a long history (the tool's floor is 56
   days; vendor guidance is two years of weekly data) and a lift
   result to compare it with.

## When the answer is "none of them yet"

- A one-city business with under 100 conversions a month: no lift
  test and no model. Run pulse tests and pre-registered page tests,
  and say the budget call rests on judgement.
- A short history and no test possible: report attribution
  as contribution, label it so, and put the first lift test in the
  plan.
- A client wants "proof" before any data exists: decline the word.
  Offer the design and the date by which an answer is possible.

## Never

- Quote an attributed ROAS as incremental ROAS.
- Move budget on a mix model that reported "too short to trust".
- Call a test won before the stop date written at the start.
- Report a result without its interval and its sample.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
