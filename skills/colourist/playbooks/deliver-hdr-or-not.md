# Playbook: deliver HDR or not

## Trigger

A client, brief or platform asks for HDR; a source clip is tagged HDR
or HLG; or a destination shows washed-out or oversaturated colour
after upload.

## Inputs

`rough-cut` (locked), `production-plan` destinations, the probe
output of every source clip and of the master, and the platform table
in [HDR and wide gamut](../frameworks/hdr-and-wide-gamut.md).

## Steps

1. Probe every source and write its primaries, transfer, matrix, range
   and bit depth in a table (tools.md). Done when no clip has an
   unnamed field.
2. Name each destination and look up its row in the platform table.
   Done when each row says verified, or `[unverified]` with the page
   to open.
3. Apply the SDR-only rule below. Done when the pass says "SDR only"
   or "HDR master" with the reason.
4. SDR only: convert every HDR or wide-gamut source once to BT.709
   (hdr-and-wide-gamut, "A phone clip in a generated film"), grade,
   tag BT.709, hand on. Done when the probe of the master names
   BT.709 on all three fields.
5. HDR master: grade a separate HDR timeline in BT.2020 primaries
   with PQ or HLG; the SDR master is a second grade, never the HDR
   file with tags removed. Done when both masters exist and each
   passes its own probe.
6. Measure the HDR file on an HDR display model and the SDR file on
   an SDR model (calibration-and-viewing). Done when `viewer-or-check`
   is filled in for both.
7. Write the decision into the `grade-pass` `look` field in one line.

## Rule: deliver SDR only

Deliver SDR only when any one holds [judgment]:
- No destination in the plan has a verified HDR row.
- Any shot was made by a model (models return SDR).
- No measured check of the file on an HDR display model can run
  before release.
- The brief wants HDR only as a "premium" label. Say the benefit is
  not seen on most phones in feeds and carry on in SDR.
- The deadline leaves no time for a second, SDR grade.

HDR is worth building when the film is shot or filmed in HLG or PQ,
the destination is a verified HDR route (YouTube [S4]), and the
client's screens are known to be HDR. Say the cost: a second grade and
a second check.

## Decision points

- HLG phone clip beside SDR shots: convert once, match the generated
  shots to it, never the reverse.
- A generated shot inside an HDR master: do not "upgrade" it; it sits
  at SDR diffuse white and the master's highlights go unused there.
  If the film mixes camera HDR and generated shots, deliver SDR.
- A platform row is `[unverified]`: deliver SDR and tell the Film
  Editor; do not test an upload that is public.
- Client insists on HDR for a platform with no verified row: prepare
  the master, mark it "to measure in the first real job", and queue a
  private upload test first, run by the pipeline.

## Tone-mapping failures

Detect on the waveform and by probe after the convert; fix by the
cure.
- Grey, flat highlights: the clip was read as SDR and not converted.
  Cure: convert from its real transfer.
- Neon colour, red heavy: BT.2020 read as BT.709. Cure: set the real
  primaries.
- Desaturated highlights: missing mastering data in the clip [S8].
  Cure: balance by hand after one map.
- A tone map applied twice: dark and dull. Cure: undo one.
- Banding in skies after a map: 8-bit intermediate. Cure: map in
  10-bit or higher, dither on export.

## Quality gate

Probe of each master names its space; the table is in the pass; each
master has been measured on its display model; no unverified row
drove a promise to the client.

## Output

A line in `look` of the `grade-pass`: "SDR only, BT.709" or "HDR
master plus SDR master", with the reason and the check. Format: one
line, in the template field.

## Failure modes

- Tagging an SDR master as HDR to look premium [S4].
- Sending an HDR file to a platform with no verified row.
- Grading HDR on an SDR screen.
- One grade for both masters.

## Effort expected

SDR only: ten minutes on top of the grade. HDR master: a second grade
plus a viewing, roughly double the grade time [judgment].

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## HDR and photosensitivity checks

Run these on every HDR master and every film with flashes; levels are
in `../frameworks/hdr-reference-levels.md`, tests in
`../frameworks/photosensitivity-flash-tests.md`.

1. White: scope marker at 75 per cent HLG or 58 per cent PQ (203
   cd/m2); titles and price cards at that level, not at peak. Worked
   case: a card at 90 per cent HLG glares; pull it to 75 and re-read.
2. Skin: each face inside its row of the level table (HLG type 3 to 4:
   45 to 60 per cent); a face above its row on a dark skin is a
   lifted-shadow fault, not a style.
3. Conversion: any 100 to 203 move names its method and gamma.
4. Flash: each strobe or flicker tested on the 20 cd/m2 rule, and on
   the 1/17 contrast rule where the darker image is 160 cd/m2 or more;
   spacing counted in frames at the delivery frame rate (30 fps: 11
   frames, not 10).
5. Duration: flashing over five seconds is listed with a warning.
6. MaxFALL: measured on the active image, bars excluded.
7. Metadata: the AI usage or signing request, if asked, is noted as a
   request (`../library/h3/video-metadata-messages.md`).

## Choosing

- A platform row verified and an HDR master (camera HDR sources): an
  HDR deliverable with metadata and a measured check. Not an SDR
  file tagged HDR.
- A film that mixes camera HDR and generated shots: SDR. Not an
  upgrade of generated shots: they sit at SDR diffuse white.
- A platform row `[unverified]`: SDR, and tell the Film Editor. Not a
  public test upload.
- A client who insists on HDR with no verified row: prepare the master,
  queue a private upload test. Not a promise.
- An HLG phone clip beside SDR shots: convert once and match the others
  to it. Not the reverse.

Traps: a master graded in HDR on an SDR screen; a conversion done
twice.

Reopen if: a platform row is verified or its page changes.
