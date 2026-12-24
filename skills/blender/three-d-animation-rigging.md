# Animation and rigging: keyframes, curves, constraints, rigs

Verified: 2026-12-10 (bpy 5.3.1, run headless).

Read for: animating a product, a camera or a light from a script,
reading and shaping the curves, constraining one object to another,
and building a small rig. Motion rules for marketing (turntable speed,
loops) are in three-d-marketing.md; motion graphics timing numbers are
in [motion-design](../motion-design/SKILL.md).

Fits: animating a product, a camera or a light from a script, shaping curves,
constraining one object to another and building a small rig.

Not for: marketing motion rules such as turntable speed and loops (three-d-
marketing.md) or motion graphics timing (motion-design).

## Actions are layered in 5.x

- `action.fcurves` no longer exists. The legacy action API was removed
  in 5.0; the replacement from 4.4 is slots, layers, strips and
  channelbags [S55]. On 5.3.1 `hasattr(action, 'fcurves')` is false
  and `action.layers`, `action.slots` exist [S40].
- Find a curve this way: `action.layers[0].strips[0].channelbag(
  action.slots[0]).fcurves`. Keyframing through `keyframe_insert`
  still works and creates all of it [S40].
- A new curve in a script: `channelbag.fcurves.new(path, index=...)`,
  or `ensure(...)` to get one that may exist [S55].
- Port old code: every `action.fcurves.find(...)` becomes
  `channelbag.fcurves.find(...)` [S55].

## Script: keyframes, curves, a camera on a path

Results when run [S40]:
- The turn curve read 0.0 at frame 1, 3.11 at 50 and 6.283 (360
  degrees) at 100. Frame 50 is not 3.14: with linear interpolation
  from frame 1 to 100 it sits at 49 of 99 steps.
- A camera on a path with its own location at (0, 0, 0) read
  (-3.0, -3.0, 1.0), (-0.05, -4.0, 1.5) and (3.0, -3.0, 1.0) at frames
  1, 50 and 100. With the camera's own location left at (3, -3, 2)
  it read (2.95, -7.0, 3.5) at frame 50: **Follow Path adds the path
  to the object's own location**, so zero it.

```python
import bpy, math
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.fps, sc.frame_start, sc.frame_end = 30, 1, 100
prod = bpy.data.objects.new('prod', bpy.data.meshes.new('m'))
sc.collection.objects.link(prod)
# keyframes: a push-in with ease, and one full turn
prod.location = (0, 0, 0)
prod.keyframe_insert('location', frame=1)
prod.location = (1, 0, .2)
prod.keyframe_insert('location', frame=50)
prod.rotation_euler = (0, 0, 0)
prod.keyframe_insert('rotation_euler', frame=1)
prod.rotation_euler = (0, 0, math.radians(360))
prod.keyframe_insert('rotation_euler', frame=100)
# 5.x actions are layered: fcurves live in a channelbag, not the action
act = prod.animation_data.action
assert not hasattr(act, 'fcurves')
bag = act.layers[0].strips[0].channelbag(act.slots[0])
for fc in bag.fcurves:
    for kp in fc.keyframe_points:
        kp.interpolation = 'BEZIER'
        kp.handle_left_type = kp.handle_right_type = 'AUTO_CLAMPED'
turn = next(f for f in bag.fcurves
            if f.data_path == 'rotation_euler' and f.array_index == 2)
for kp in turn.keyframe_points:
    kp.interpolation = 'LINEAR'          # constant speed for a loop
print('turn at 1/50/100:',
      [round(turn.evaluate(f), 3) for f in (1, 50, 100)])
# camera on a path: zero its own location, or the path offsets from it
curve = bpy.data.curves.new('path', 'CURVE')
curve.dimensions, curve.path_duration = '3D', 100
sp = curve.splines.new('BEZIER')
sp.bezier_points.add(2)
for bp, co in zip(sp.bezier_points, [(-3, -3, 1), (0, -4, 1.5), (3, -3, 1)]):
    bp.co = co
    bp.handle_left_type = bp.handle_right_type = 'AUTO'
path = bpy.data.objects.new('path', curve)
sc.collection.objects.link(path)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('c'))
sc.collection.objects.link(cam)
cam.location = (0, 0, 0)                 # not (3, -3, 2): it would add
fp = cam.constraints.new('FOLLOW_PATH')
fp.target, fp.use_curve_follow = path, False
curve.eval_time = 0
curve.keyframe_insert('eval_time', frame=1)
curve.eval_time = 100
curve.keyframe_insert('eval_time', frame=100)
tt = cam.constraints.new('TRACK_TO')
tt.target, tt.track_axis, tt.up_axis = prod, 'TRACK_NEGATIVE_Z', 'UP_Y'
for f in (1, 50, 100):
    sc.frame_set(f)
    ev = cam.evaluated_get(bpy.context.evaluated_depsgraph_get())
    print('frame', f, 'camera at',
          tuple(round(v, 2) for v in ev.matrix_world.translation))
```

