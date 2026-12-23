# Template: review-decision

Short, dated and actionable. One decision per asset version. It stays
inside the agency; the account manager decides whether and how a
decline is passed to the client. Each field line says what a senior
fills in; write "Not applicable:" and why where a section does not
apply.

```
# Review decision (`review-decision`)

- Client: client name
- Version: v<n>, YYYY-MM-DD
- Author: `creative-director`
- Status: signed off | changes requested
- Built from: `copy-deliverable` v<n>, `design-deliverable` v<n>,
  `video-brief` v<n> or `video-deliverable` v<n>, and `creative-brief` v<n>

## Decision
One of: sign off, sign off with changes, decline. The Status line is
fixed by the platform's word list, so map the decision to it: sign off
= signed off; sign off with changes = signed off, the mechanical
fixes listed under Issues; decline = changes requested. The asset id,
version, placement and language reviewed.

## What works
One specific element that must survive the next round.

## Issues
At most five numbered items, ranked. Each has five labelled lines.
Criterion: brief fit, hierarchy, legibility, craft, voice,
distinctiveness or risk. Reason: one sentence on why it fails.
Evidence: what you saw, with a measurement or a timecode. Change
wanted: the outcome. Check: how you will confirm it.

## Attention review

Required: every decision is on an asset. A piece whose case fails any
field is declined: it goes back with the field that failed. A fail
leaves one choice, `decline`; `sign-off-with-changes` is taken only
when all six fields pass.

- Platform expert read: by `social-media-manager`, or by
  `creative-director` marked "own read" where the social media manager
  made the document; the date (YYYY-MM-DD); the read of the case as
  the platform expert.
- Verdict on each field, pass or fail, each with its reason:
  hook; who stops; why stay; share, save and comment; origin; pattern
  and brand asset.
- Viewer: "report: <sha-256 of the final file>" copied from the host,
  never typed from memory; or "none: <why>", only for a document with
  no rendered file. The host refuses "none" when a final exists.
- On the viewer: a row for each of the three attention questions
  (about after two seconds; first frame stops a scroll; the one thing
  remembered): "stands" or "overrules", with the reason. Without a
  viewer report there are no rows. An overrule does not lift the hold
  a problem found puts on the piece.
- Beside the stated case: the viewer's answers set against the case.

## Rights line
Source log complete (yes or no); anything missing named.

## Cultural line
Reviewer, YYYY-MM-DD and outcome.

## Release scorecard
The scorecard of the review bar, for a piece of media; or "Not
applicable:" and why (a layout reviewed before an export exists).
- Pass mark: see [review bar](../checklists/review-bar.md); it is not
  restated here (R9, 4uc).
- Scores: Markdown table, Score | Weight | Points. The six scores of
  the review bar in its order (hook, arc, brand, copy, proof,
  restraint), each with its fixed weight; Points is a number up to the
  weight, or "Not scored:" and the input missing. The ten areas of the
  quality bar are the checklist behind them and carry no weights here.
- Feeders not scored: each feeder left out and why, or "none".
- Total: the sum of the points, to one decimal; never rounded up.

## Critical failures checked
One list item for each of the eight failures of the bar, in its order:
the failure, checked (yes or no), found (yes or no), evidence (what was
read or measured). Or "Not applicable:" and why.

## Final watch
Markdown table, one row for each of the ten questions of the final
watch: Question | Answer | Timecode | Answered by. Question is its
number; Answer is yes, no or unsure; Answered by is the viewer's
report or an automated reader. A no returns the piece and an unsure holds it. Or
"Not applicable:" and why.

## Open items
| Item | Owner | Due |
|---|---|---|
What the maker must fix and whether re-review is full or limited;
owner an agent id; due YYYY-MM-DD.

## Hand-off
| To | What they do next | By |
|---|---|---|
`copywriter`, `graphic-designer`, `social-media-manager`: what each
does next; YYYY-MM-DD.
```
