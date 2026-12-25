# Playbook: choose and prove the colour pipeline for a source

Verified: 2026-12-14

## Trigger

A film is to be graded and its footage is not plain Rec. 709: a phone
clip in HLG or log, a cinema camera's log, Blender renders, generated
clips, or a mix. Or a platform shows washed-out or oversaturated
colour after upload (`../../playbooks/deliver-hdr-or-not.md`).

## Inputs

The source files and their probe output (`container-tags.md`), the
deliverables and their destinations (`../../frameworks/masters-and-
spec.md`), the brand colour values (`brand-guidelines`), the engine
choice (`../../frameworks/two-engines.md`), the viewing facts
(`phone-screens-and-peaks.md`).

## Steps

1. Probe every source: pixel format, primaries, transfer, matrix,
   range, bit depth. Done when a table has no unknown cell, or each
   unknown has a named assumption.
2. Identify the camera curve and gamut for each log clip
   (`camera-curves.md`). Done when each log clip has a pair and a grey
   check against the table.
3. List the deliverables: SDR, HDR, cinema, wall, print. Done when
   each has a tag set (`container-tags.md`) and a level limit
   (`delivery-limits.md`).
4. Choose the pipeline, in this order, and write the rejected
   alternatives with one reason each:
   - One source, SDR only, Rec. 709: display-referred route.
   - One log source, SDR only: engine-managed route
     (`resolve-colour-management.md`) or one transform to Rec. 709.
   - Two or more sources, or SDR plus HDR: scene-referred route,
     ACES (`aces-transforms.md`) or Resolve's wide-gamut working space.
   - CG or generated plates mixed with camera: ACES with ACEScg for
     the plates (`aces-transforms.md`).
   Done when the pass names one pipeline and at least two rejected
   ones with reasons.
5. Convert each source once into the working space; do not stack a
   look LUT on an unconverted clip. Done when a grey card or grey
   patch from each source reads the same in the working space.
6. Grade: balance, match, skin, brand colour, look
   (`../../playbooks/match-shots.md`).
7. Output each deliverable by its own transform; for HDR to SDR use a
   tone map (`tonemap-operators.md`) and a trim
   (`dolby-vision-and-hdr-trims.md`). Done when each master has been
   probed again and its tags match step 3.
8. Run the checks: `../../scripts/colour-check.mjs tags` on each
   master's probe, BRNG on each (`delivery-limits.md`), text contrast
   on titles. Done when all pass or each failure has a fix recorded.

## Quality gate

- Every source's probe table is complete, and each assumption is
  named.
- One grey from each source reads within 2 code values of the others
  in the working space (8-bit) [judgment].
- The pass lists the pipeline chosen, two rejected alternatives and
  the reason for each (4gx).
- Tag-check reports no failure on any master.
- Brand colours and skin within their tolerances
  (`../../frameworks/measures-and-tolerances.md`).
- No look LUT stacked on a conversion; no tone map applied twice.

## Output

The `grade-pass` template (`../../templates/grade-pass.md`) with the
"pipeline" field filled: chosen route, rejected routes with reasons,
the source table, the working space, the master tags, and the check
results with the commands run.

## Failure modes

- A phone log clip untagged and read as Rec. 709: flat and wrong;
  tag by hand and prove on a grey (`resolve-colour-management.md`).
- HDR source delivered as SDR with no tone map: highlights clip at
  100 nits (`tonemap-operators.md`).
- ACES version changed mid-series: all grades shift (`aces-
  transforms.md`).
- A conversion applied to a clip and again at export: dark, dull
  (`../../playbooks/deliver-hdr-or-not.md`).
- Full range file delivered to a platform: re-mapped unpredictably
  (`container-tags.md`).

## Choosing

- One Rec. 709 source for SDR: the display-referred route. Not ACES:
  it adds steps and no gain.
- One log source for SDR: an engine-managed route or one transform.
  Not a stack of LUTs.
- Two or more sources, or SDR plus HDR: scene-referred, ACES or a
  wide-gamut working space. Not display-referred: the sources will not
  agree.
- CG or generated plates beside camera footage: ACES with ACEScg for
  the plates. Not their tags taken on trust.
- Always: write the pipeline and two rejected routes in the pass
  ("Rejected alternatives", `../m8/alternatives-rejected.md`).

Traps: a look LUT on an unconverted clip; an unknown tag cell left
unnamed.

Reopen if: a source or a deliverable is added.
