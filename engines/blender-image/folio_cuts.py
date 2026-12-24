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


def plan_lines():
    """An invented site plan filling the plate: two junctions of double
    roads, a footprint, plots, a hatched block and broken boundary
    lines. Segments in the leaf's x, z."""
    out = [((-0.95, 0.05), (-0.6, 0.39)), ((-0.87, 0.04), (-0.52, 0.38)),
           ((-0.95, 0.37), (-0.6, 0.04)), ((-0.9, 0.39), (-0.55, 0.06)),
           ((0.5, 0.03), (0.5, 0.4)), ((0.57, 0.03), (0.57, 0.4)),
           ((0.57, 0.22), (0.96, 0.22)), ((0.57, 0.16), (0.96, 0.16))]
    for x, z, w, h in ((-0.46, 0.08, 0.18, 0.13), (-0.34, 0.18, 0.22, 0.16),
                       (-0.3, 0.22, 0.14, 0.08), (0.64, 0.27, 0.28, 0.11),
                       (0.64, 0.05, 0.13, 0.08), (0.81, 0.05, 0.12, 0.08)):
        out += frame(x, z, w, h)
    for k in range(10):
        x = -0.06 + k * 0.05
        out.append(((x, 0.25), (x + 0.09, 0.39)))
    for k in range(11):
        x = -0.52 + k * 0.092
        out.append(((x, 0.035), (x + 0.05, 0.035)))
    for k in range(7):
        x = -0.02 + k * 0.07
        out.append(((x, 0.09 + k * 0.014), (x + 0.045, 0.099 + k * 0.014)))
    return out


def plan_cutters(mats):
    return [box(f"plan{i}", a, b, 0.0095, 0.009, mats)
            for i, (a, b) in enumerate(plan_lines())]
