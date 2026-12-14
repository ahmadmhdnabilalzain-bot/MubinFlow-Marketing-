# Record sheet

Read when logging a sentiment test, a re-test or a weekly spot check.
Fields marked "to measure in the first real job" stay empty until a
real client run; do not fill them with guesses.

## Post sheet (one row per post, one file per test)

Columns, in order:

- post_id: running number, not the platform's id.
- date: day posted.
- source: platform or news site.
- stratum: dialect, msa, arabizi, english, short.
- text: the post as saved, private names replaced by "[person]".
- reader_a, reader_b: class from the guide.
- flags: sarcasm, mixed, religious-phrase, code-switch.
- reference: settled class.
- tool_label: the tool's class, or "none".
- model_label: a model's class, if tested.
- note: why the miss, for misses only.

## Test log (one row per test)

- test_id and date.
- tool or model, version, settings, prompt id.
- query version and sources.
- kappa between readers.
- n by class and by stratum.
- accuracy, macro-F1, negative recall, interval.
- verdict: pass, conditional, fail.
- decision and owner: who uses the figure and how.
- next test date.

## Weekly spot check log

- week; 20 post ids; wrong count; action (none or trigger re-test).

## Columns that earn their place

- stratum and flags make the per-stratum figure possible; without
  them the sheet only gives an average that hides the dialect gap.
- reader_a and reader_b are kept separately so kappa [S14700] can be
  recomputed after a rule change; do not overwrite them with the
  settled class.
- The query version and the guide version go in the test log; a
  figure with no version cannot be compared with the next test.

## Traps

- Saving raw posts that name private people: replace names before the
  sheet leaves the working folder ([privacy](privacy-and-terms.md)).
- Re-using the post sheet of one client for another: the strata and
  the vocabulary differ; the test is per query and per client.
- Logging the verdict without the interval: with 200 posts the
  interval is wide, and a pass line is read against its lower end.
- Keeping the sheet after the contract period: delete the texts and
  keep the counts.

## Choosing

- A one-off tool check: the post sheet and one test-log row. Not the
  weekly log.
- A tool used every week in a report: add the weekly spot check of
  20 posts; a second wrong count in two weeks triggers a re-test.
- More than two readers or missing labels: add a reader column per
  reader and compute Krippendorff's alpha [S14701]; kappa needs two.
- A client who may audit the work: keep the guide version, the rule
  change log and the sheet together. Not a screenshot of the result.

## Status for a new client

Test 1 for the client: to measure in the first real job. Owner: the
marketing analyst. Input: 200 posts from the tested query. Output:
a filled test log row and the verdict.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
