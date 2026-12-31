"""Product 1: glass bottle, water, cap and a printed paper label."""
import math
import os

import bmesh
import bpy

import common as c

H = 0.22  # metres
ARC = math.radians(130)  # label wraps the front only
A0 = math.radians(115)


def shell_profile():
    """Outer wall bottom to lip, then the inner wall back down."""
    outer = [(0.0, 0.0), (0.024, 0.0), (0.0305, 0.004), (0.0335, 0.016),
             (0.0335, 0.118), (0.0315, 0.140), (0.024, 0.160),
             (0.0155, 0.178), (0.0135, 0.196), (0.0155, 0.205),
             (0.0155, H)]
    inner = [(0.0125, H), (0.0125, 0.196), (0.0135, 0.178),
             (0.021, 0.160), (0.0285, 0.140), (0.0305, 0.118),
             (0.0305, 0.020), (0.026, 0.009), (0.0, 0.009)]
    return outer + inner


def glass():
    m = c.material("Glass", (0.92, 0.97, 0.96, 1), rough=0.03,
                   Transmission_Weight=1.0, IOR=1.5)
    return m


def build_glass():
    obj = c.lathe("BottleGlass", shell_profile(), steps=72)
    return c.finish(obj, glass(), bevel=0.0006, subsurf=1)


def build_water():
    prof = [(0.0, 0.010), (0.0255, 0.010), (0.0300, 0.020),
            (0.0300, 0.118), (0.0285, 0.140), (0.0215, 0.160),
            (0.0, 0.160)]
    obj = c.lathe("BottleWater", prof, steps=72)
    mat = c.material("Water", (0.82, 0.93, 0.95, 1), rough=0.0,
                     Transmission_Weight=1.0, IOR=1.33)
    return c.finish(obj, mat, subsurf=1)


def build_cap():
    prof = [(0.0, 0.2025), (0.0163, 0.2025), (0.0170, 0.2040),
            (0.0170, 0.2325), (0.0160, 0.2345), (0.0, 0.2345)]
    obj = c.lathe("BottleCap", prof, steps=72)
    mat = c.material("CapAnodised", (0.07, 0.31, 0.33, 1), rough=0.34,
                     metal=1.0)
    return c.finish(obj, mat, bevel=0.0006, subsurf=1)


def build_label():
    """Open band wrapped 130 degrees round the straight part of the body."""
    r, z0, z1, seg = 0.0341, 0.030, 0.108, 40
    bm = bmesh.new()
    arc = ARC
    rows = []
    for z in (z0, z1):
        rows.append([bm.verts.new((r * math.cos(a), r * math.sin(a), z))
                     for a in (A0 + arc * i / seg
                               for i in range(seg + 1))])
    for i in range(seg):
        bm.faces.new((rows[0][i], rows[0][i + 1],
                      rows[1][i + 1], rows[1][i]))
    obj = c.from_bmesh("BottleLabel", bm)
    solid = obj.modifiers.new("Thick", "SOLIDIFY")
    solid.thickness, solid.offset = 0.0004, 1
    mat = c.material("PaperLabel", rough=0.55)
    c.image_node(mat, os.path.join(c.TEX, "label.png"), "Base Color")
    c.finish(obj, mat)
    _label_uv(obj, z0, z1, r, arc)
    return obj


def _label_uv(obj, z0, z1, r, arc):
    mesh = obj.data
    uv = mesh.uv_layers.active or mesh.uv_layers.new(name="UVMap")
    a0 = A0
    for poly in mesh.polygons:
        for li in poly.loop_indices:
            co = mesh.vertices[mesh.loops[li].vertex_index].co
            a = (math.atan2(co.y, co.x) - a0) % (2 * math.pi)
            a = min(a, arc)
            uv.data[li].uv = (a / arc, (co.z - z0) / (z1 - z0))


def build():
    """Return the list of bottle objects, ready to export."""
    parts = [build_glass(), build_water(), build_cap(), build_label()]
    for o in parts:
        o.rotation_euler[2] = math.radians(76)
    return parts
