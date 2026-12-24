# Playbook: hand off to Nuke, Fusion and After Effects

> Advice only: not a service we sell.
> Nuke and After Effects are not ours and no step waits for a person.
> Kept to read a tool's settings or a returned project.

Verified: 2026-12-10

## Trigger

A shot is held for machine check and the person works in a node tool (Nuke,
Fusion), a layer tool (After Effects), or a tracker (Mocha Pro) that
plugs into them. You cannot run any of these; you write what goes in and
what comes back so the work is repeatable and checkable.

## Choosing the desk tool

- **Nuke** (node graph; Roto and RotoPaint nodes: Roto is shapes only,
  RotoPaint adds paint, for rig removal and dustbusting [S36]): choose
  for multi-pass inputs, clean plates, many shots through one graph, or
  a studio that works in it. Overkill for one social shot.
- **Fusion** (node graph inside DaVinci Resolve [S26]): choose when the
  grade and delivery are in Resolve; keeps the comp beside the cut.
- **After Effects** (layers, expressions, Roto Brush and its AI object
  matte, Content-Aware Fill for removal [S37] [S38]): choose for social
  and brand work, templates the client reuses, titles beside the comp.
  Content-Aware Fill modes: Object (moving objects), Surface, Edge
  blend; Lighting Correction strengths Subtle, Moderate, Strong [S38];
  its result is a fill layer to be checked, never a finished patch.
  Brief the mode, do not leave it to the freelancer: a pole, wire or
  person crossing the shot is a moving object, so brief Object with
  Lighting Correction on (Subtle first, Moderate if the light drifts);
  Surface only for a still area such as a blank wall or floor patch
  [judgment from S38]. Ask for the fill layer to be returned.
- **Mocha Pro**: planar tracking, roto, removal and PowerMesh warp
  tracking; works as a plug-in in After Effects, Nuke (OFX), Fusion
  (OFX) and others, or standalone [S34]. Choose when the track is the
  hard part (a badge on a van door, a screen insert).
- **Blender** compositor: the pack's route for product-in-scene and 3D
  passes ([blender](../../blender/SKILL.md)); headless, so the agent can
  drive it; the one desk tool this agent can run through the engine.

Behaviour of a version of any of these not read is [unverified]; ask the
desk person which version they have.

## What goes in (the package)

1. Plate: sequence, frame range, rate, size, colour space, range, bit
   depth, alpha type; the plate's own metadata untouched.
2. Supplied photographs and artwork by id; Arabic logo lockups as files.
3. The brief ([brief the desk](brief-the-desk.md)) and the accept test.
4. Reference frames: a neighbour shot for light; the first, middle, last
   and hardest frames marked.
5. Project settings stated, not assumed: working space (ACES or
   Rec. 709 display), 16 bit float or 10 bit, frame rate, premultiplied
   or straight ([alpha framework](
   ../frameworks/alpha-colour-and-bit-depth.md)); OCIO config name where
   the studio uses one [S41].
6. Naming: `<client>_<shot>_<task>_v<nn>`, frame padding four digits,
   one folder per shot; versions never overwrite.

## What comes back (the return)

- Rendered sequence or file at the brief's spec, plus the comp or
  project file so it can be re-run (`.nk`, Fusion comp, `.aep`), plus
  the clean plate and the matte as their own passes so each can be
  checked alone.
- A one-page note: tool and version, plug-ins used, any paid or
  AI-based step (an AI matte or fill is a generated fix to be labelled
  and checked), hours, and what is held.
- Source assets carrying Content Credentials listed ([provenance
  framework](../frameworks/content-credentials-handback.md)).

## UAE and agency specifics

- Arabic titles: live text from the type engine in the tool; no model
  letters; a reader of Arabic confirms ([UAE angle](../uae.md)).
- Frames on a phone in sun: deliver the version for the platform bands
  ([platform specs](../../platform-specs/SKILL.md)).
- Freelancers on a Friday or Saturday: state the deadline in UAE time
  (UTC plus 4) and the hour.

## Worked example (Daleel Home Care)

Shot S5, a van door badge tracked over frames 40 to 100. Package: plate
as 1080 x 1920 30 fps sequence, Rec. 709, 10 bit; badge artwork file by
id; tool chosen After Effects with Mocha Pro as plug-in; accept: slip
within 2 px at four frames, grain within 20 per cent. Return: sequence,
`.aep`, tracking data, note "AI object matte not used". The agent runs
[accept returned work](accept-returned-work.md).

## Failure modes

- Handing over an edited master instead of the plate.
- Not stating alpha type: a dark halo returns.
- A return with no project file: nothing can be changed later.

## Files and nodes (see also)

- Nuke's "write ACES compliant EXR" switch locks half float and no
  compression and allows one RGB or RGBA layer only: read
  [OpenEXR files](../frameworks/openexr-compression-and-metadata.md).
- Where the gamut compression goes in the graph:
  [ACES gamut](../frameworks/aces-gamut-compression-in-comp.md).
- Merge operations, filters, After Effects and Blender limits:
  [merge and limits](../frameworks/merge-filters-and-app-limits.md).