## What the script teaches

- **Interpolation names** on a keyframe: CONSTANT, LINEAR, BEZIER,
  SINE, QUAD, CUBIC, QUART, QUINT, EXPO, CIRC, BACK, BOUNCE,
  ELASTIC; easing: AUTO, EASE_IN, EASE_OUT, EASE_IN_OUT [S40].
- **Handles**: set AUTO_CLAMPED so a curve never overshoots its keys;
  free handles on a product move make it wobble past its stop.
  [judgment]
- **Constant speed**: LINEAR on a loop; BEZIER ease on a move that
  starts and ends at rest.
- **Seamless loop**: key 360 degrees on the frame after the last
  rendered frame (frame 101 for a 100-frame loop) and render 1 to 100,
  so the first frame is not shown twice. [judgment]
- **F-curve modifiers** (types on 5.3.1): GENERATOR, FNGENERATOR,
  ENVELOPE, CYCLES, NOISE, LIMITS, STEPPED, SMOOTH [S40]. Use CYCLES
  for a repeat, NOISE for a handheld camera (small amplitude, one
  curve per axis), STEPPED only for held switches, never
  to hold each pose for two frames (5ai). [judgment]
- **Drivers**: `driver_add('scale', 0)` with a scripted expression such
  as `1 + frame/100` ties a property to the frame [S40]. Python
  drivers do not run unless autoexec is on, so prefer keyframes or a
  geometry-nodes input for work that must survive an untrusted run
  (python-headless.md).
- **Frame maths**: frames = seconds x fps; at 30 fps one second is 30
  frames. A 3 to 6% camera push over 5 seconds adds life (three-d-
  marketing.md).

## Constraints

Types on 5.3.1 [S40]: COPY_LOCATION, COPY_ROTATION, COPY_SCALE,
COPY_TRANSFORMS, LIMIT_DISTANCE, LIMIT_LOCATION, LIMIT_ROTATION,
LIMIT_SCALE, MAINTAIN_VOLUME, TRANSFORM, CLAMP_TO, DAMPED_TRACK, IK,
LOCKED_TRACK, SPLINE_IK, STRETCH_TO, TRACK_TO, ACTION, ARMATURE,
CHILD_OF, FLOOR, FOLLOW_PATH, GEOMETRY_ATTRIBUTE, PIVOT, SHRINKWRAP,
and the tracker ones (CAMERA_SOLVER, FOLLOW_TRACK, OBJECT_SOLVER).

- **Track To** a target with track axis -Z and up axis Y keeps a
  camera or light aimed at the product while either moves [S40].
- **Follow Path** needs the path's `path_duration` and an animated
  `eval_time`; the camera then rides the spline.
- **Floor** keeps a prop above the ground; **Shrinkwrap** sticks a
  label strip to a surface; **Child Of** passes a prop from one parent
  to another mid-shot (set the inverse matrix when parenting).
  [judgment]
- Evaluate constrained transforms from the **evaluated** object
  (`evaluated_get(depsgraph).matrix_world`), not `.location`, which
  holds the unconstrained value [S40].

## Rigging basics

Results when run [S40]:
- A two-bone chain with an IK constraint and a reachable target put
  the tip at (0.5, 0.0, 1.6), on the target.
- An unreachable target left the tip short: with a 2 m chain and a target
  2.06 m away the tip stopped at (0.49, 0.0, 1.94).
- Automatic weights from `parent_set(type='ARMATURE_AUTO')` ran in the
  module and created a vertex group per deforming bone. Before the
  bone was marked non-deforming it also made a group for the IK
  target; with `use_deform = False` the groups were just upper and
  lower [S40].
- A shape key named 'fat' at value 0.5 was created beside the basis.

