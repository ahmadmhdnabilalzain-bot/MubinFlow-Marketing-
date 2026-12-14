# Characters: rigs, skinning, faces and shape keys

Read: 2026-12-13 from the Blender 5.3 manual; read again in full 2026-12-14.
Re-run on bpy 5.3.1 that day: enabling Rigify with `default_set=True`, the
human meta-rig (1.58 x 0.29 x 1.98 m), generation in 5.3 s to give a `rig`
with 706 bones, 160 deforming, a DEF collection and 220 `WGT-` widgets in
`WGTS_rig`, a second generation giving 706 bones with the meta-rig kept, the
pose library and vertex group operators named below, and the IK solver mode
(default ANIMATION, other SIMULATION); all matched the numbers here. The
lattice, driver, timing and 242,000-vertex memory runs were not repeated.
Rigify pages (S700, S701, S703), skinning (S706), shape keys (S707, S708),
the pose library (S709), IK (S710) and drivers (S711) were re-read; S735,
S757 to S759 are Blender Studio blog pages, so their habits are study only.
Steps marked [S755] were run with the bpy 5.3.1 module on 2026-12-13; steps
marked [unverified] were not run.

Read for: giving an invented character a rig a script can animate:
Rigify and its alternatives, skinning, a face for talking, correctives
and a pose library. Basic constraints and keyframe API are in
[three-d-animation-rigging.md](../../three-d-animation-rigging.md); the mesh
in [character-modelling-retopo.md](character-modelling-retopo.md).

## Choosing

- A human or animal that walks: fits Rigify; does not fit a lattice rig,
  because it has no legs to plant.
- A ball or bean mascot that hops: fits lattice plus shape keys; does not fit
  Rigify, because 700 bones serve nothing here.
- A presenter bust that talks: fits head bone, jaw and shape keys; does not
  fit a body rig, because no body shows.
- A character for game export: fits Rigify then GameRig; does not fit plain
  Rigify, because it lacks game-friendly deform bones.

In the job note say why the chosen method fits this brief and why
the near alternatives do not (LEDGER 4gx). Where none fits, say so.

## Methods at a glance

- **Rigify rig.** Decision rule: pick it for any walking body. Starting point:
  generate from the human meta-rig and keep the meta-rig [S701]. Depart when:
  the character is a ball or a bust. Trap: deleting the meta-rig [S701].
- **Lattice and shape keys.** Decision rule: pick it for a mascot that
  squashes and speaks. Starting point: one lattice, shape keys for the face.
  Depart when: the character walks or climbs. Trap: parts that do not share
  the lattice float off [S755].
- **Automatic weights.** Decision rule: pick it for the first pass. Starting
  point: parent with automatic weights, then normalise and mirror [S706].
  Depart when: the mesh is open or the scale is not applied. Trap: trusting it
  without a pose test.
- **Shape-key face.** Decision rule: pick it for talking and expression.
  Starting point: nine viseme keys plus emotion keys [S707]. Depart when: eyes
  and brows must be aimed live. Trap: editing topology after the keys [S708].
- **IK on limbs.** Decision rule: pick it for planted feet and hands. Starting
  point: default Animation mode [S710]. Depart when: a limb must lag its
  target. Trap: Simulation mode lags on frame 1 [S710].

## Choose the rig

Decision rule: the rig must be as simple as the animation that will
use it, and generated rather than hand-built unless it is unusual.

- Biped, quadruped, cat, wolf, horse, shark: Rigify meta-rig [S701];
  built in, FK and IK, stretchy limbs.
- Game or real-time export: Rigify, then the GameRig add-on [S738],
  which adds game-friendly deform bones.
- Non-standard (tentacles, extra arms): Rigify with a feature set
  [S702]; modular parts.
- Mascot with a ball body: a lattice or few bones plus shape keys;
  the studio uses a lattice for quick posing [S735].
- Presenter bust: head bone, jaw, eyes and shape keys; no body to rig.
- Nothing fits: a hand rig with IK, copy-transform and drivers. Last
  resort.

Starting point: Rigify for any body that walks; the lattice rig for a ball.
- Depart from Rigify when a shot needs only a head turn or a wave;
  a three-bone rig and a shape key are faster and cannot break.
- Lattice squash and stretch, run on 5.3.1 [S755]: one lattice
  (2 x 2 x 3 points) with a Lattice modifier on the body, scale keyed
  on the lattice, gave a clean hop with squash on landing. Trap: eyes
  parented to the body did not follow the lattice and floated off the
  squashed body; give every part the same Lattice modifier.
