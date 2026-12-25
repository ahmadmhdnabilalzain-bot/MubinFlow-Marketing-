# Blender: the place, its light and camera

Low sun, the window frame shadow, the mirrored window, the camera.
Read `blender/place.md` first.

Save as `place_light.py`:
```python
# the light and camera of place.py, which runs this file
import bpy, math, mathutils
V3 = mathutils.Vector
def aim(o, target):
    look = V3(target) - o.location
    o.rotation_euler = look.to_track_quat("-Z", "Y").to_euler()
sun = bpy.data.lights.new("sun", "SUN")
sun.energy, sun.color, sun.angle = 4.2, (1.0, 0.70, 0.42), math.radians(1.2)
s = bpy.data.objects.new("sun", sun); sc.collection.objects.link(s)
s.location = (-0.9, -0.75, 0.62); aim(s, (0, 0, 0.08))
# the window itself is out of shot: its frame throws the shadow on the wall
way = (s.location - V3((0, 0, 0.08))).normalized()
centre = V3((0.02, 0.17, 0.17)) + way * 1.0
side = way.cross(V3((0, 0, 1))).normalized(); up = side.cross(way).normalized()
for u, v, wu, hv in [(-0.30, 0, 0.20, 0.6), (0.34, 0, 0.20, 0.6),
                     (0.02, 0.0, 0.012, 0.6), (0.02, 0.05, 0.5, 0.012),
                     (0.02, 0.31, 0.6, 0.12)]:
    c = centre + side*u + up*v
    q = [c + side*x*wu/2 + up*y*hv/2 for x, y in ((-1,-1),(1,-1),(1,1),(-1,1))]
    me = bpy.data.meshes.new("bar"); me.from_pydata(q, [], [(0, 1, 2, 3)])
    o = bpy.data.objects.new("bar", me); sc.collection.objects.link(o)
    o.visible_camera = o.visible_glossy = False
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
bg = w.node_tree.nodes["Background"]
bg.inputs["Color"].default_value = (0.60, 0.58, 0.60, 1)
bg.inputs["Strength"].default_value = 0.4
for pos, sx, sy, watts in [((0.45, -0.5, 0.35), 0.05, 0.5, 1.2),
                           ((-0.5, -0.6, 0.25), 0.4, 0.4, 0.6)]:
    d = bpy.data.lights.new("card", "AREA")
    d.shape, d.size, d.size_y, d.energy = "ELLIPSE", sx, sy, watts
    d.color = (1.0, 0.88, 0.72)
    o = bpy.data.objects.new("card", d); sc.collection.objects.link(o)
    o.location = pos; aim(o, (0, 0, 0.1)); o.visible_glossy = False
def pane(name, at, wide, high, glow):
    """One lit pane, soft at its edge; seen only as a reflection."""
    look = (V3((0, 0, 0.1)) - V3(at)).normalized()
    side = look.cross(V3((0, 0, 1))).normalized()
    up = side.cross(look).normalized()
    q = [V3(at) + side*x*wide/2 + up*y*high/2
         for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    me = bpy.data.meshes.new(name); me.from_pydata(q, [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new()
    for i, c in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))):
        uv.data[i].uv = c
    m = bpy.data.materials.new(name); m.use_nodes = True
    n, link = m.node_tree.nodes, m.node_tree.links.new
    def op(kind, a, b=None):
        k = n.new("ShaderNodeMath"); k.operation = kind
        for i, v in enumerate((a, b)):
            if isinstance(v, (int, float)):
                k.inputs[i].default_value = v
            elif v is not None:
                link(v, k.inputs[i])
        return k.outputs[0]
    xy = n.new("ShaderNodeSeparateXYZ")
    link(n.new("ShaderNodeTexCoord").outputs["UV"], xy.inputs[0])
    fade = []
    for axis in (xy.outputs["X"], xy.outputs["Y"]):    # 1 inside, 0 at edge
        edge = op("SUBTRACT", 0.5, op("ABSOLUTE", op("SUBTRACT", axis, 0.5)))
        fade.append(op("MINIMUM", op("MULTIPLY", edge, 5.0), 1.0))
    e = n.new("ShaderNodeEmission")
    e.inputs["Color"].default_value = (1.0, 0.86, 0.66, 1)
    link(op("MULTIPLY", op("MULTIPLY", *fade), glow), e.inputs["Strength"])
    both = n.new("ShaderNodeAddShader")       # adds light, hides nothing
    link(n.new("ShaderNodeBsdfTransparent").outputs[0], both.inputs[0])
    link(e.outputs[0], both.inputs[1])
    link(both.outputs[0], n["Material Output"].inputs["Surface"])
    me.materials.append(m)
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o)
    o.visible_camera = o.visible_diffuse = o.visible_shadow = False
# the window: two casements of three panes, near enough to read large
for dx in (-0.058, 0.058):
    for z in (0.07, 0.19, 0.31):
        pane("window", (-0.27 + dx, -0.23 - dx*0.9, z), 0.10, 0.11, 1.5)
pane("sheen", (0.085, 0.17, 0.10), 0.20, 0.07, 0.35)     # a soft gleam
cam = bpy.data.cameras.new("c"); cam.lens = 85; cam.sensor_fit = "VERTICAL"
cam.sensor_height = 36
c = bpy.data.objects.new("cam", cam); sc.collection.objects.link(c)
c.location = (0.12, -0.78, 0.31); aim(c, (0.022, 0, 0.082)); sc.camera = c
cam.dof.use_dof = True; cam.dof.aperture_fstop = 4.0
cam.dof.focus_distance = (V3((0, -0.037, 0.08)) - c.location).length
sc.render.engine = "CYCLES"; sc.cycles.samples = S
sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = 0.02
sc.cycles.use_denoising = True; sc.cycles.seed = 1
sc.view_settings.view_transform = "AgX"
sc.view_settings.look = "AgX - Medium High Contrast"
sc.render.resolution_x, sc.render.resolution_y = W, H
sc.render.filepath = out
bpy.ops.render.render(write_still=True)
```
