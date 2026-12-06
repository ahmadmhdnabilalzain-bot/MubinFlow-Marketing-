# Template: rough-cut

One per film, written after the `generation-plan` is signed off and its
assets are accepted. Its signature is the picture lock: the grade,
sound and composite passes start from it. Fill every field. Where
something does not apply write "Not applicable:" and why; where it is
not yet known write "Not known:" and how it will be found. A header line
that cannot be filled yet (the sign-off) is left out, and the matter is a
row of Open items. Playbook: [build the rough
cut](../playbooks/build-the-rough-cut.md). Examples follow this block
heading for heading.

```
# Rough cut (`rough-cut`)

- Client: client name
- Version: v<n>, YYYY-MM-DD
- Author: `film-editor`
- Status: draft | in review | changes requested | signed off | superseded
- Built from: `production-plan` v<n> (required, signed off);
  `generation-plan` v<n> (required, signed off, assets accepted);
  also `video-brief`, `copy-deliverable`, `arabic-brand-sheet` v<n>
  where used
- Sign-off: `creative-director`, YYYY-MM-DD

## Summary
- Piece id: the id of the piece's record in the product.
- Job: one line, what is cut and where it will run.
- Story: one sentence, who wants what, what stands in the way, what
  changes.
- Frame rate: the film's rate and size; each clip conformed to it.

## Shots
One list item per shot in order, in the form `id: asset, in, out. why`.
Id is the shot id of the production plan. Asset is the id of the
accepted asset of the generation plan. In and Out are frames of the
source at the film's rate. Why names the take chosen and the reason, the
join into the shot, any speed (percentage and reason), any crop, and
each fault the cut hides or shows, with its frames.

## Structure
- First two seconds: frames 0 to 48, what is seen, said and read; the
  frame chosen as the cover candidate.
- Beats: one list item per beat with its frames and its job (proposition,
  proof, turn); name the turn and what it pays off.
- End: the last frames, what is held, the one call to action.
- Against the leaders: one line, what the five leaders of the field do in
  their first two seconds and what this film does that they do not.
- Sound off: the result of the muted test in a sentence.

## Length
- Seconds: lengthSeconds, to one decimal, and the frame count.
- Plan: the length in the production plan and the difference.

## Rhythm
- Shot lengths: average, longest, shortest, in frames.
- Changes: per 10 seconds, and the longest stretch with no change.
- Words: spoken and read, a second.
- Grid: tempo and phase of the music, and each cut that is on the beat or
  on speech.
- Sound places: each frame that wants a drop, a rise or an effect, for
  the sound pass.

## Timeline
- Reference: the timeline file at this version (the suite's form), and
  the interchange files written from it (OTIO, FCPXML, EDL).
- Lock list: where the frame list of the lock is kept.
- Words on screen: the timing sheet, each line with its hold and frames.

## Draft
- Reference: the review copy with burned timecode (never delivered), the
  draft and the stills at each join, each with its engine and
  `draft: true` where the draft engine made it.

## Changelog
Markdown table, one row per version: Version | Date | Change | Asked by.
Asked by is an agent id or a named person with their role.

## Open items
| Item | Owner | Due |
|------|-------|-----|
Open issues, each one row: a fault that stays, a need that is not
connected, a pass that waits, a decision still open. Owner is an agent
id, `client` or a named person with their role; due is YYYY-MM-DD or a
dash.

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
One row per consumer: `colourist`, `sound-designer`, `compositor` (where
the production plan declares `piece-needs-compositing`),
`quality-reviewer`; give the timeline and the lock list; by is
YYYY-MM-DD or a dash.
```
