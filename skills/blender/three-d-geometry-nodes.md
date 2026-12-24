# Geometry nodes: scatter, arrays, procedural motion graphics

Verified: 2026-12-10 (bpy 5.3.1, run headless).

Read for: scattering objects over a surface, repeating and offsetting
them, and driving a procedural motion graphic from scene time, all
built from a script. Animation by keyframes is in
three-d-animation-rigging.md; physics in three-d-simulations.md.

Fits: scattering objects over a surface, repeating and offsetting them, and
driving a procedural motion graphic from scene time.

Not for: animation by keyframes (three-d-animation-rigging.md) or physics
(three-d-simulations.md).

## Build a node group from a script

- Create the tree with `bpy.data.node_groups.new(name,
  'GeometryNodeTree')`, then add inputs and outputs on its
  `interface` with `new_socket(name, in_out='INPUT' or 'OUTPUT',
  socket_type='NodeSocketFloat')` and similar types [S40].
- Add nodes by their id: `GeometryNodeDistributePointsOnFaces`,
  `GeometryNodeInstanceOnPoints`, `GeometryNodeMeshLine`,
  `GeometryNodeMeshToPoints`, `GeometryNodeRealizeInstances`,
  `GeometryNodeObjectInfo`, `GeometryNodeInputIndex`,
  `GeometryNodeInputSceneTime`, `GeometryNodeJoinGeometry`,
  `GeometryNodeCurveToMesh`, `FunctionNodeRandomValue` [S40].
- Input names read from 5.3.1 [S40]: Distribute Points on Faces has
  Mesh, Selection, Distance Min, Density Max, Density, Density Factor,
  Seed, with modes RANDOM and POISSON; Instance on Points has Points,
  Selection, Instance, Pick Instance, Instance Index, Rotation, Scale;
  Mesh Line has Count, Resolution, Start Location, Offset; Mesh to
  Points has Mesh, Selection, Position, Radius; Scene Time outputs
  Seconds and Frame.
- **Random Value changes its inputs with `data_type`**: after
  setting FLOAT_VECTOR the Min and Max are vectors, after FLOAT they are
  floats, and the inputs are indexed by what is currently shown. On a
  guessed index the script failed with `NodeSocketInt.default_value
  expected an int type, not float`; reach them by name, taking the
  enabled one [S40].

## Script: scatter, and how to set a modifier input

Results when run [S40]: a unit cube as the surface with petals scattered:
density 20, 40 and 80 gave 120, 240 and 480 instances, so six per unit
of density (the cube has area 6). Evaluating 600,000 instances took
0.27 s on this machine, and 180,000 took 0.08 s.

The input route changed in 5.3, and two common routes fail silently
or loudly [S40]:
- `modifier['Socket_2'] = 40.0` raises `TypeError: id properties not
  supported for this type`.
- `modifier.properties.inputs['Socket_2'] = 40.0` is accepted, but the
  evaluated result keeps the old value and the property reverts to an
  empty group on the next update: an abort that returns success.
- Working route: the input is an IDPropertyGroup with keys `value`,
  `type` and `attribute_name`; set `inputs[id]['value']`, then call
  `object.update_tag()` so the depsgraph re-evaluates.
- A socket's own `default_value` set before the modifier is created
  is the safest way to give the default.

