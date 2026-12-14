# Template: review of an attempt

One review for each attempt of each asset of a signed
`generation-plan`. For a bulk batch, one review with a line per asset
(see "Batch"). It is the record the first-attempt share is read from.

```
# Attempt review

- Client: client name
- Asset: id from the plan; kind; purpose (the shot or picture served)
- Attempt: 1 of <n> | 2 of <n>
- Reviewed: the file or request id, date YYYY-MM-DD
- Author: `quality-reviewer`
- Verdict: accept | refuse | hold (a hold makes no judge call; the
  host's `verdict` is `accept` or `refuse`; a range goes in `note`)

## Inputs used
List each input with what it was: picture; sampled frames (which);
difference scores; shot boundaries; measured sound; timed
transcript; viewer report (which viewer, hash of the file); reference
sheet. Name every input missing as `not checked: <input>`.

## Critical list
One line each: words drawn; anatomy; product against reference;
dress and setting; consent; refused element; shape. Pass or fail with
the place in the frame.

## Accept rows
| Row (as in the plan) | Result | Evidence |
|---|---|---|
One row per `accept` row of the asset. Result: pass, fail or held.
Evidence: the line anyone could check, with a timecode.

## Viewer answers
| Question | Problem found | Sure | Times |
|---|---|---|---|
The questions asked of this asset, copied from the report; "not
asked" where not asked. Never typed from memory.

## Against the references
At the level, below or not judged, for the moment compared, in one
line with the reason.

## Usable range
For film: seconds clean, the beat it must serve, and whether the range
is long enough. Or "Not applicable:" for a picture or sound asset.

## Decision
The verdict and the reason in two lines. For a refusal, the five
parts: row, where, seen, cause, one change; and what to keep; and
what follows a failure of the next attempt (the fall-back by id).

## Count
Attempt number (`attempt`); accepted at first attempt (yes or no);
fault code for the share (`cause`); money spent so far against the
estimate, in AED.

## Held items
Each with the input missing, the owner and what it blocks.

## Batch
Where this review covers several assets: Markdown table, Asset |
Hero or lot | Critical list | Rows reviewed | Verdict, then the
sample size and how it was drawn.
```
