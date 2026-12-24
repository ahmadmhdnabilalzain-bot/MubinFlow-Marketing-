"""The parts of the picked picture's folio: thin-framed leaves with real
bevels, plate hinges, the milled plan. Picture pixels / 100 = units."""
import math

import bmesh
import bpy
import numpy as np
from mathutils import Euler, Matrix, Vector

THICK, RIM = 0.34, 0.29


def rounded(w, h, r, seg=8):
    out = []
    for n, (sx, sz) in enumerate(((1, -1), (1, 1), (-1, 1), (-1, -1))):
        for i in range(seg + 1):
            a = math.radians(-90 + 90 * n + 90 * i / seg)
            out.append((sx * (w / 2 - r) + r * math.cos(a),
                        sz * (h / 2 - r) + r * math.sin(a)))
    return out


def arc(steps=5):
    return [(math.sin(a), math.cos(a)) for a in
            (math.pi / 2 * i / steps for i in range(steps + 1))]


def link(name, mesh):
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj


def loft(name, loops, mat):
    """loops: [(points, y)], bridged in turn and capped at both ends."""
    n = len(loops[0][0])
    verts = [(x, y, z) for pts, y in loops for x, z in pts]
    faces = [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n,
              (k + 1) * n + i) for k in range(len(loops) - 1)
             for i in range(n)]
    faces += [tuple(range(n)), tuple((len(loops) - 1) * n + i
                                     for i in range(n))]
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    mesh.materials.append(mat)
    mesh.shade_smooth()
    mesh.set_sharp_from_angle(angle=math.radians(12))
    return link(name, mesh)


def slab(name, w, h, r, front, depth, bevel, mat, rim=None, well=0.0,
         edge=None):
    """A slab with flat chamfers; with `rim`, a flat-faced tray `well`
    deep. `edge` is what the chamfers are cut in."""
    def ring(i, y):
        return (rounded(w - 2 * i, h - 2 * i, max(r - i, 0.02)), y)
    loops = [ring(bevel * (1 - s), front + depth - bevel * (1 - c))
             for s, c in arc(3)]
    loops += [ring(bevel * (1 - c), front + bevel * (1 - s))
              for s, c in arc(3)]
    if rim:
        loops += [ring(rim - 0.02, front), ring(rim, front + 0.02),
                  ring(rim + 0.003, front + well)]
    obj = loft(name, loops, mat)
    if edge:
        obj.data.materials.append(edge)
        for face in obj.data.polygons:
            if -0.9 < face.normal.y < -0.4:
                face.material_index = 1
    return obj


def project(p, lens_d):
    """World point to picture units, camera at (0, -lens_d, 0)."""
    k = lens_d / (lens_d + p.y)
    return (p.x * k, p.z * k)


def fit(corners, turn, lens_d):
    """Pose and size of a rigid leaf whose front corners fall on the
    traced ones (Gauss-Newton, the turn held near `turn`)."""
    goal = np.array(corners, float).ravel()
    xs, zs = goal[0::2], goal[1::2]
    start = np.array([xs.mean(), 0.0, zs.mean(), 0.0, 0.0,
                      math.radians(turn), np.ptp(xs) * 0.98,
                      np.ptp(zs) * 0.9])
    prior = start.copy()

    def seen(q):
        cx, cy, cz, pitch, roll, yaw, w, h = q
        m = Euler((pitch, roll, yaw), "XYZ").to_matrix()
        out = []
        for sx, sz in ((-1, 1), (1, 1), (1, -1), (-1, -1)):
            p = Vector((cx, cy, cz)) + m @ Vector((sx * w / 2, -THICK / 2,
                                                   sz * h / 2))
            out += project(p, lens_d)
        return np.array(out)

    weight = np.array([0, 0.5, 0, 0.6, 0, 0.5, 0, 0])

    def error(q):
        return np.concatenate([seen(q) - goal, weight * (q - prior)])
    q = start
    for _ in range(40):
        e = error(q)
        jac = np.array([(error(q + d) - e) / 1e-5
                        for d in np.eye(8) * 1e-5]).T
        q = q - np.linalg.solve(jac.T @ jac + np.eye(8) * 1e-6, jac.T @ e)
    miss = np.abs(seen(q) - goal).max()
    return q, miss


