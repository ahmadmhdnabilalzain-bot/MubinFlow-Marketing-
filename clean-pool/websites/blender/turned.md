# Blender: a turned product (bottle, jar, tin)

Read the outline off the straight-on photo as (radius, height) pairs in
mm, scaled by the measured height. Their width is measured OVER the
label, so the body radius is half of it LESS 0.4 mm:
the label is their artwork on a band 0.4 mm proud (at 0.25 mm the body
showed through). Put 3 to 6 points on every curve: with two on a shoulder
the highlight showed hard facets. No photo yet: ask. A guessed shape is
for practice only and never shown as their product (B20).

Label picture: the script prints `LABEL_PIXELS` (width x height). Make or
export the client's label in that shape, or the letters stretch. Before
any run: width : height = (radius x degrees x 0.01745) : label height.
Change ONLY the lines between the two dashed lines. Colours are linear
RGB. An olive oil that read well: `(0.42, 0.33, 0.015)`, see-through 1.
The liquid fills the whole shape: a fill line and air gap are not made
by this script, so say so if their photo shows one.

Liquid: dark syrup is an opaque smooth body with a clear coat
(`SEE_THROUGH = 0`). Honey, oil or juice need light through them
(`SEE_THROUGH = 1`): at 0 a jar of honey read as glazed ceramic; at 1,
with `LIQUID = (0.80, 0.30, 0.02)`, it read as a photographed jar.

Invented example: a farm's date syrup; `label.png` stood in for the
client's print file. Save as `product.py`:
```python
# blender -b --factory-startup -P product.py -- label.png jar.glb
import bpy, math, sys
label, out = sys.argv[sys.argv.index("--") + 1:]
bpy.ops.wm.read_factory_settings(use_empty=True)
# ---- the only lines to change for another product (all in mm) ----
# outline traced from a straight-on photo: (radius, height). Radius is
# half the measured width LESS 0.4, the label's thickness.
BODY = [(0,0),(30,0),(35,1.5),(37,5),(37,120),(36.6,126),(35,131.5),
        (31.8,137),(27,142),(22,146),(18.3,149.5),(16,153),(15,157),
        (15,170),(16.5,171),(16.5,174),(0,174)]
CAP = [(0,171),(17.6,171),(18,172),(18,188),(17,190),(0,190)]
LABEL = (30, 103, 200)      # from height, to height, degrees round
LIQUID = (0.035, 0.008, 0.002)          # linear RGB, not the hex value
SEE_THROUGH = 0.0           # 0 dark syrup; 1 light passes (honey, oil)
CAP_COLOUR, CAP_METAL = (0.45, 0.27, 0.09), 1.0
MM = 0.001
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
def mat(name, color, rough, **more):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    for k, v in more.items():
        b.inputs[k.replace("_", " ")].default_value = v
    return m
def lathe(name, pts, material, seg=96, uv=False):
    verts, faces, uvs = [], [], []
    n = seg + 1 if uv else seg
    for r, z in pts:
        for i in range(n):
            a = 2 * math.pi * i / seg - math.pi * 1.5
            verts.append((r*MM*math.cos(a), r*MM*math.sin(a), z*MM))
    for j in range(len(pts) - 1):
        for i in range(seg):
            k = (i + 1) % n
            faces.append((j*n+i, j*n+k, (j+1)*n+k, (j+1)*n+i))
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces)
    if uv:
        layer = me.uv_layers.new()
        for p in me.polygons:
            for li in p.loop_indices:
                v = me.loops[li].vertex_index
                layer.data[li].uv = ((v % n) / seg, v // n)
    me.materials.append(material); me.shade_smooth()
    me.set_sharp_from_angle(angle=math.radians(40))
    o = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(o)
    return o
lathe("liquid", round_off(BODY), mat("liquid", LIQUID, 0.06, IOR=1.48,
      Transmission_Weight=SEE_THROUGH, Coat_Weight=1.0 - SEE_THROUGH,
      Coat_Roughness=0.03))
lathe("cap", round_off(CAP), mat("cap", CAP_COLOUR, 0.32, Metallic=CAP_METAL))
# the label: the client's artwork. Its picture must have the shape
# (arc length) x (height), or the letters stretch: the script prints it
z0, z1, round_deg = LABEL
radius = max(r for r, z in BODY) + 0.4
arc = radius * math.radians(round_deg)
print("LABEL_PIXELS", round(2048), "x", round(2048 * (z1 - z0) / arc))
w = lathe("label", [(radius, z0), (radius, z1)],
          mat("label", (1, 1, 1), 0.55), uv=True)
keep = math.radians(round_deg) / 2
import bmesh
bm = bmesh.new(); bm.from_mesh(w.data)
drop = [f for f in bm.faces if abs(math.atan2(f.calc_center_median().x,
        -f.calc_center_median().y)) > keep]
bmesh.ops.delete(bm, geom=drop, context="FACES")
uvl = bm.loops.layers.uv.active
for f in bm.faces:
    for l in f.loops:
        a = math.atan2(l.vert.co.x, -l.vert.co.y)
        l[uvl].uv = ((a + keep) / (2 * keep), l[uvl].uv.y)
bm.to_mesh(w.data); bm.free()
m = w.data.materials[0]; t = m.node_tree.nodes.new("ShaderNodeTexImage")
t.image = bpy.data.images.load(label)
t.extension = "EXTEND"
m.node_tree.links.new(t.outputs["Color"],
    m.node_tree.nodes["Principled BSDF"].inputs["Base Color"])
bpy.ops.export_scene.gltf(filepath=out, export_format="GLB",
                          export_apply=True, export_yup=True)
```

For another product change `BODY`, `CAP`, the label heights and the
colours. Dark liquid in glass is the body in the liquid's colour, very
smooth, with a clear coat: cheaper and cleaner than glass plus liquid.
