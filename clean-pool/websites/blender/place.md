# Blender: the product in a place of its own

A plain beige sweep is for a cut-out on a shop shelf. Do not give every
business the same wall: the hero stands where the product belongs.

- A surface from its world (stone ledge, palm wood, a workshop bench).
- The light of one time of day, with its direction (low warm sun through a
  window: the frame's shadow says so without showing a window).
- ONE true companion: something that is really there with it and says what
  it is (a clay dish of the syrup). Never a heap of props, never food
  modelled from shapes (`blender/when.md`).
- The product stays the sharpest, brightest thing, label clear.

Run on the syrup bottle; still:
`docs/verification/clean-pool/make-blender-stills/6-syrup-in-its-place.jpg`.
Change the surface, the companion, the sun and the colours per business; the
dish is this product's, not a template.

Save as `place.py`:
```python
# blender -b --factory-startup -P place.py -- model.glb out.png w h samples
# the product in a place of its own: a limestone ledge by a window, low sun
# late in the afternoon, and one true companion, a clay dish of the syrup
import bpy, math, sys, mathutils
a = sys.argv[sys.argv.index("--") + 1:]
model, out = a[0], a[1]
W, H, S = (int(x) for x in a[2:5])
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
bpy.ops.import_scene.gltf(filepath=model)
V3 = mathutils.Vector
def mat(name, color, rough, grain=0, bump=0, mottle=1.0, **more):
    m = bpy.data.materials.new(name); m.use_nodes = True
    n, link = m.node_tree.nodes, m.node_tree.links.new
    b = n["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    for k, v in more.items():
        b.inputs[k.replace("_", " ")].default_value = v
    if grain:                    # speckle and pores, so it is not flat paint
        place = n.new("ShaderNodeNewGeometry")
        noise = n.new("ShaderNodeTexNoise")
        noise.inputs["Scale"].default_value = grain
        noise.inputs["Detail"].default_value = 12
        link(place.outputs["Position"], noise.inputs["Vector"])
        ramp = n.new("ShaderNodeValToRGB").color_ramp
        r = ramp.id_data.nodes[-1]
        ramp.elements[0].position, ramp.elements[1].position = 0.35, 0.7
        ramp.elements[0].color = (*[c * (1 - 0.28*mottle) for c in color], 1)
        light = [min(1, c * (1 + 0.12*mottle)) for c in color]
        ramp.elements[1].color = (*light, 1)
        link(noise.outputs["Fac"], r.inputs["Fac"])
        link(r.outputs["Color"], b.inputs["Base Color"])
        relief = n.new("ShaderNodeBump")
        relief.inputs["Strength"].default_value = bump
        relief.inputs["Distance"].default_value = 0.002
        link(noise.outputs["Fac"], relief.inputs["Height"])
        link(relief.outputs["Normal"], b.inputs["Normal"])
    return m
def box(lo, hi, material, soft=0.004):
    bpy.ops.mesh.primitive_cube_add(location=(V3(lo) + V3(hi)) / 2)
    o = bpy.context.object; o.scale = (V3(hi) - V3(lo)) / 2
    bpy.ops.object.transform_apply(scale=True)
    o.data.materials.append(material)
    if soft:
        m = o.modifiers.new("edge", "BEVEL"); m.width, m.segments = soft, 3
    return o
def turned(name, pts, material, at, seg=96):
    verts = [(at[0] + r*math.cos(t), at[1] + r*math.sin(t), at[2] + z)
             for r, z in pts for t in
             [2*math.pi*i/seg for i in range(seg)]]
    faces = [(j*seg+i, j*seg+(i+1) % seg, (j+1)*seg+(i+1) % seg, (j+1)*seg+i)
             for j in range(len(pts)-1) for i in range(seg)]
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces)
    me.materials.append(material); me.shade_smooth()
    me.set_sharp_from_angle(angle=math.radians(50))
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o)
    return o
stone = mat("limestone", (0.50, 0.41, 0.29), 0.75, grain=140, bump=0.5)
box((-0.6, -0.16, -0.05), (0.6, 0.17, 0), stone, 0.006)          # the ledge
plaster = mat("plaster", (0.55, 0.36, 0.22), 0.9, grain=45, bump=0.8,
              mottle=0.35)
box((-1.2, 0.17, -0.6), (1.2, 0.22, 1.2), plaster, 0)            # the wall
clay = mat("clay", (0.23, 0.075, 0.03), 0.62, grain=260, bump=0.3)
dish = [(0.0, 0), (0.026, 0), (0.035, 0.006), (0.043, 0.024), (0.045, 0.029),
        (0.043, 0.031), (0.040, 0.029), (0.033, 0.012), (0.0, 0.009)]
turned("dish", dish, clay, (0.080, -0.035, 0))
syrup = mat("syrup", (0.02, 0.004, 0.001), 0.04, IOR=1.48, Coat_Weight=1.0)
turned("pool", [(0.0, 0.021), (0.0366, 0.021)], syrup, (0.080, -0.035, 0))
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
    o.location = pos; aim(o, (0, 0, 0.1))
cam = bpy.data.cameras.new("c"); cam.lens = 85; cam.sensor_fit = "VERTICAL"
cam.sensor_height = 36
c = bpy.data.objects.new("cam", cam); sc.collection.objects.link(c)
c.location = (0.12, -0.80, 0.24); aim(c, (0.022, 0, 0.088)); sc.camera = c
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
