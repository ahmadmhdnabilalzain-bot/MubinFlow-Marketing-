# Blender: the studio, one script that lights and shoots

Save as `studio.py`:
```python
# blender -b --factory-startup -P studio.py -- model.glb out [w h samples
#   mode frames]     mode: still | move | loop ; add "alpha" after frames
import bpy, math, sys, mathutils
a = sys.argv[sys.argv.index("--") + 1:]
model, out = a[0], a[1]
W, H, S = (int(x) for x in a[2:5]) if len(a) > 4 else (640, 800, 96)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
bpy.ops.import_scene.gltf(filepath=model)
parts = [o for o in sc.objects if o.type == "MESH"]
pts = [o.matrix_world @ mathutils.Vector(c) for o in parts
       for c in o.bound_box]
lo = mathutils.Vector([min(p[i] for p in pts) for i in range(3)])
hi = mathutils.Vector([max(p[i] for p in pts) for i in range(3)])
mid = (lo + hi) / 2
roots = [o for o in sc.objects if o.parent is None]   # what turns
# frame by the height, or by the width if the product is wider than the slot
tall = max(hi.z - lo.z, max(hi.x - lo.x, hi.y - lo.y) * H / W * 0.8)
def surface(color, rough):
    m = bpy.data.materials.new("s"); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    return m
# a sweep: floor curving into the wall, so there is no horizon line
r = tall * 1.2
prof = [(-8*tall, 0)] + [(tall*1.5 + r*math.sin(t), r*(1-math.cos(t)))
        for t in [i*math.pi/48 for i in range(25)]] + [(tall*1.5+r, 8*tall)]
V = [(x, y, z + lo.z) for y, z in prof for x in (-8*tall, 8*tall)]
F = [(2*i, 2*i+1, 2*i+3, 2*i+2) for i in range(len(prof) - 1)]
me = bpy.data.meshes.new("sweep"); me.from_pydata(V, [], F)
me.shade_smooth(); me.materials.append(surface((0.52, 0.40, 0.27), 0.7))
sc.collection.objects.link(bpy.data.objects.new("sweep", me))
def aim(o, target):
    o.rotation_euler = (target - o.location).to_track_quat("-Z","Y").to_euler()
def light(name, pos, size_x, size_y, watts, color):
    d = bpy.data.lights.new(name, "AREA")
    d.shape, d.size, d.size_y = "ELLIPSE", size_x*tall, size_y*tall
    d.energy, d.color = watts * (tall/0.19)**2, color
    o = bpy.data.objects.new(name, d); sc.collection.objects.link(o)
    o.location = mid + mathutils.Vector(pos) * tall; aim(o, mid)
    return o
light("key", (-2.2, -1.2, 1.8), 1.6, 1.6, 5.0, (1.0, 0.93, 0.84))
light("strip", (1.5, 0.5, 0.4), 0.25, 2.4, 2.2, (1.0, 0.97, 0.92))
light("fill", (1.2, -2.5, 0.5), 2.0, 2.0, 0.6, (0.88, 0.92, 1.0))
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
bg = w.node_tree.nodes["Background"]
bg.inputs["Color"].default_value = (0.8, 0.75, 0.68, 1)
bg.inputs["Strength"].default_value = 0.25
cam = bpy.data.cameras.new("c"); cam.lens = 100; cam.sensor_fit = "VERTICAL"
cam.sensor_height = 36
c = bpy.data.objects.new("cam", cam); sc.collection.objects.link(c)
dist = tall / 0.62 * cam.lens / cam.sensor_height
flat = hi.z - lo.z < max(hi.x - lo.x, hi.y - lo.y)
base = 28 if flat else 9        # look down on flat things, level on tall
el = math.radians(base)
c.location = mid + mathutils.Vector((0, -math.cos(el), math.sin(el))) * dist
aim(c, mid); sc.camera = c
cam.dof.use_dof = True; cam.dof.focus_distance = dist - (hi.y - lo.y) / 2
cam.dof.aperture_fstop = 5.6
sc.render.engine = "CYCLES"; sc.cycles.samples = S
sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = 0.02
sc.cycles.use_denoising = True; sc.cycles.seed = 1
sc.view_settings.view_transform = "AgX"
sc.view_settings.look = "AgX - Medium High Contrast"
sc.render.resolution_x, sc.render.resolution_y = W, H
sc.render.image_settings.file_format = "PNG"
mode = a[5] if len(a) > 5 else "still"
N = int(a[6]) if len(a) > 6 else 1
if "alpha" in a[7:]:
    # transparent ground: keep only the product and its contact shadow
    bpy.data.objects["sweep"].hide_render = True
    bpy.ops.mesh.primitive_plane_add(size=tall*6, location=(0, 0, lo.z))
    bpy.context.object.is_shadow_catcher = True
    # the unseen floor takes the colour of the page it will lie on (linear
    # RGB), so the glossy base mirrors that ground and not a pale studio
    ground = [float(x) for x in a[8:11]] if len(a) > 10 else [0.5, 0.4, 0.27]
    bpy.context.object.data.materials.append(surface(ground, 0.7))
    w.node_tree.nodes["Background"].inputs["Color"].default_value = (*ground, 1)
    sc.render.film_transparent = True
    sc.render.image_settings.color_mode = "RGBA"
turn = bpy.data.objects.new("turn", None); sc.collection.objects.link(turn)
for o in roots:
    o.parent = turn
def place(t):
    """t runs 0..1 through the shot: camera and product for that moment."""
    if mode == "move":          # scroll: start high and close, settle back
        e = t*t*(3 - 2*t)       # smoothstep: eases in and out
        elev, d, ang = base + 9 - 9*e, 0.85 + 0.15*e, -32 + 32*e
    else:                       # loop: a small sway that closes on itself
        elev, d, ang = base, 1.0, 14 * math.sin(2*math.pi*t)
    el = math.radians(elev)
    c.location = mid + mathutils.Vector(
        (0, -math.cos(el), math.sin(el))) * dist * d
    aim(c, mid); turn.rotation_euler.z = math.radians(ang)
    cam.dof.focus_distance = dist * d - (hi.y - lo.y) / 2
sc.render.use_persistent_data = True
if mode == "still":
    sc.render.filepath = out
    bpy.ops.render.render(write_still=True)
else:
    for f in range(N):
        place(f / N if mode == "loop" else f / max(N - 1, 1))
        sc.render.filepath = f"{out}/f{f:04d}.png"
        bpy.ops.render.render(write_still=True)
```
