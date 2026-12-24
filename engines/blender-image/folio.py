"""Builds the hinged display folio used by the walk-in opening.

Run: python -I folio.py OUT.glb   (needs bpy 5.3, numpy)
Every part is built loop by loop with real bevels; nothing is a bare
box. Each leaf carries an empty `screenN` marking its recess; the page
lays the real screen there.
"""
import math
import os
import sys

import bpy
import bmesh  # only importable once bpy is loaded
import numpy as np

sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from folio_cuts import box, cut, plan_cutters  # noqa: E402
from folio_bake import bake_occlusion  # noqa: E402

LEAF_W, LEAF_H, THICK = 2.0, 2.0, 0.1
SCREEN_W, SCREEN_H, SCREEN_Z = 1.80, 1.17, 1.29
# the lit screen, 16:10, inside a thin black margin of glass
LIT_W, LIT_H = 1.72, 1.075
DEPTH, BEVEL, GAP = 0.03, 0.022, 0.012
ANGLE, SEAM = math.radians(28), 0.475


def rounded(w, h, r, cx, cz, seg=12):
    """A closed rounded rectangle in the XZ plane, anticlockwise."""
    out = []
    for n, (sx, sz) in enumerate(((1, -1), (1, 1), (-1, 1), (-1, -1))):
        for i in range(seg + 1):
            a = math.radians(-90 + 90 * n + 90 * i / seg)
            out.append((cx + sx * (w / 2 - r) + r * math.cos(a),
                        cz + sz * (h / 2 - r) + r * math.sin(a)))
    return out


def mesh_from_loops(name, loops, caps, materials):
    """loops: [(points2d, y, material)]; neighbours are bridged."""
    n = len(loops[0][0])
    verts = [(x, y, z) for pts, y, _ in loops for x, z in pts]
    faces, slots = [], []
    for k in range(len(loops) - 1):
        for i in range(n):
            j = (i + 1) % n
            faces.append((k * n + i, k * n + j,
                          (k + 1) * n + j, (k + 1) * n + i))
            slots.append(loops[k + 1][2])
    for index, material, flip in caps:
        ring = [index * n + i for i in range(n)]
        faces.append(tuple(reversed(ring)) if flip else tuple(ring))
        slots.append(material)
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    for m in materials:
        mesh.materials.append(m)
    mesh.polygons.foreach_set("material_index", slots)
    uv = mesh.uv_layers.new(name="UVMap")
    for loop in mesh.loops:
        x, y, z = mesh.vertices[loop.vertex_index].co
        uv.data[loop.index].uv = ((x + y) * 0.9, z * 1.8 + y * 0.9)
    bmesh_normals(mesh)
    mesh.shade_smooth()
    mesh.set_sharp_from_angle(angle=math.radians(40))
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj


def bmesh_normals(mesh):
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()


def arc(steps=4):
    return [(math.sin(a), math.cos(a)) for a in
            (math.pi / 2 * i / steps for i in range(steps + 1))]


def body(name, mats):
    """One leaf: bevelled slab, thin bright edge, chamfered recess."""
    front, back = -THICK / 2, THICK / 2
    zc = LEAF_H / 2

    def outline(i, y, mat=0):
        return (rounded(LEAF_W - 2 * i, LEAF_H - 2 * i, 0.09 - i, 0, zc),
                y, mat)

    def lip(grow, y, mat):
        return (rounded(SCREEN_W + grow, SCREEN_H + grow,
                        0.06 + grow / 2, 0, SCREEN_Z), y, mat)
    loops = [outline(BEVEL * (1 - s), back - BEVEL * (1 - c))
             for s, c in arc()]
    loops += [outline(BEVEL * (1 - c), front + BEVEL * (1 - s), 2)
              for s, c in arc()]
    loops += [lip(0.05, front, 0), lip(0.034, front - 0.0015, 2),
              lip(0.014, front - 0.001, 2), lip(0.0, front + 0.006, 1),
              lip(-0.015, front + DEPTH, 1)]
    return mesh_from_loops(name, loops, [(0, 0, False),
                           (len(loops) - 1, 1, True)], mats)


def knuckle(name, x, y, z0, height, radius, mats):
    """One hinge knuckle: a turned pin with rounded shoulders."""
    b = radius * 0.14
    profile = [(radius - b * (1 - s), z0 + b * (1 - c)) for s, c in arc(2)]
    profile += [(radius - b * (1 - c), z0 + height - b * (1 - s))
                for s, c in arc(2)]
    loops = [[(x + r * math.cos(a), y + r * math.sin(a), z) for a in
              (2 * math.pi * i / 24 for i in range(24))]
             for r, z in profile]
    verts = [v for ring in loops for v in ring]
    faces = [(k * 24 + i, k * 24 + (i + 1) % 24,
              (k + 1) * 24 + (i + 1) % 24, (k + 1) * 24 + i)
             for k in range(len(loops) - 1) for i in range(24)]
    faces += [tuple(range(23, -1, -1)),
              tuple((len(loops) - 1) * 24 + i for i in range(24))]
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.materials.append(mats[3])
    mesh.shade_smooth()
    mesh.set_sharp_from_angle(angle=math.radians(40))
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj


