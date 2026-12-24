"""Grooves cut into the folio: the seam line of every leaf and the
plan drawing engraved on the lower plate of one of them."""
import math

import bpy

FRONT = -0.05


def box(name, a, b, width, depth, mats):
    """A thin prism from a to b on the front face, to be cut away."""
    (ax, az), (bx, bz) = a, b
    length = math.hypot(bx - ax, bz - az)
    nx, nz = -(bz - az) / length * width / 2, (bx - ax) / length * width / 2
    ring = [(ax + nx, az + nz), (ax - nx, az - nz),
            (bx - nx, bz - nz), (bx + nx, bz + nz)]
    verts = [(x, FRONT - 0.01, z) for x, z in ring]
    verts += [(x, FRONT + depth, z) for x, z in ring]
    faces = [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2),
             (2, 6, 7, 3), (3, 7, 4, 0)]
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.materials.append(mats[0])
    mesh.materials.append(mats[4] if name.startswith("plan")
                          else mats[2])
    mesh.polygons.foreach_set("material_index", [1] * len(faces))
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj


def cut(target, cutters):
    """Cuts every prism out of the part and throws the prisms away."""
    bpy.context.view_layer.objects.active = target
    for cutter in cutters:
        mod = target.modifiers.new(cutter.name, "BOOLEAN")
        mod.operation, mod.solver = "DIFFERENCE", "EXACT"
        mod.object = cutter
        bpy.ops.object.modifier_apply(modifier=mod.name)
        bpy.data.objects.remove(cutter)


def frame(x, z, w, h):
    return [((x, z), (x + w, z)), ((x + w, z), (x + w, z + h)),
            ((x + w, z + h), (x, z + h)), ((x, z + h), (x, z))]


def dashed(a, b, n):
    """n short strokes along the line from a to b."""
    def at(t):
        return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)
    return [(at(k / n), at((k + 0.55) / n)) for k in range(n)]


def plan_lines():
    """An invented site plan filling the plate: road bands crossing, a
    building footprint with door openings, a dashed grid, a hatched
    block and two plots. Segments in the leaf's x, z."""
    roads = [((-0.96, 0.03), (-0.56, 0.39)), ((-0.86, 0.03), (-0.46, 0.39)),
             ((-0.96, 0.34), (-0.66, 0.03)), ((-0.93, 0.39), (-0.55, 0.03)),
             ((0.46, 0.02), (0.46, 0.4)), ((0.54, 0.02), (0.54, 0.4)),
             ((0.54, 0.24), (0.97, 0.24)), ((0.54, 0.17), (0.97, 0.17))]
    walls = [((-0.4, 0.07), (-0.14, 0.07)), ((-0.08, 0.07), (0.04, 0.07)),
             ((0.04, 0.07), (0.04, 0.2)), ((0.04, 0.2), (-0.1, 0.2)),
             ((-0.1, 0.2), (-0.1, 0.36)), ((-0.1, 0.36), (-0.3, 0.36)),
             ((-0.3, 0.36), (-0.3, 0.27)), ((-0.3, 0.27), (-0.4, 0.27)),
             ((-0.4, 0.27), (-0.4, 0.07)), ((-0.25, 0.07), (-0.25, 0.17)),
             ((-0.25, 0.21), (-0.25, 0.27)), ((-0.3, 0.27), (-0.1, 0.27))]
    hatch = [((0.07 + k * 0.036, 0.24), (0.13 + k * 0.036, 0.38))
             for k in range(9)]
    hatch += frame(0.06, 0.23, 0.37, 0.16)
    plots = frame(0.6, 0.29, 0.16, 0.09) + frame(0.79, 0.29, 0.15, 0.09)
    plots += frame(0.6, 0.04, 0.34, 0.09) + [((0.77, 0.04), (0.77, 0.13))]
    grid = dashed((-0.52, 0.035), (0.44, 0.035), 18)
    grid += dashed((-0.52, 0.385), (-0.33, 0.385), 4)
    grid += dashed((0.08, 0.14), (0.44, 0.14), 7)
    grid += dashed((0.2, 0.04), (0.2, 0.22), 4)
    grid += dashed((0.33, 0.04), (0.33, 0.22), 4)
    return roads + walls + hatch + plots + grid


def plan_cutters(mats):
    return [box(f"plan{i}", a, b, 0.009, 0.009, mats)
            for i, (a, b) in enumerate(plan_lines())]