def place(obj, q, offset=(0, 0, 0)):
    cx, cy, cz, pitch, roll, yaw = q[:6]
    m = Euler((pitch, roll, yaw), "XYZ").to_matrix().to_4x4()
    obj.matrix_world = (Matrix.Translation((cx, cy, cz)) @ m
                        @ Matrix.Translation(offset))


def screen(name, w, h, mat, crop, img):
    """A flat screen whose UVs show `crop` (x, y, width) unstretched."""
    pts = rounded(w, h, 0.1, 6)
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata([(x, 0, z) for x, z in pts], [],
                     [tuple(range(len(pts)))])
    x0, y0, cw = crop
    iw, ih = img.size
    ch = cw * iw * h / (w * ih)
    uv = mesh.uv_layers.new(name="UVMap")
    for loop in mesh.loops:
        x, _, z = mesh.vertices[loop.vertex_index].co
        uv.data[loop.index].uv = (x0 + cw * (x / w + 0.5),
                                  1 - y0 - ch * (0.5 - z / h))
    mesh.materials.append(mat)
    return link(name, mesh)


def cylinder(name, radius, z0, z1, mat):
    n = 20

    def ring(r):
        return [(r * math.cos(a), r * math.sin(a)) for a in
                (2 * math.pi * i / n for i in range(n))]
    b = radius * 0.25
    rows = [(radius - b, z0), (radius, z0 + b), (radius, z1 - b),
            (radius - b, z1)]
    verts = [(x, y, z) for r, z in rows for x, y in ring(r)]
    faces = [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n,
              (k + 1) * n + i) for k in range(3) for i in range(n)]
    faces += [tuple(range(n - 1, -1, -1)), tuple(3 * n + i for i in range(n))]
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.materials.append(mat)
    mesh.shade_smooth()
    mesh.set_sharp_from_angle(angle=math.radians(35))
    return link(name, mesh)


def screw(name, mat, dark, turn):
    """A slotted screw head, facing the camera."""
    def circle(r):
        return [(r * math.cos(a), r * math.sin(a)) for a in
                (2 * math.pi * i / 16 for i in range(16))]
    profile = [(0.062, 0.0), (0.064, -0.01), (0.056, -0.021),
               (0.03, -0.027), (0.008, -0.028)]
    head = loft(name, [(circle(r * 0.72), y * 0.6) for r, y in profile], mat)
    slot = slab(name + "s", 0.072, 0.016, 0.004, -0.02, 0.006, 0.001, dark)
    slot.rotation_euler = (0, turn, 0)
    return [head, slot]


def hinge(name, x, z, y, metal, dark):
    """Two plates sunk in cut pockets, a thin shadow line round each,
    and a knuckled barrel."""
    parts = []
    for side in (-1, 1):
        pocket = slab(f"{name}o{side}", 0.23, 0.82, 0.085, 0, 0.012, 0.003,
                      dark)
        pocket.location = (x + side * 0.135, y + 0.012, z)
        plate = slab(f"{name}p{side}", 0.2, 0.79, 0.075, 0, 0.012, 0.005,
                     metal)
        plate.location = (x + side * 0.135, y + 0.006, z)
        parts += [pocket, plate]
        for n, k in enumerate((-0.28, 0.28)):
            for piece in screw(f"{name}s{side}{n}", metal, dark,
                               0.5 + 0.7 * side + n):
                piece.location.x += x + side * 0.15
                piece.location.y += y + 0.005
                piece.location.z += z + k
                parts.append(piece)
    for k in range(5):
        pin = cylinder(f"{name}k{k}", 0.056, -0.42 + k * 0.17,
                       -0.42 + k * 0.17 + 0.157, metal)
        pin.location = (x, y - 0.012, z)
        parts.append(pin)
    return parts
