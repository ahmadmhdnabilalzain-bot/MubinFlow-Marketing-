# Template: video-deliverable

One per finished video or audio piece. Fill every field. Where
something does not apply write "Not applicable:" and why; where it is
not yet known write "Not known:" and how it will be found. A header
line that cannot be filled yet (a sign-off, the client approval or the
release) is left out, and the matter is a row of Open items. Playbook:
[deliver and check a video](../playbooks/deliver-and-check-a-video.md).
Examples follow this block heading for heading.

```
# Video deliverable (`video-deliverable`)

- Client: client name
- Version: v<n>, YYYY-MM-DD
- Author: `graphic-designer`
- Status: draft | in review | changes requested | signed off |
  released | superseded
- Built from: `production-plan` v<n> (required, signed off);
  `copy-deliverable` v<n> (required when the piece carries copy);
  `arabic-brand-sheet` v<n> (required when the piece carries Arabic);
  also `video-brief`, `creative-brief` v<n> where used
- Reviews: `social-media-manager`: agree | change | object, YYYY-MM-DD;
  `arabic-editor`: agree | change | object, YYYY-MM-DD
- Sign-off: `creative-director`, YYYY-MM-DD
- Client approval: name and role, YYYY-MM-DD, where the proof is
  ("Not known:" and when expected until given; the client sees every
  video and audio piece before it goes public)
- Release: who, YYYY-MM-DD, level <n>; add the standing release name
  when one covers it ("Not known:" and when expected until released)

## Summary
- Piece id: the id of the piece's record in the product.
- Job: one line, what was made and where it runs.
- Leading piece: yes or no, as in the production plan.

## Attention case

Why anyone would stop, stay and pass this piece on. Every field is
specific to the piece; a generality fails the review. It promises
no reach.

- Hook, in full: the first line, first frame or first two seconds, as the viewer
  meets it.
- Who stops, and why: who, named; it opens a tension, question, surprise, stake
  or use: which, named.
- Why they stay: what holds them to the end. They take away: the one thing
  remembered.
- Share: the reason to send it on, or "none: <why>". Save: the reason to keep
  it, or "none: <why>". Comment: what they are asked or given to say, or "none:
  <why>".
- Idea from: the finding in the signed research or competitor study (by
  reference). Competitors post: what the named ones post. This is not: that.
- Pattern: one named in the hooks file. Brand asset: the guidelines' asset that
  makes it this client's.

## Files
The delivery sheet: one list item per file, in this order: destination id,
file name, placement, right size, resolution, duration, frame rate,
loudness, file size. File name follows the creative file pattern (client
code, creative id, format, ratio, language, version, for example
`rim_c0142_vid_9x16_ar_v2.mp4`). Right size is the pointer to the
delivery ceilings. Duration is seconds, frame rate frames a second, file
size KB; loudness is integrated LUFS and true peak dBTP as measured on
the export, or "Not applicable:" (no sound).

## Check report
One list item per item of the final check: its number, the input used, the
result, the evidence, and for each fail the action. Result is one of
pass, fail, not checked, viewer confirmed, held for a person, person to
confirm, not applicable. Evidence is a timecode, a measured value, a
frame id or a file name; for not checked it names the missing input, for
not applicable the reason.

## Maker's scores
The scoring sheet of the video-editing pack, scored by the maker. The
recorded score is the creative director's, in the `review-decision`.
- Lines: one list item per line (hook, story, pacing, clarity, picture,
  colour, sound, titles, brand fit, platform fit, technical), each with
  its score from 1 to 10 and its evidence, or "Not scored:" and the
  input missing.
- Total: the sum of the scored lines.

## Rights and assets
- Manifest: one list item per licence, consent or release, by id, with
  its kind, what it covers, its holder and its limits; one for each
  music track, font, stock clip, person, place and client-supplied file.
- AI use: Markdown table, Part | Provider | Model | Step; or "Not
  applicable:" and why. Step is the declared step id.
- Disclosure: Markdown table, Destination id | Disclosure. What each
  destination needs, or "none needed".

## Cost
- Piece record: the id of the piece's record; it holds the ledger.
- Estimate: USD micros, whole number, from the plan.
- Actual: USD micros, or "Not known:" and when it is settled.
- Operator release: the release id when the actual cost passes twice the
  estimate; otherwise "none".

## Still to confirm
Markdown table: Item | Held for | Who. Held for is arabic lettering,
final listen, claim sense or other. Or "Not applicable:" when no item is
held for a person.

## Changelog
Markdown table, one row per version: Version | Date | Change | Asked by.
Asked by is an agent id or a named person with their role.

## Open items
| Item | Owner | Due |
|------|-------|-----|
Risks, unverified items and decisions still open, one row each; owner is
an agent id, `client` or a named person with their role; due is
YYYY-MM-DD or a dash.

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
One row per consumer: `social-media-manager`, `ppc-specialist`,
`crm-email-specialist`, `web-developer`; give the file location; by is
YYYY-MM-DD or a dash.
```
