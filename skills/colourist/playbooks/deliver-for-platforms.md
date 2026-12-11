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
  person's check [S4]. Otherwise decline and say why.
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
