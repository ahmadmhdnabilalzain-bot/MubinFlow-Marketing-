# Playbook: the copy learning log

Verified: 2026-12-13

## Trigger

A test, a campaign or a quarter finishes and results exist. Without a
log, a pack loses what each client learned, and the next writer repeats
the test. Use after every test read ([testing
copy](../../frameworks/testing-copy.md)), and at each monthly report.

## Inputs

The test record (hypothesis, variants, dates, counts), the platform or
analytics numbers, the decision from the test rule
([`scripts/test-decision.mjs`](../../scripts/test-decision.mjs)), and the
original brief.

## Steps

1. Record the test as run: the one variable, the audiences, the dates,
   the numbers per variant and the sample size. Done when another writer
   could rerun it.
2. Record the result honestly: win, loss, inside the noise, or not
   enough data. A result "inside the noise" is a result.
3. Write the lesson as a rule with a scope: "In Arabic-first Meta
   retargeting for Daleel, a price-with-condition headline beat a
   brand headline by 14 clicks per 1,000 (invented) over 21 days." Done when
   the scope names audience, channel, period.
4. Tag the lesson with the lever, frame or method it tests
   ([behavioural levers](behavioural-levers.md),
   [offer frames](offer-and-price-framing.md)).
5. Mark confidence: single test, repeated, or contradicted. One test is
   a hint, not a rule.
6. Say what to do next: adopt, retest in another audience, drop.
7. File it where the next brief will read it first
   ([challenge a brief](challenge-a-brief.md) step 3).

## The log entry

| Field | Content |
|---|---|
| Id and date | CL-2027-014, date read |
| Client and audience | Fictional client, segment, language |
| Variable | The one thing that changed |
| Hypothesis | Written before the test |
| Result | Counts, decision, confidence |
| Lesson | Scoped rule |
| Tags | Lever, frame, channel, language |
| Next | Adopt, retest, drop |

## Reading the log

- Group by tag: three Arabic tests that agree is a pattern; one test is
  a hint.
- Keep losses: they stop repeated bets.
- Retire a lesson when a later, larger test contradicts it.
- Never carry a lesson across clients without saying so; audiences
  differ.

## Quality gate

- Every entry has hypothesis, numbers, decision, scope and next step.
- No lesson states more than the test showed.
- Entries hold no client names in the public repository; use the
  fixture clients or labelled fictional ones.
- The log's tags match the pack's file names, so lessons can be found.

## Failure modes (traps)

- Logging only wins.
- A lesson with no scope ("price framing works").
- Changing two variables and writing one lesson.
- Letting the log grow without a monthly read.

## Choosing

- One test, small client: a single-line entry (variable, result,
  next).
- Programme with many tests: full entries, a monthly summary by tag.
- Results that cannot decide: log as "no decision", say why, and set
  the sample the next test needs.
- Cross-client learning: a pack-level note, stripped of client facts,
  proposed to the Creative Director.

Why not keep it in memory: lessons leave with the writer; a log lets a
new writer start from what is known.

Guidance for marketers, not legal advice; confirm with the regulator or
counsel before acting.
