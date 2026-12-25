# Blender: the place, its things

Surfaces, the product, the companion and its liquid.
Read `blender/place.md` first.

Save as `place.py`:
```python
# blender -b --factory-startup -P place.py -- model.glb out.png w h samples
# (needs place_light.py beside it)
# the product in a place of its own: a limestone ledge by a window, low sun
# late in the afternoon, and one true companion, a clay dish of the syrup
import bpy, math, os, runpy, sys, mathutils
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
        even = n.new("ShaderNodeMapping")
        even.inputs["Scale"].default_value = (1.0, 0.4, 1.0)
        link(place.outputs["Position"], even.inputs["Vector"])
        link(even.outputs["Vector"], noise.inputs["Vector"])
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
def round_off(p, steps=8, corner=35):
    """A smooth curve through the outline points, so no straight facet shows.
    A turn sharper than `corner` degrees (cap edge, lip) stays a corner."""
    def turn(a, b, c):
        u, v = (b[0]-a[0], b[1]-a[1]), (c[0]-b[0], c[1]-b[1])
        return abs(math.degrees(math.atan2(u[0]*v[1] - u[1]*v[0],
                                           u[0]*v[0] + u[1]*v[1])))
    def lean(i, seg):           # which way the curve leaves point i
        if i == 0 or i == len(p) - 1 or turn(p[i-1], p[i], p[i+1]) > corner:
            return seg
        d = (p[i+1][0] - p[i-1][0], p[i+1][1] - p[i-1][1])
        k = math.hypot(*seg) / math.hypot(*d)
        return (d[0]*k, d[1]*k)
    out = [p[0]]
    for i in range(len(p) - 1):
        a, b = p[i], p[i+1]
        seg = (b[0]-a[0], b[1]-a[1])
        m, n = lean(i, seg), lean(i + 1, seg)
        for s in range(1, steps + 1):
            t = s / steps
            h = (2*t**3-3*t*t+1, t**3-2*t*t+t, -2*t**3+3*t*t, t**3-t*t)
            out.append(tuple(max(0, h[0]*a[k] + h[1]*m[k] + h[2]*b[k]
                             + h[3]*n[k]) if k == 0 else h[0]*a[k]
                             + h[1]*m[k] + h[2]*b[k] + h[3]*n[k]
                             for k in (0, 1)))
    return out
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
stone = mat("limestone", (0.42, 0.30, 0.19), 0.7, grain=140, bump=0.5)
box((-0.6, -0.16, -0.05), (0.6, 0.17, 0), stone, 0.006)          # the ledge
plaster = mat("plaster", (0.022, 0.095, 0.070), 0.9, grain=45, bump=0.8,
              mottle=0.35, Specular_IOR_Level=0.0)
box((-1.2, 0.17, -0.6), (1.2, 0.22, 1.2), plaster, 0)            # the wall
clay = mat("clay", (0.23, 0.075, 0.03), 0.62, grain=260, bump=0.3)
dish = [(0.0, 0), (0.022, 0), (0.030, 0.002), (0.038, 0.009),
        (0.043, 0.019), (0.045, 0.027), (0.0445, 0.0305), (0.042, 0.0315),
        (0.040, 0.0295), (0.037, 0.021), (0.031, 0.0125), (0.020, 0.0095),
        (0.0, 0.009)]
AT = (0.080, -0.035, 0)
turned("dish", round_off(dish, corner=80), clay, AT)
# syrup is a body with depth, not a disc: dark where deep, amber where thin,
# and it climbs the wall a little (the meniscus)
syrup = mat("syrup", (1.0, 0.78, 0.52), 0.05, IOR=1.48,
            Transmission_Weight=1.0)
dark = syrup.node_tree.nodes.new("ShaderNodeVolumeAbsorption")
dark.inputs["Color"].default_value = (0.62, 0.20, 0.012, 1)
dark.inputs["Density"].default_value = 130
out_node = syrup.node_tree.nodes["Material Output"]
syrup.node_tree.links.new(dark.outputs["Volume"], out_node.inputs["Volume"])
body = [(0.0, 0.0093), (0.020, 0.0097), (0.0312, 0.0128), (0.0372, 0.0212),
        (0.0392, 0.0262), (0.0378, 0.0252), (0.0355, 0.0241),
        (0.030, 0.0238), (0.0, 0.0238)]
pool = turned("syrup", round_off(body, corner=100), syrup, AT)
pool.visible_shadow = False       # or no light gets in and it renders black

here = os.path.dirname(os.path.abspath(__file__))
runpy.run_path(os.path.join(here, "place_light.py"),
               init_globals={"sc": sc, "out": out, "W": W, "H": H, "S": S})
```
