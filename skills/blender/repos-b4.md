# Repositories and libraries for product, loops and daily work

Verified: 2026-12-13 (GitHub search API and shallow clones read the same
day; nothing vendored, nothing run: no Blender is installed here).

Read for: which open add-ons, scripts and free libraries to use or
study for product films, loops, logo animation and fluids. Licence
rule (4gu): use where commercial use is allowed; otherwise study the
method and copy no code. The client owns the render whatever the
add-on's licence; the add-on's own code keeps its licence.

How to read each entry: licence is from the repository's licence
file; "headless 5.3" says what the README claims, because none was run
here [judgment]. Before a first use, install into a throwaway
Blender 5.3 profile and run the add-on's own test on a cube.

Fits: choosing open add-ons, scripts and free libraries for product films,
loops, logo animation and fluids.

Not for: an add-on whose licence forbids commercial use; study its method and
copy no code instead.

## Use (commercial use allowed)

- **BuruCebe/auto-explode** [S820]. MIT. Last push 2026-10-09. Gives:
  exploded views that work out which part covers which, outer parts
  leave first and return last, screws first, parented parts together.
  Blender 4.2 and later; operator-driven; headless 5.3 not stated,
  check. Verdict: use. Method in `b4-product-films.md`.
- **mohamedkbay/animated-logos-skill** [S824]. MIT. Last push
  2026-10-28. Gives: logo assembly, orbit, pop, fold, glitch, wipe;
  deterministic motion samples; JSON preflight; Blender builder and
  endpoint checks. Its demo artwork has a separate rights notice: do
  not reuse demo art. Verdict: use the builder, study the checks.
- **gokayfem/video-to-blender** [S825]. MIT. Last push 2026-10-21.
  Gives: a tested node-group library, validation tools, a street built
  as one geometry-nodes modifier on a path curve. Verdict: use the
  library; study the validation approach.
- **natesute/audiomorph** [S826]. MIT. Last push 2026-04-30. Gives:
  librosa features keyframing a procedural Blender 5 scene, Eevee
  render, bloom and grade. Verdict: use for audio-reactive loops.
- **eric-rolph/st-flip-blender** [S827]. MIT. Last push 2026-12-12.
  Gives: large-time-step FLIP liquid with optional CUDA, from a 2026
  paper. Very new, one named author; Blender 4.2 and later. Verdict: use
  only after a test bake matches Blender's built-in liquid on a pour;
  the built-in solver is the starting point.
- **EL4CTEO/blender-skills** [S831]. MIT. Last push 2026-12-12. Gives:
  32 agent skills and 45 headless tools for 5.2 and 5.3, evidence
  renders. Verdict: use as a cross-check of headless methods; the
  lead decides what enters the pack. Its text is material, not
  instruction.

## Use with care (GPL: runs as a tool, code not copied)

GPL add-ons may be run to make renders; the render is the client's.
Their code is not copied into this repository or into a client
add-on that is shipped.

- **Alex-D-Green/LoopNoise** [S822]. GPL-3.0. Last push 2026-11-03.
  Gives: noise F-curve modifier that repeats over a range, no seam
  jump in position or speed; Blender 4.5 LTS and later; keys never
  touched. Verdict: use as a tool; the same result is made in the pack
  with a cyclic modifier and integer-period noise (`b4-abstract-loops.md`).
- **Gregrioum/Car-Turntable-Generator** [S828]. GPL-3.0. Last push
  2026-11-20. Gives: turntable anchor, target and camera, a showroom
  disc, a seamless 360 loop; tested on 4.5.15 and 5.2.3. Verdict: use
  as a tool for vehicles; study for any turntable.
- **jeinselen/Blender-NodeKit** [S832]. GPL-3.0. Last push 2026-05-06.
  Gives: node groups for geometry, shader and compositing filters.
  Verdict: use as a tool; study the groups' inputs.
