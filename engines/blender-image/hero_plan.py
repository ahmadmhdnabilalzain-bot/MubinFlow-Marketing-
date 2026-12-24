"""The plan milled into the third leaf: an invented site, cut with depth
into a plate of its own. Drawn in a 1 x 1 box, scaled to the plate."""
import math

import bpy


def walls():
    def path(*p, close=False):
        q = list(p) + ([p[0]] if close else [])
        return list(zip(q, q[1:]))
    lines = path((.03, .05), (.97, .05), (.97, .95), (.03, .95), close=True)
    lines += path((.08, .2), (.3, .2), (.3, .42), (.38, .42), (.38, .82),
                  (.08, .82), close=True)
    lines += path((.46, .55), (.46, .84), (.56, .9), (.68, .9), (.7, .55),
                  close=True)
    lines += path((.5, .62), (.62, .62), (.62, .78), (.5, .78), close=True)
    lines += path((.46, .14), (.92, .14), (.92, .42), (.46, .42), close=True)
    lines += path((.77, .55), (.92, .55), (.92, .86), (.8, .86))
    lines += path((.02, .66), (.08, .66)) + path((.38, .5), (.46, .5))
    lines += [((.11 + k * .028, .5), (.17 + k * .028, .76))
              for k in range(7)]
    lines += [((.5 + k * .045, .18), (.54 + k * .045, .38))
              for k in range(9)]
    lines += [((.08 + k * .06, .1), (.11 + k * .06, .1)) for k in range(14)]
    lines += [((.42, .12 + k * .085), (.42, .16 + k * .085))
              for k in range(9)]
    lines += [((.72 + .08 * math.cos(a / 8 * math.tau),
                .72 + .1 * math.sin(a / 8 * math.tau)),
               (.72 + .08 * math.cos((a + 1) / 8 * math.tau),
                .72 + .1 * math.sin((a + 1) / 8 * math.tau)))
              for a in range(8)]
    for x0, z0, x1, z1 in ((.11, .23, .27, .39), (.11, .62, .35, .79),
                           (.49, .17, .89, .39), (.8, .58, .89, .83)):
        lines += path((x0, z0), (x1, z0), (x1, z1), (x0, z1), close=True)
    lines += [((.06 + k * .044, .9), (.06 + k * .044, .93))
              for k in range(9)]
    lines += [((.06, .915), (.42, .915)), ((.72, .93), (.95, .93))]
    lines += [((.945, .1 + k * .06), (.965, .1 + k * .06))
              for k in range(14)]
    return lines


def groove(name, a, b, width, depth, y):
    (ax, az), (bx, bz) = a, b
    length = math.hypot(bx - ax, bz - az)
    nx, nz = -(bz - az) / length * width / 2, (bx - ax) / length * width / 2
    ex, ez = (bx - ax) / length * width / 2, (bz - az) / length * width / 2
    ring = [(ax + nx - ex, az + nz - ez), (ax - nx - ex, az - nz - ez),
            (bx - nx + ex, bz - nz + ez), (bx + nx + ex, bz + nz + ez)]
    verts = [(x, y - 0.05, z) for x, z in ring]
    verts += [(x, y + depth, z) for x, z in ring]
    faces = [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2),
             (2, 6, 7, 3), (3, 7, 4, 0)]
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj


def mill(plate, w, h, front, mat):
    """Cuts the drawing into the plate's front face."""
    bpy.context.view_layer.objects.active = plate
    for i, (a, b) in enumerate(walls()):
        cutter = groove(f"g{i}", ((a[0] - .5) * w, (a[1] - .5) * h),
                        ((b[0] - .5) * w, (b[1] - .5) * h), 0.02, 0.035, front)
        cutter.data.materials.append(mat)
        mod = plate.modifiers.new("cut", "BOOLEAN")
        mod.operation, mod.solver = "DIFFERENCE", "EXACT"
        mod.object = cutter
        mod.material_mode = "TRANSFER"
        bpy.ops.object.modifier_apply(modifier=mod.name)
        bpy.data.objects.remove(cutter)
