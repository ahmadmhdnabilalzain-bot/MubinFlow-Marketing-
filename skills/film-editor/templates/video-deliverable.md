# Template: video-deliverable

One per finished video or audio piece, made by the film editor after
the `rough-cut` is signed and the passes are back. Fill every field.
Where something does not apply write "Not applicable:" and why; where it
is not yet known write "Not known:" and how it will be found. A header
line that cannot be filled yet (a sign-off, the client approval or the
release) is left out, and the matter is a row of Open items. Playbook:
[deliver the film](../playbooks/deliver-the-film.md). Examples follow
this block heading for heading. The finished piece is described on the
> video sheet that fits it, in
> `docs/standards/video-sheets.md` (4oz); its fields
> are not copied here. UGC is held (4so).

```
# Video deliverable (`video-deliverable`)

- Client: client name
- Version: v<n>, YYYY-MM-DD
- Author: `film-editor`
- Status: draft | in review | changes requested | signed off |
  released | superseded
- Built from: `rough-cut` v<n> (required, signed off); `grade-pass`
  v<n>; `sound-pass` v<n>; `composite-pass` v<n> (where the production
  plan declares compositing); `production-plan` v<n>;
  `copy-deliverable` v<n> (required when the piece carries copy);
  `arabic-brand-sheet` v<n> (required when the piece carries Arabic)
- Reviews: `quality-reviewer`: agree | change | object, YYYY-MM-DD;
  `social-media-manager`: agree | change | object, YYYY-MM-DD;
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

The case is written once, in the `creative-brief`; this document points to
it and adds only its own part. No promise of reach.

- Case of: `creative-brief` v<n> (it is in Built from).
- Copy asset whose hook is shown: the asset id.
- First frame (first two seconds): what is seen and read, in a line.

## Files
The delivery sheet: one list item per file, in this order: destination id,
file name, placement, right size, resolution, duration, frame rate,
loudness, file size. File name follows the creative file pattern (client
code, creative id, format, ratio, language, version). Right size is the
pointer to the delivery ceilings. Duration is seconds, frame rate frames
a second, file size KB; loudness is integrated LUFS and true peak dBTP
as measured on the export, or "Not applicable:" (no sound).

Versions and covers:
Markdown table: Destination id | Cut from | Length | Cover. Cut from
names the master and the frame list; cover names the still and where it
came from (a frame of the film or an asset of the generation plan).

## Check report
One list item per item of the final check and of the final film audit:
its number, the input used, the result, the evidence, and for each fail
the action. Result is one of pass, fail, not checked, viewer confirmed,
held for machine check, automated check, not applicable. Evidence is a
timecode, a measured value, a frame id or a file name; for not checked it
names the missing input, for not applicable the reason.
`viewer confirmed` means the video note reported it with frame ids;
no person is asked and no frames go to Claude.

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
- Smart-tool use: Markdown table, Part | Provider | Model | Step; or "Not
  applicable:" and why. Step is the declared step id.
- Disclosure: Markdown table, Destination id | Disclosure. What each
  destination needs, or "none needed". Content Credentials are kept.

## Cost
- Piece record: the id of the piece's record; it holds the ledger.
- Estimate: USD micros, whole number, from the plan.
- Actual: USD micros, or "Not known:" and when it is settled.
- Operator release: the release id when the actual cost passes twice the
  estimate; otherwise "none".

## Still to confirm
Markdown table: Item | Held for | Who. Held for is arabic lettering,
claim sense or other. Sound nobody heard is `not checked`, not held.
Or "Not applicable:" when no item is held for machine check.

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

## Choosing the depth of a deliverable

- **One row per version** (destination, language, shape, file, frames,
  hash) fits every film with more than one destination; one row fits a
  single destination.
- **A hash only from a render made in this session**; otherwise the cell
  reads `not computed: no render in this session`.
- **A draft is never the delivered file**: mark `draft: true` and keep it
  out of the hand-off to real people.
