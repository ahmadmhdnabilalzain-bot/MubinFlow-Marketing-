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

## Status for a new client

Test 1 for the client: to measure in the first real job. Owner: the
marketing analyst. Input: 200 posts from the tested query. Output:
a filled test log row and the verdict.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