- Paid auto-riggers are out: no purchase is made for a job.

## Rigify, step by step

1. Add a meta-rig: Add > Armature, Basic Human, Human, Cat, Wolf,
   Horse, Shark or Basic Quadruped [S701].
2. Match bones to the mesh in Pose Mode (then Apply Pose As Rest
   Pose) or Edit Mode [S701]. Keep legs and spine straight in the
   front view and give knees and elbows a slight bend [S701].
3. Remove the face bones if shape keys will drive the face; they are
   almost useless then [S701].
4. Generate Rig. It takes seconds to a minute [S701].
5. Bind the mesh to the DEF bone collection with automatic weights
   [S701]. With the legacy face, eyes and teeth do not deform and
   bind by Child Of [S701]; the modular face makes deform bones for the
   eyeball and iris [S703].

Facts that bite:
- Rigify only makes the controls; it never skins the mesh [S700].
- A generated rig works without the add-on [S700]. Yet keep the
  meta-rig: deleting it blocks later fixes and updates [S701].
- Regenerating overwrites the rig and keeps your modifiers and
  constraints where possible, if both rig and meta-rig are visible
  [S701].
- Legacy face rigs can be upgraded, but old animation will not fit
  the new controls [S701].
- Headless, run on 5.3.1 [S755]: enable the add-on with
  `addon_utils.enable('rigify', default_set=True, persistent=False)`;
  without `default_set=True` it did not register (a KeyError on its
  preferences). Then `bpy.ops.object.armature_human_metarig_add()` and,
  with the meta-rig active, `bpy.ops.pose.rigify_generate()`.
  Measured [S755]: the human meta-rig was 1.58 x 0.29 x 1.98 m; the
  generated `rig` had 706 bones, 160 of them deforming, a DEF bone
  collection, and 220 `WGT-` widget objects in a `WGTS_rig` collection
  (exclude it from the render view layer [judgment]). Generating a
  second time gave 706 bones again and the meta-rig stayed.

## Skin the mesh

- Parent to a bone never deforms; the Armature modifier does
  [S705]. Use Armature Deform with Automatic Weights (bone heat)
  for the first pass [S706].
- Automatic weights can leave parts that do not follow; then paint
  weights by hand [S706]. Always test with a pose set: arms up, arms
  forward, squat, head turn, jaw open.
- Starting point workflow [judgment]: auto weights, then Normalize All,
  mirror the vertex groups, limit to 4 influences for game export,
  fix the shoulder, hip and neck by paint, test again.
- Headless, run on 5.3.1 [S755]: select the mesh, then the rig (the
  rig active), and call `bpy.ops.object.parent_set(
  type='ARMATURE_AUTO')`. A 24-segment cylinder body got 160
  vertex groups, one per deforming bone, and an Armature modifier.
- Clean-up operators exist on 5.3.1 [S755]: `vertex_group_normalize_all`,
  `vertex_group_limit_total`, `vertex_group_mirror`, `vertex_group_smooth`
  and `vertex_group_clean` (all under `bpy.ops.object`).
- Trap: scale not applied, or open edges in the mesh. Fix the mesh,
  then skin again; do not paint around bad geometry.
- Corrective shapes: when a joint pinches, add a shape key and a
  driver on the bone angle [S711][S707]. Drivers link one property to
  another [S711]. Run on 5.3.1 [S755]: `kb.driver_add('value')` with a
  Transforms variable on a bone (`ROT_X`, `LOCAL_SPACE`) and the
  expression `max(0, ang) / 1.5` gave a key value of 0.5 for a
  bone turned 0.75 radian.

## IK, FK and the first frames

- Use IK on feet and hands that must stay planted; FK for swing and
  follow-through [judgment].
- The IK solver's `rig.pose.ik_solver = 'ITASC'` has `ik_param.mode`
  `ANIMATION` (the default) or `SIMULATION` [S755]. The IK solver in
  Simulation mode estimates target speed and takes a
  few frames to reach the target at the start [S710]. For a render
  that starts on frame 1, either use Animation mode, or pre-roll
  the scene; a first-frame lag looks like a pop in the cut.
- The default mode follows the target at once; keep it unless limbs
  must lag [S710].

## The face

Decision rule: use shape keys for talking and expression in marketing
films; use bones only for a character whose eyes and brows must be
aimed live.