```python
import bpy, bmesh
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def mesh_obj(name, size):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=size)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    sc.collection.objects.link(ob)
    return ob

def vis(node, name):
    """First enabled input of that name (menus hide the others)."""
    return next(i for i in node.inputs if i.name == name and i.enabled)

ground, petal = mesh_obj('ground', 1), mesh_obj('petal', .1)
ng = bpy.data.node_groups.new('Scatter', 'GeometryNodeTree')
it = ng.interface
it.new_socket('Geometry', in_out='INPUT', socket_type='NodeSocketGeometry')
it.new_socket('Geometry', in_out='OUTPUT', socket_type='NodeSocketGeometry')
dens = it.new_socket('Density', in_out='INPUT', socket_type='NodeSocketFloat')
n, l = ng.nodes, ng.links
gi, go = n.new('NodeGroupInput'), n.new('NodeGroupOutput')
dist = n.new('GeometryNodeDistributePointsOnFaces')
dist.distribute_method = 'RANDOM'
inst = n.new('GeometryNodeInstanceOnPoints')
info = n.new('GeometryNodeObjectInfo')
info.inputs['Object'].default_value = petal
rot = n.new('FunctionNodeRandomValue')
rot.data_type = 'FLOAT_VECTOR'
vis(rot, 'Max').default_value = (0, 0, 6.28)       # spin about Z only
size = n.new('FunctionNodeRandomValue')
size.data_type = 'FLOAT'
vis(size, 'Min').default_value, vis(size, 'Max').default_value = .5, 1.5
join = n.new('GeometryNodeJoinGeometry')
l.new(gi.outputs[0], dist.inputs['Mesh'])
l.new(gi.outputs['Density'], dist.inputs['Density'])
l.new(dist.outputs['Points'], inst.inputs['Points'])
l.new(info.outputs['Geometry'], inst.inputs['Instance'])
l.new(rot.outputs['Value'], inst.inputs['Rotation'])
l.new(size.outputs['Value'], inst.inputs['Scale'])
l.new(inst.outputs['Instances'], join.inputs['Geometry'])
l.new(gi.outputs[0], join.inputs['Geometry'])
l.new(join.outputs['Geometry'], go.inputs[0])
mod = ground.modifiers.new('GN', 'NODES')
mod.node_group = ng
inp = mod.properties.inputs[dens.identifier]     # an IDPropertyGroup
for d in (20, 40, 80):
    inp['value'] = float(d)    # a plain float here is accepted, then lost
    ground.update_tag()        # the depsgraph does not see the change
    dg = bpy.context.evaluated_depsgraph_get()
    print('density', d, 'instances',
          sum(1 for i in dg.object_instances if i.is_instance))
```

## Script: procedural bars driven by scene time

Results when run: a Mesh Line of 12 points, one cube instance each,
realised into 96 vertices. The mean height of the geometry read 0.305,
0.292, 0.294 and 0.309 at frames 1, 7, 13 and 24: it changes with the
frame, so the motion is live [S40]. The simulation-zone call on the
last lines made a state with one item, Geometry [S40].

```python
import bpy, bmesh
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.fps, sc.frame_start, sc.frame_end = 24, 1, 48  # as run; 30
bm = bmesh.new()
bmesh.ops.create_cube(bm, size=1)
me = bpy.data.meshes.new('unit')
bm.to_mesh(me)
bm.free()
unit = bpy.data.objects.new('unit', me)
host = bpy.data.objects.new('bars', bpy.data.meshes.new('b'))
sc.collection.objects.link(host)
ng = bpy.data.node_groups.new('Bars', 'GeometryNodeTree')
ng.interface.new_socket('Geometry', in_out='OUTPUT',
                        socket_type='NodeSocketGeometry')
cnt = ng.interface.new_socket('Count', in_out='INPUT',
                              socket_type='NodeSocketInt')
cnt.default_value = 12
n, l = ng.nodes, ng.links
gi, go = n.new('NodeGroupInput'), n.new('NodeGroupOutput')
line = n.new('GeometryNodeMeshLine')
line.mode = 'OFFSET'
line.inputs['Offset'].default_value = (.2, 0, 0)
pts = n.new('GeometryNodeMeshToPoints')
idx = n.new('GeometryNodeInputIndex')
clock = n.new('GeometryNodeInputSceneTime')
def calc(op, a=None, b=None, c=None):
    m = n.new('ShaderNodeMath')
    m.operation = op
    for sock, v in zip(m.inputs, (a, b, c)):
        if v is not None:
            sock.default_value = v
    return m
speed = calc('MULTIPLY', None, 6.0)       # radians per second
phase = calc('ADD')
wave = calc('SINE')
height = calc('MULTIPLY_ADD', None, .4, .6)   # 0.2 .. 1.0 m
l.new(clock.outputs['Seconds'], speed.inputs[0])
l.new(idx.outputs['Index'], phase.inputs[0])      # offset per bar
l.new(speed.outputs[0], phase.inputs[1])
l.new(phase.outputs[0], wave.inputs[0])
l.new(wave.outputs[0], height.inputs[0])
xyz = n.new('ShaderNodeCombineXYZ')
xyz.inputs['X'].default_value = xyz.inputs['Y'].default_value = .1
l.new(height.outputs[0], xyz.inputs['Z'])
info = n.new('GeometryNodeObjectInfo')
info.inputs['Object'].default_value = unit
inst = n.new('GeometryNodeInstanceOnPoints')
real = n.new('GeometryNodeRealizeInstances')
l.new(gi.outputs['Count'], line.inputs['Count'])
l.new(line.outputs['Mesh'], pts.inputs['Mesh'])
l.new(pts.outputs['Points'], inst.inputs['Points'])
l.new(info.outputs['Geometry'], inst.inputs['Instance'])
l.new(xyz.outputs['Vector'], inst.inputs['Scale'])
l.new(inst.outputs['Instances'], real.inputs['Geometry'])
l.new(real.outputs['Geometry'], go.inputs[0])
host.modifiers.new('GN', 'NODES').node_group = ng
def mean_height(frame):
    sc.frame_set(frame)
    ev = host.evaluated_get(bpy.context.evaluated_depsgraph_get())
    m = ev.to_mesh()
    n_v = len(m.vertices)
    h = sum(abs(v.co.z) for v in m.vertices) / n_v
    ev.to_mesh_clear()                    # m is invalid after this
    return n_v, round(h, 3)
for f in (1, 7, 13, 24):
    print('frame', f, '(vertices, mean |z|)', mean_height(f))
# zones: simulation and repeat zones are built the same way
si = n.new('GeometryNodeSimulationInput')
so = n.new('GeometryNodeSimulationOutput')
si.pair_with_output(so)
print('simulation state items:', [i.name for i in so.state_items])
```

