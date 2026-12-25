# Template: composite-pass

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead. Gemini never reads Arabic (a cropped caption excepted).

One per generated or filmed piece whose `production-plan` declares
`piece-needs-compositing`, written after the `rough-cut` is signed.
It stays inside the agency and has no signer: your edit pass reads it
into the `video-deliverable`, which is checked and signed there. Fill
every field. Where something does not apply write "Not applicable:" and
why; where it is not yet known write "Not known:" and how it will be
found. A shot with no work is not listed. Playbook: [write the
composite pass](../playbooks/write-the-composite-pass.md). Examples
follow this block heading for heading.

```
# Composite pass (`composite-pass`)

- Client: client name
- Version: v<n>, YYYY-MM-DD
- Author: `film-editor`
- Status: draft | in review | changes requested | signed off |
  superseded
- Built from: `production-plan` v<n> (required, signed off, declares
  piece-needs-compositing); `generation-plan` v<n> (required, signed
  off); `rough-cut` v<n> (required, signed off)

## Shots
One block per shot with work, in the order of the cut. Each block is a
list item named with the shot id of the rough cut, then four lines:
- Work: the kind (cut-out, placement, relight, removal, track, graphic,
  repair, enlarge, frames); the method in one line; the route (bench
  or service) and, for a service, its generation-plan asset id
  and estimate; the measures with their numbers against their targets,
  at the first, middle, last and worst frames.
- Held for machine check: frame ranges and what the blind viewers
  (`viewer-frames`) must read, or "None".
- Before: the reference of the file or frame sheet of the same frames.
- After: the reference of the file or frame sheet of the same frames.

Outcomes:
- Shots in the rough cut: the count.
- Done: count; Held: count; Changed shot: count; Declined: count; No
  work: count. The five add up to the shots in the cut.
- Paid tasks: the asset ids and the sum of their estimates, in USD
  micros, whole number; "None" when there are none.

Labels and records:
- Generated or altered content to label: shot ids and the label the
  Social Media Manager must check.
- Content Credentials: kept or "Not applicable:" and why.
- Source of truth for the product: ids of the supplied photographs.

## Alternatives rejected
One block per shot with work, named with the shot id. Fields, in order:
- Chosen: the route and the one fact that chose it.
- Rejected 1: the nearest route not taken; Why: a fact (a number, a
  limit, a licence line, a client rule); Tried: yes (result) or no.
- Rejected 2: the same.
- Reopen when: what would change the choice (a price, a date, a file).
Where the client's file forces one route, write "Not applicable:" and
say so. Method: [alternatives
rejected](../library/m9/alternatives-rejected.md).

## Open items
| Item | Owner | Due |
|------|-------|-----|
Every held shot, risk and decision still open, one row each; owner is
an agent id, `client` or a named person with their role; due is
YYYY-MM-DD or a dash.

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
One row per recipient, no condition inside a row; `by` is a date
or a dash. `creative-director` is told of the held shots;
`quality-reviewer` reads the composite for the review of the film.
Placing the changed files by shot and frame range is your own edit
pass: an Open item, not a row here.
```
