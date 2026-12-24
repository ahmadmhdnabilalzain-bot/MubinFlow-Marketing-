# Playbook: deliver for platforms

## Trigger

The grade is done and the film goes to the Film Editor for the
`video-deliverable`; or a platform shows a colour shift.

## Inputs

`grade-pass` (draft), `production-plan` destinations, platform-specs
for each placement, the master's probe output.

## Steps

1. List the destinations and their ceilings (platform-specs). Done
   when each has a row.
2. Check levels: peak at or under 94 per cent, floor 2 to 5 per cent,
   clipped share at most 1 per cent [S2].
3. Check tags: SDR is BT.709 primaries, transfer and matrix, limited
   range [S3]. Probe the file. Done when the probe names all three.
4. Check for the re-encode (platform-re-encoding): grain, gradients,
   thin saturated edges.
5. Check two lifts and two brightnesses on phone and laptop models;
   mark `viewer-or-check`.
6. Pass the graded master and its note to the Film Editor. Do not
   produce per-platform grades; the editor exports per platform.
7. If a platform shows a shift, diagnose in order: tags, range,
   export setting, then the grade (colour-pipeline).

## Decision points

- Destination wants HDR: only with an HDR master, metadata and a
  measured check on an HDR display model [S4] [judgment]. Otherwise
  decline and say why. No person checks it.
- Safe area covers a key colour (a brand bar under a caption): ask the
  Film Editor to move it, not the grade.
- Two destinations disagree (a web hero and a phone short): one grade;
  they differ in export only.

## Quality gate

Levels and tags verified by probe; phone view at two brightnesses
checked; note to the Film Editor lists any limit the grade accepted.

## Output

A line in `look` stating the delivery space and checks; the master
note for `video-deliverable`.

## Failure modes

- Trusting the platform to guess the space [S3].
- A second grade made for one platform and forgotten.
- Delivering a master with full-range levels tagged limited.

## Effort

20 minutes per film.

## Settings and numbers to check (read 2026-12-14)

Platform settings the Film Editor exports with, so the grade is not
blamed for them (YouTube's own page [S13001]; take the other
platforms from the platform-specs pack):

- MP4, H.264 High Profile, 4:2:0, closed GOP, fast start, no edit
  lists; BT.709 tags; limited range. A full-range file is converted to
  limited by YouTube, so deliver limited.
- SDR 1080p at 24 to 30 frames a second: recommended 8 Mbps; 60 frames
  a second 12 Mbps. HDR 1080p: 10 Mbps.
- Probe: the master names primaries, transfer, matrix and range in
  one line. Starting point: write that line in the note.
- EBU R 103's total range for 8-bit is 1 to 254; preferred 5 to 246
  [S13002]. A broadcast channel's own sheet wins when it has one.

Rule: the grade note gives levels (peak, floor, clipped share) and
tags; the export settings are the Film Editor's. If a shift appears,
change one thing at a time in the order: tag, range, bitrate, grade.

## Choosing

- One film to web and phones: one graded master, several exports. Not
  one grade per platform: they drift apart in the archive.
- A TV spot with a channel sheet: the sheet's limits and R 103, then
  the file. Not the social ceiling: it is stricter on peaks and looser
  on range.
- A client who sees "a different colour" on one phone: diagnose by the
  order above on that phone's player. Not a regrade.
- A deliberately dark or flat film: test the stored copy at the
  recommended bitrate and say what survived. Not the master alone.

Traps: judging the grade on the master but the platform on a stored
720p; a master with a wrong range flag that every platform treats
differently.

Reopen if: the destination list changes or a platform page changes.