- Shape keys (morph targets) are the tool for expressions and
  phonemes [S707]. Relative keys blend; absolute keys play in
  sequence [S707].
- Make topology final first; vertices cannot be added to a key
  afterwards [S708].
- Make a complex pose (anger), then split it into parts with a
  vertex group and New Shape from Mix [S708]. This avoids double
  effects when keys are mixed [S708].
- Values beyond 0 to 1 extrapolate and may invert the shape [S707].
  Clamp slider ranges to 0 to 1 for viseme keys.
- Rigify's modular face has eyelid chains and a tongue [S703][S704],
  built on a skin system of B-Bone chains [S704]. Use it when the
  brief needs eye aim and cheek control.
- Name the keys by viseme (see
  [character-lipsync.md](character-lipsync.md)) and by emotion, so
  a script can find them without index guessing.
- Interop (names like ARKit's 52 blendshapes) is only needed if a
  phone face capture feeds the rig [unverified].

## What the studios do

- Blender Studio rigs Sprite Fright with CloudRig on top of Rigify:
  stretch controls for rubber-hose limbs, quick selection sets, teeth
  that follow the mouth, squash controls for faces and lattices; the
  model is set to subdivide before rigging and bones follow a naming
  convention [S757]. Its licence file could not be read (rate limit),
  so it is study only (see [repos-b3.md](repos-b3.md)).
- Recent studio faces mix bones, corrective shape keys and extra
  deformers; control bones can drive shape keys through drivers, and
  shape keys are split by weights from a temporary armature that gets
  the first 85 per cent [S758]. Shape keys slow sculpting [S758].
- Eyelids went back to bendy bones after expression tests [S759]. A
  face can deform faster than the design wants [S757]; test the
  extremes early [judgment].
- Decision rule: choose by who animates. Animators want few, named,
  mirrored controls; a rig with 700 bones is for a hero, not a mascot
  [judgment].

## Pose library

A pose asset is a one-frame action marked as an asset; poses live in
catalogues and one can hold slots for several armatures [S709]. Keep
one library per character: hand shapes, expressions, standing and
sitting poses. A script can then call a named pose rather than a
set of numbers. On 5.3.1 `bpy.ops.poselib` offers apply_pose_asset,
blend_pose_asset, create_pose_asset, copy_as_asset, paste_asset,
pose_asset_select_bones, restore_previous_action, asset_modify and
asset_delete [S755].

## Headless rules

- No UI script: drive pose bones directly (`pose.bones[name]
  .rotation_quaternion`, with `rotation_mode = 'QUATERNION'`) and key
  them with `keyframe_insert`; two keys on one bone gave 4 curves in a
  slot named `OBrig` [S755]. Rigify's rig-UI panels are not needed to
  render.
- Actions use slots and layers in 5.x; see
  [three-d-animation-rigging.md](../../three-d-animation-rigging.md).
- Save the rigged file; open it in a fresh headless session and
  render frame 1 and frame 50 before any long job.

## Cost

Rig evaluation is CPU work per frame (bones, drivers, modifiers).
Measured on 5.3.1 [S755]: an 11,648-vertex body on the 160-bone
Rigify deform set with 40 shape keys took 0.004 seconds a frame to
evaluate on this machine's processor (48 frames in 0.2 seconds), and
automatic weights for it took 4.4 seconds. That is light beside the
render itself; a 242,000-vertex body used 5.7 GB of memory in the
weights step and was stopped, so weight a low-poly proxy first
[judgment]. Drivers that read many bones,
or cloth and hair on top of the rig, are what slow it. Pose the
slowest frame and time it, as in
[render-engines-and-cost.md](../../render-engines-and-cost.md).

## FFmpeg finish

Render the character on a transparent or flat background as PNG
or EXR; place it over a plate or a generated background with
FFmpeg `overlay`, then grade. See
[tool-ffmpeg-assembly.md](../../../motion-design/tool-ffmpeg-assembly.md)
and [three-d-compositor-handoffs.md](../../three-d-compositor-handoffs.md).

## Failure modes

- Elbow bends the wrong way: the meta-rig elbow had no slight bend
  [S701].
- Rig breaks on upgrade: the meta-rig was deleted [S701].
- Face pops on frame 1: IK or physics in Simulation mode [S710].
- Mouth shapes double up: unsplit complex shape keys [S708].

## Quality gate

The pose set renders with no pinching; every shape key named;
meta-rig kept beside the rig; rig opened and rendered in a fresh
headless session; licence and credit line for any borrowed rig.