How the motion is built: height = 0.6 + 0.4 x sine(index + 6 x
seconds). The index offsets each bar, the seconds move the wave. To
change the look, swap the Math node for other waves, or feed the
index into a Random Value for jitter. Keep the maths on Scene Time,
not on frames, so a change of frame rate does not change speed
[judgment].

## Choose the tool

- **Scatter** (petals, dust, confetti, grass): Distribute Points on
  Faces, then Instance on Points [S46], with random rotation about the up
  axis and random scale 0.5 to 1.5 [judgment]. Use POISSON mode with a
  Distance Min when instances must not overlap [S40].
- **Arrays** (shelves, tiles, rows of products): the Array modifier
  for a regular grid; Mesh Line or Grid with Instance on Points when
  each copy needs its own variation (shelf stock, packshot walls).
- **Procedural graphics** (equalisers, ripples, counters): Scene
  Time into Math into Scale or Position, as above. It is cheaper than
  hand keyframes for repeated shapes and gives clean loops: use a
  sine of seconds with a period that divides the film length.
- **Realise only when needed**. Instances share one mesh and cost
  almost nothing to evaluate; Realize Instances turns each into real
  geometry, as the bars script does so the modifier output is a plain
  mesh [S40][judgment]. Realise for a physics collision, a boolean or
  an export; keep instances for a render.
- **Variation**: Pick Instance chooses among a collection of shapes;
  seed values set the pattern; record the seed in the job note so a
  repeat render is identical. [judgment]

## Zones: simulation and repeat

- A Simulation zone keeps state between frames; create it with
  `GeometryNodeSimulationInput` and `GeometryNodeSimulationOutput`
  and join them with `input.pair_with_output(output)` [S40]. A fresh
  pair holds one state item, Geometry [S40]. The Repeat zone is built
  the same way with `GeometryNodeRepeatInput` and
  `GeometryNodeRepeatOutput` and has a Geometry item [S40].
- Add more state by dragging sockets into the zone's blank socket
  [S53]. The state passes frame to frame, so a simulation depends on
  the frames before it. The manual says the cache lets you inspect
  earlier frames, and that a bake to disk lets the result render in a
  non-sequential order; the bake covers all simulations in all
  modifiers of the selected objects [S53]. So a job that splits frames
  across machines must bake first, then render from the baked data.
  Cost scales with the geometry in the state and the number of
  frames; test 20 frames and extrapolate. [judgment]

## Failure modes

- **The input change does nothing**: the value was set on the group
  itself or as a plain float; use the `value` key and `update_tag`.
- **Counts of zero**: the Density input still at its default of 0.
- **Instances all identical**: random rotation or scale not wired to
  the Rotation and Scale sockets, or one seed everywhere.
- **Motion jumps at the loop**: the period does not divide the length.
- **A render without the instances**: the instance object is hidden
  from render, or Object Info points at the wrong object. [judgment]
- **Slow evaluation**: too many realised instances; keep instances.

## Checks the agent can run

- The instance count against the plan, and the count at density 2x
  is twice the count at density x (a quick linearity check).
- Mesh height or position read at three frames: it must change when
  the motion is meant to change.
- The look is `viewer-or-check`.
