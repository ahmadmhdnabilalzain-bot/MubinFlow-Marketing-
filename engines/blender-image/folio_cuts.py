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
    mesh.materials.append(mats[2])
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


def plan_lines():
    """An invented site plan: two roads, plots, a hatched block and
    broken boundary lines. Segments in the leaf's x, z."""
    out = [((-0.96, 0.06), (-0.6, 0.38)), ((-0.86, 0.04), (-0.5, 0.36)),
           ((-0.96, 0.36), (-0.66, 0.06)), ((0.5, 0.04), (0.5, 0.38)),
           ((0.57, 0.04), (0.57, 0.38)), ((0.57, 0.2), (0.96, 0.2)),
           ((0.57, 0.14), (0.96, 0.14))]
    for x, z, w, h in ((-0.42, 0.09, 0.2, 0.14), (-0.3, 0.19, 0.2, 0.15),
                       (0.66, 0.25, 0.22, 0.11)):
        out += [((x, z), (x + w, z)), ((x + w, z), (x + w, z + h)),
                ((x + w, z + h), (x, z + h)), ((x, z + h), (x, z))]
    out += [((0.02 + k * 0.045, 0.24), (0.11 + k * 0.045, 0.37))
            for k in range(7)]
    for k in range(9):
        out.append(((-0.02 + k * 0.055, 0.07 + k * 0.012),
                    (0.015 + k * 0.055, 0.0776 + k * 0.012)))
    return out


def plan_cutters(mats):
    return [box(f"plan{i}", a, b, 0.01, 0.007, mats)
            for i, (a, b) in enumerate(plan_lines())]
