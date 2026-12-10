ROLE: WORKER

# Brief: build it in our code (BC-A to BC-E)

Owner (`LEDGER.md` 4dg): every capability the agents rely on must
exist in our own code, not only as a skill text. Where a public tool
does something we need, we build our own version that does the same
thing. A licence is never the reason a capability is missing.

## How to build an equivalent

1. Read the tool's README, documentation, examples and issues, and run
   it if it runs, to learn exactly what it does: inputs, outputs,
   options, limits. List every feature in your report.
2. Write our own implementation from that behaviour. You may read its
   source to understand a method, but never paste, transcribe or
   translate its code: write ours from scratch, in our style.
3. Name the tool as a reference in your package README ("does the
   same job as X; written by us; no code copied").
4. Prove it: tests with stand-ins we make, no paid calls, and where
   Blender or ffmpeg renders something, render a small real proof at
   delivery size and check frames (Gemini through the relay as in
   other briefs, flash model, low resolution, cap USD 1).

Blender runs headless through `bpy` (`pip install bpy` if Blender is
absent); see `packages/studio/three-d/src/blender.ts` for how we call
it today and reuse that pattern. Python scripts we write live beside
the TypeScript that calls them. Rules from `CLAUDE.md`: lines at most
80 characters, files about 300 lines, functions about 30. No 4K unless
asked (4dc). Checks: the full `npm run check` must pass (install with
`pnpm install`; commit lockfile changes only if you add a dependency,
and say so).

## Units

- **BC-A Scripted renders and product geometry.** Package
  `packages/scene-kit` (skeleton exists), folder `src/render/` and its
  tests. The same jobs as DLR-RM/BlenderProc (scripted photoreal
  renders: object loading, camera paths and poses, many views, lights,
  materials, depth and mask passes) and hlorus/CAD_Sketcher (exact
  geometry from dimensions and constraints: a product made from its
  measurements). Deliver: a scene spec (JSON) to render job, product
  turntable and packshot set from a model or from dimensions, masks
  for compositing. Owns `src/index.ts` exports for all units (add the
  BC-B and BC-C lines when the lead says).
- **BC-B Terrain and places.** `packages/scene-kit/src/terrain/` and
  tests. The same jobs as domlysz/BlenderGIS: real elevation from open
  data (for example public terrain tiles), building footprints and
  heights from OpenStreetMap, a satellite or map texture where the
  licence of the data allows, georeferenced placement, a drone path
  over it. Respect each data source's terms and attribution in the
  output's credits. Deliver: a place spec (bounding box) to scene,
  with a flyover render of a UAE stand-in area.
- **BC-C Textures and procedural models.** `packages/scene-kit/src/
  textures/` and tests. The same jobs as carson-katri/dream-textures
  (AI textures: generate a texture or seamless tile from a prompt with
  our best image model through our existing media-gen ports, project
  it onto a model's UVs) and a1studmuffin/SpaceshipGenerator
  (procedural, seeded models from simple rules, here for props, set
  pieces and backgrounds). Tests use stand-in images, no paid call.
- **BC-D Script to storyboard to shots.** New files
  `packages/media-gen/src/storyboard-*.ts` and tests (FM2's
  `film-plan.ts`, `film-chain.ts` and `continuity.ts` exist: build on
  them, do not change their behaviour). The same jobs as
  MemeCalculate/moyin-creator (read its README and features first):
  script to scenes to shots, character and scene references, a shot
  list with camera and duration, batch generation plan, and whatever
  else it does. Deliver: script in, a planned film out that FM2's
  planner accepts.
- **BC-E Prompt craft in code.** New files
  `packages/media-gen/src/prompt-*.ts` and tests. The same jobs as
  Emily2040/seedance-2.0 (read it first: its prompt structures,
  camera and motion vocabulary, multi-shot and reference syntax) and
  the prompt templates in `skills/generation-specialist/` (FM1): a
  prompt builder per model family that turns a shot spec into that
  model's best prompt, with length limits and refusals for unknown
  terms. Also read digitalsamba/agent-video-toolkit and build any part
  of it we lack into `packages/media-gen/src/` or report which
  existing package already does it.

## Report

Push only to `claude/bc-<letter>-<short-name>`; open no pull request.
Time: 150 minutes. Send the lead a report with `send_message`: the
feature list of the tool you matched, which features you built, which
you did not and why, the proof renders and their checks, and the
check results.