def brushed(size=512):
    """Satin brushing: long faint strokes, low contrast, so nothing
    reads as noise however near the camera comes."""
    rng = np.random.default_rng(7)
    noise = rng.random((size, size))
    kernel = np.zeros(size)
    kernel[:size // 6] = 6 / size
    smear = np.fft.irfft(np.fft.rfft(noise, axis=1) *
                         np.fft.rfft(kernel), n=size, axis=1)
    smear = (smear + np.roll(smear, 1, 0)) / 2
    lines = (smear - smear.mean()) / np.abs(smear - smear.mean()).max()
    rough = np.clip(0.42 + lines * 0.11, 0, 1)
    slope = (np.roll(lines, -1, 0) - np.roll(lines, 1, 0)) * 0.12
    normal = np.dstack([np.zeros_like(slope), -slope, np.ones_like(slope)])
    normal /= np.linalg.norm(normal, axis=2, keepdims=True)
    orm = np.dstack([np.ones_like(rough), rough, np.ones_like(rough)])
    return image("brushed-orm", orm), image("brushed-n", normal * 0.5 + 0.5)


def image(name, rgb):
    size = rgb.shape[0]
    img = bpy.data.images.new(name, size, size, alpha=False)
    img.colorspace_settings.name = "Non-Color"
    rgba = np.dstack([rgb, np.ones((size, size))]).astype(np.float32)
    img.pixels.foreach_set(rgba.ravel())
    img.pack()
    return img


def material(name, colour, metal, rough, maps=None):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nodes, links = m.node_tree.nodes, m.node_tree.links
    b = nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*colour, 1)
    b.inputs["Metallic"].default_value = metal
    b.inputs["Roughness"].default_value = rough
    if maps:
        orm = nodes.new("ShaderNodeTexImage")
        orm.image = maps[0]
        split = nodes.new("ShaderNodeSeparateColor")
        links.new(orm.outputs["Color"], split.inputs["Color"])
        links.new(split.outputs["Green"], b.inputs["Roughness"])
        tex = nodes.new("ShaderNodeTexImage")
        tex.image = maps[1]
        nmap = nodes.new("ShaderNodeNormalMap")
        nmap.inputs["Strength"].default_value = 0.55
        links.new(tex.outputs["Color"], nmap.inputs["Color"])
        links.new(nmap.outputs["Normal"], b.inputs["Normal"])
    return m


def empty(name, parent, loc):
    e = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(e)
    e.parent, e.location = parent, loc
    return e


def leaf(i, x, y, turn, mats):
    root = empty(f"leaf{i}", None, (x, y, 0))
    root.rotation_euler = (0, 0, turn)
    part = body(f"body{i}", mats)
    cutters = [box(f"seam{i}", (-LEAF_W / 2, SEAM), (LEAF_W / 2, SEAM),
                   0.017, 0.012, mats)]
    if i == 2:
        cutters += plan_cutters(mats)
    cut(part, cutters)
    part.parent = root
    mark = empty(f"screen{i}", root, (0, -THICK / 2 + DEPTH, SCREEN_Z))
    mark["w"], mark["h"] = LIT_W, LIT_H
    return part


def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    maps = brushed()
    mats = [material("metal", (0.125, 0.129, 0.137), 1.0, 0.36, maps),
            material("glass", (0.002, 0.002, 0.003), 0.0, 0.08),
            material("edge", (0.31, 0.32, 0.345), 1.0, 0.26),
            material("pin", (0.22, 0.228, 0.243), 1.0, 0.3),
            material("cut", (0.62, 0.65, 0.7), 1.0, 0.36)]
    half = LEAF_W / 2
    hinge = half + GAP / 2
    # outer leaves swing their free edge toward the visitor
    out = (half + GAP / 2) * math.cos(ANGLE)
    fore = -(half + GAP / 2) * math.sin(ANGLE)
    bodies = [leaf(0, -hinge - out, fore, ANGLE, mats),
              leaf(1, 0.0, 0.0, 0.0, mats),
              leaf(2, hinge + out, fore, -ANGLE, mats)]
    for side in (-1, 1):
        for j, z in enumerate((0.14, 1.12)):
            for k in range(4):
                knuckle(f"hinge{side}{j}{k}", side * hinge, -0.05,
                        z + k * 0.098, 0.096, 0.029, mats)
    bake_occlusion(bodies, mats)


if __name__ == "__main__":
    build()
    bpy.ops.export_scene.gltf(
        filepath=sys.argv[1], export_format="GLB", export_extras=True,
        export_apply=True, export_image_format="JPEG", export_jpeg_quality=85)
