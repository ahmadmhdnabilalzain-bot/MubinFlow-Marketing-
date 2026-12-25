# Creative testing at volume: pipeline, cadence, fatigue

Verified: 2026-12-14 (platform pages [S18201], [S18213] read today). Read when
a client runs more than a few ads
a month and "needs fresh creative", or when results fall and
someone blames the audience. Creative is the main lever
([creative lever][lever]); the roadmap of tests sits in
[testing roadmap][road]. This file is the pipeline.

## The pipeline (rule)

1. Concept, not file: a concept is one idea about why a buyer acts
   (price proof, a doctor's face, speed, a family moment). Test
   concepts first; test hooks, formats and edits inside the winner.
2. Brief per concept: audience, the one claim, the proof, the
   format list, the check against the client's licence and claims
   rules (see the compliance pack in plain text).
3. Batch: 3 to 5 concepts, 2 to 3 executions each, launched
   together in one learning period [judgment]. Fewer than 3 concepts
   is a guess; more than 6 starves each of data.
4. Read at the planned size, by the pre-set metric: for prospecting
   the cost per qualified result, not click rate.
5. Log: concept, hook, format, spend, result, verdict, next step.
   A test with no log did not happen.
6. Iterate: keep the concept, change one thing (hook, first three
   seconds, offer line, length). Retire the loser for a quarter.

## Cadence and budget

Starting point: put 10 to 15 per cent of a channel's budget into
tests (up to 20 for a new budget with no history) and the rest into proven
creative [judgment]. Depart upward for a launch, downward for a small account
where one test would eat
the learning budget (the check runs on your text:
`../../scripts/learning-feasibility.mjs`).

Platform limits on volume, read 2026-12-14: Meta advises against high ad
volumes, since the system learns less about each ad and ad set, and says
to combine similar ad sets to combine their learning [S18201]; TikTok
names unreasonable creative volumes among the things that prevent an exit
from the learning phase [S18213]. Neither page gives a number of ads, so
the batch size above stays [judgment].

## Fatigue rules

Fatigue is a rising cost per result with a rising frequency among
people already reached; a falling click rate alone is not enough.
Rule: flag a creative when, over 7 days, frequency rose and cost per
qualified result worsened by more than the weekly noise you measured
in the account (use the account's own last 8 weeks, not a rule of
thumb) [judgment]. Then, in order: refresh the first three seconds,
change the format, change the concept, widen the audience. Trap:
swapping creative at the first dip; most dips are the weekly shape
or a competitor's sale. Ramadan and the shopping festival change
cost for everyone; compare with the account's own prior season.

## Producing volume without lowering the bar

Modular production (one master, many cut-downs and hook swaps) gives
volume; check each cut on a phone, with sound off, in each language the
order chose. Generated or smart-edited assets: label as the client's rules
and the platform require; the generation-specialist pack holds the
method. Needs the owner: paid creative-testing tools. No stock footage or
photos.

## Choosing

- New clinic, no proven angle. Fits: 4 concepts, 2 executions each,
  one audience, cost per booked consultation. Does not fit: 15
  variants of one idea. Near alternative: a bandit: spend drifts to
  the cheap click, not the booking.
- Fashion shop, steady winner 6 weeks old, cost rising. Fits:
  iterate the winner (hook, first three seconds). Does not fit:
  a new concept batch yet. Near alternative: wait: loses the
  season.
- Account with AED 50 a day. Fits: one concept at a time, longer
  reads. Does not fit: a batch; near alternative: pause tests.

[lever]: ../../frameworks/creative-lever.md
[road]: ../../frameworks/testing-roadmap.md