```python
import bpy, bmesh
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
arm = bpy.data.armatures.new('rig')
rig = bpy.data.objects.new('rig', arm)
sc.collection.objects.link(rig)
bpy.context.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode='EDIT')         # works in the module
up = arm.edit_bones.new('upper')
up.head, up.tail = (0, 0, 0), (0, 0, 1)
lo = arm.edit_bones.new('lower')
lo.head, lo.tail, lo.parent, lo.use_connect = (0, 0, 1), (0, 0, 2), up, True
tgt = arm.edit_bones.new('target')
tgt.head, tgt.tail = (.5, 0, 1.6), (.5, 0, 1.9)
tgt.use_deform = False                      # a control, not skin
bpy.ops.object.mode_set(mode='OBJECT')
ik = rig.pose.bones['lower'].constraints.new('IK')
ik.target, ik.subtarget, ik.chain_count = rig, 'target', 2
sc.frame_set(1)
ev = rig.evaluated_get(bpy.context.evaluated_depsgraph_get())
print('tip with IK', tuple(round(v, 2) for v in ev.pose.bones['lower'].tail))
# a skinned tube: automatic weights from the armature
bm = bmesh.new()
bmesh.ops.create_cone(bm, cap_ends=True, segments=16, radius1=.1,
                      radius2=.1, depth=2)
bmesh.ops.translate(bm, vec=(0, 0, 1), verts=bm.verts)
me = bpy.data.meshes.new('tube')
bm.to_mesh(me)
bm.free()
tube = bpy.data.objects.new('tube', me)
sc.collection.objects.link(tube)
for o in bpy.context.view_layer.objects:
    o.select_set(False)
tube.select_set(True)
rig.select_set(True)
bpy.context.view_layer.objects.active = rig  # parent last
bpy.ops.object.parent_set(type='ARMATURE_AUTO')
print('weights:', [g.name for g in tube.vertex_groups])
print('modifiers:', [m.type for m in tube.modifiers])
# a shape key (blend shape) for a squash
tube.shape_key_add(name='Basis')
sk = tube.shape_key_add(name='fat')
for d in sk.data:
    d.co.x *= 1.5
sk.value = .5
print('shape keys:', [k.name for k in me.shape_keys.key_blocks])
```

- `bpy.ops.object.mode_set` and `parent_set` ran headless once an
  object was active and selected through the view layer; part of
  this pack warns that many operators fail without a window, so wrap
  every operator in a test and fall back to the data API (setting
  weights by hand through `vertex_groups`) [S37][S40].
- Pose-bone IK limits: `ik_min_x` to `ik_max_z` and `lock_ik_x` to
  `lock_ik_z` exist; limit a knee or elbow so it bends one way
  [S40].
- Bone collections (`armature.collections_all`) group bones; a fresh
  armature has none [S40].
- Rotation mode: quaternion for a free rig, Euler for a camera or
  a turntable where one axis matters. Gimbal lock shows as a flip when
  two axes align. [judgment]

## Failure modes

- **`AttributeError: ... no attribute 'fcurves'`**: legacy action
  code; use the channelbag above [S55].
- **Camera on a path starts in the wrong place**: its own location was
  not zeroed.
- **Overshoot at a stop**: handle type not AUTO_CLAMPED, or ELASTIC or
  BACK interpolation left on by mistake.
- **Mesh stretches or collapses under the rig**: weights painted to
  the control bone, or the armature modifier is below another
  modifier that changes vertex count; put it first.
- **IK spins or flips**: no pole target or no limits; add limits
  first.
- **Loop hitches**: the last frame equals the first.
- **Moving only on preview**: a driver needs autoexec; bake the
  result to keyframes.

## Checks the agent can run

- Read each curve at the start, middle and end frame and compare to
  the plan, as in the turn above.
- Evaluate the final transform on key frames and assert them.
- Loop: the frame after the last must equal the first within 1e-4.
- Smoothness of a move is `viewer-or-check`; the agent reports the
  numbers, not a feeling.

## Choosing

Deepened 2026-12-14.

- A turn, a move or a reveal on a prop: keyframes with the layered
  actions of 5.x; not a rig.
- A camera path: a curve with a Follow Path constraint and a
  tracked target; not hand-keyed position (city-flythrough-
  camera.md).
- A character: Rigify or a supplied rig (library/characters);
  not bones built by hand for one shot.
- Many objects with the same motion: drivers or geometry nodes;
  not copied keyframes.