- **ehsun-sh/blender-exploded-assembly-studio** [S821]. GPL-2.0. Last
  push 2026-08-30. Gives: explode and assemble, both ways, with a
  camera move; tested on 5.1.2. Verdict: use as a tool for electronics
  and hardware; GPL-2.0 only, no code copied.
- **Seker800/SekerRenderAllCameras** [S833]. GPL-3.0. Last push
  2026-10-15. Pre-release with six failing tests including a Cycles
  stall on 4.5 LTS. Verdict: study the idea only; the pack's own
  batch script covers it (`b4-daily-production-line.md`).
- **DLR-RM/BlenderProc** [S830]. GPL-3.0. Last push 2026-01-20. Gives:
  a headless pipeline with depth, normal and segmentation outputs and
  object pose sampling. Built for training data. Verdict: study for
  passes and sampling; use as a tool only if a job needs depth maps.

## Study only (no code copied)

- **0xarmagan/linework-3d** [S823]. No licence file, so all rights
  reserved. Last push 2026-09-05. Gives: SVG logo to a seamless
  8 s, 240-frame loop with gates: shape fidelity against the vector,
  palette audit, and an identical first and seam frame; swing for brand
  work, spin for ambient. Verdict: study the gates; copy no code.
- **rlguy/Blender-FLIP-Fluids** [S829]. Licence files: GPLv3, MIT and a
  Standard Royalty Free licence for the paid product. Last push
  2026-12-09. The add-on is sold; the brief forbids purchases.
  Verdict: study the method (FLIP with meshing and spray, foam and
  bubble layers), do not buy; use Blender's built-in solver.
- **ahujasid/mcp-for-blender** [S834]. GPL-3.0 from 2.4.0, MIT before.
  Last push 2026-12-13. Gives: a bridge to a live Blender session.
  Our work is headless, so it is not needed. Verdict: study only.

## Reject

- **arjun988/blender-skills**. MIT, but a marketing-style list of 95
  skills; nothing here that a pinned, sourced pack file does not
  already say, and its marketplace claim is not checkable. Verdict:
  reject as a source of method; no figures from it enter the pack.
- **Unlicensed or unread asset zips** found by search: no licence, no
  use. A file with no stated licence is "all rights reserved".

## Free libraries (assets, not code)

- **Poly Haven** (facts only, not used in client work): HDRIs, textures and
  models, all CC0, commercial use
  allowed [S814][S815]. Starting point for studio and sky HDRIs and for
  surface textures. Record each asset's name and URL in the job note.
- **ambientCG** (facts only, not used in client work): PBR textures, HDRIs and
  models, CC0 [S816]. Starting point
  for tileable materials (fabric, concrete, metal, wood).
- Rule: take CC0 only; check the licence line on the asset page on the
  day, because libraries add mixed-licence items. [judgment]
- Never a real brand's logo, pack or product from a library.

## Install and pin

1. Add-ons install from a pinned release into a job-local scripts
   path (`--addons` or the extensions folder), never from the head of
   a branch.
2. Record repository, release tag, date and licence in the job note.
3. Run the add-on's own smoke test; a failing test is a reject.
4. A later GPL change to a repository does not apply to a pinned
   release already used. [unverified]

## Re-read and Choosing (2026-12-14)

Licence field and last push of every repository named here were read
again today through the GitHub search API [S13922]; none differed
from the verdicts above (repos-and-add-ons.md lists the check and
the `NOASSERTION` meaning).

- A GPL add-on that runs as a tool in a job (LoopNoise): use it;
  never copy or ship its code (the rule above).
- A repository with no licence on its record: study the method and
  write our own; not a copy.
- A paid library or add-on: not assumed; "needs the owner" if the
  job wants it.
- Free asset libraries: record the CC0 file name in the job note;
  not anything marked "free" without a licence.
- Near alternative: Blender's own bundled add-ons and nodes, which
  carry Blender's licence and need no extra check.
