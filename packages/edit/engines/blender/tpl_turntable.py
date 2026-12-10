# Product turntable: a client model, or a simple one lathed from the
# client's side picture. Whole turns, seamless loop, soft box light.
import math

import bpy
import numpy as np
import tpl_util as U


def silhouette(path, rows=160):
    """Radius (share of the height) and colour per row, from a side
    picture on a plain or transparent ground; and where the product
    sits in the picture, for the label's projection."""
    im = bpy.data.images.load(path)
    w, h = im.size
    a = np.array(im.pixels[:], dtype=np.float32).reshape(h, w, 4)[::-1]
    bg = a[0, 0, :3]
    solid = (a[..., 3] > 0.5) & (np.abs(a[..., :3] - bg).sum(2) > 0.12)
    ys = np.where(solid.any(1))[0]
    xs_all = np.where(solid.any(0))[0]
    y0, y1 = ys.min(), ys.max()
    out = []
    for i in range(rows):
        y = int(y0 + (y1 - y0) * i / (rows - 1))
        xs = np.where(solid[y])[0]
        wid = (xs.max() - xs.min() + 1) / 2 if len(xs) else 0
        col = np.median(a[y, xs, :3], 0) if len(xs) else bg
        out.append((wid / (y1 - y0), [*(col ** 2.2), 1.0]))
    box = (w, h, (xs_all.min() + xs_all.max()) / 2, y0, y1)
    return out, box


def front_uvs(mesh, box, height):
    """Wrap the picture round the front by arc length, so the art
    keeps its width and does not smear at the sides; a mask fades it
    out at about 55 degrees either side of the front."""
    w, h, cx, y0, y1 = box
    k = (y1 - y0) / height
    uv = mesh.uv_layers.new(name="Front")
    mask = mesh.attributes.new("Art", "FLOAT", "POINT")
    for v in mesh.vertices:
        x, y, z = v.co
        th = math.atan2(x, -y)
        a = max(0.0, min(1.0, (0.95 - abs(th)) / 0.25))
        mask.data[v.index].value = a
    for loop in mesh.loops:
        x, y, z = mesh.vertices[loop.vertex_index].co
        u = cx + math.hypot(x, y) * math.atan2(x, -y) * k
        uv.data[loop.index].uv = (u / w, 1 - (y0 + (height - z) * k) / h)


def front_material(path):
    """Picture on the half that faces the camera at the start; the
    row colours (no artwork) on the back."""
    m = U.principled("Skin", (1, 1, 1, 1), 0.3, Coat_Weight=0.3)
    nt, p = m.node_tree, m.node_tree.nodes["Principled BSDF"]
    ring = nt.nodes.new("ShaderNodeAttribute")
    ring.attribute_name = "Col"
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = bpy.data.images.load(path)
    tex.extension = "EXTEND"
    uvn = nt.nodes.new("ShaderNodeUVMap")
    uvn.uv_map = "Front"
    art = nt.nodes.new("ShaderNodeAttribute")
    art.attribute_name = "Art"
    mix = nt.nodes.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    for a, b in ((uvn.outputs[0], tex.inputs["Vector"]),
                 (art.outputs["Fac"], mix.inputs["Factor"]),
                 (ring.outputs["Color"], mix.inputs["A"]),
                 (tex.outputs["Color"], mix.inputs["B"]),
                 (mix.outputs["Result"], p.inputs["Base Color"])):
        nt.links.new(a, b)
    return m


def lathe(path, height, seg=96):
    prof, box = silhouette(path)
    mesh = bpy.data.meshes.new("Lathe")
    vs, fs, cols = [], [], []
    for i, (r, c) in enumerate(prof):
        z = height * (1 - i / (len(prof) - 1))
        for s in range(seg):
            t = 2 * math.pi * s / seg
            vs.append((r * height * math.cos(t),
                       r * height * math.sin(t), z))
            cols.append(c)
    for i in range(len(prof) - 1):
        for s in range(seg):
            a, b = i * seg + s, i * seg + (s + 1) % seg
            fs.append((a, b, b + seg, a + seg))
    mesh.from_pydata(vs, [], fs)
    attr = mesh.color_attributes.new("Col", "FLOAT_COLOR", "POINT")
    for i, c in enumerate(cols):
        attr.data[i].color = c
    front_uvs(mesh, box, height)
    mesh.shade_smooth()
    o = bpy.data.objects.new("Product", mesh)
    bpy.context.scene.collection.objects.link(o)
    o.data.materials.append(front_material(path))
    return [o]


def main():
    j = U.job()
    sc = U.start(j, j.get("engine", "CYCLES"))
    U.world((0.30, 0.27, 0.24, 1), 0.55)
    objs = U.import_model(j["model"]) if j.get("model") else lathe(
        j["picture"], j["height_m"])
    lo, hi = U.bounds(objs)
    mid = (lo + hi) / 2
    pivot = bpy.data.objects.new("Pivot", None)
    sc.collection.objects.link(pivot)
    pivot.location = (mid.x, mid.y, lo.z)
    for o in objs:
        if o.parent is None:
            o.parent = pivot
            o.matrix_parent_inverse = pivot.matrix_world.inverted()
    size = max(hi - lo)
    bpy.ops.mesh.primitive_plane_add(size=size * 14, location=(
        mid.x, mid.y, lo.z))
    g = bpy.context.object
    g.data.materials.append(U.principled("Floor", (0.30, 0.27, 0.24, 1), 0.8))
    d = size * 3.2
    U.camera((mid.x, mid.y - d, lo.z + size * 0.55), (mid.x, mid.y, mid.z),
             j["lens"])
    U.area("Key", (mid.x - size, mid.y - size * 2, hi.z + size), tuple(mid),
           size * 4, j["key_w"])
    U.area("Rim", (mid.x + size * 1.5, mid.y + size, hi.z), tuple(mid),
           size * 0.5, j["key_w"] * 0.6)
    U.spin_keys(pivot, j["frames"])
    U.render(sc, j, j["out"], j.get("stills"))
    U.report(j, {"frames": j["frames"], "turns": 1,
                 "height_m": round(hi.z - lo.z, 4)})


main()
