"""Product 3: smartphone with a real app screen as an emissive map."""
import math
import os

import bmesh
import bpy

import common as c

W, L, T = 0.0715, 0.1475, 0.0078  # width, length, thickness (metres)


def outline(w, h, r, n=14):
    """Rounded-rectangle outline, counter-clockwise."""
    pts = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90),
                       (-w / 2 + r, -h / 2 + r, 180),
                       (w / 2 - r, -h / 2 + r, 270)):
        for i in range(n + 1):
            a = math.radians(a0 + 90 * i / n)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts


def slab(name, w, h, r, t, z0, mat, planar_uv=False):
    """Extruded rounded rectangle from z0 up to z0 + t."""
    bm = bmesh.new()
    vs = [bm.verts.new((x, y, z0)) for x, y in outline(w, h, r)]
    face = bm.faces.new(vs)
    ext = bmesh.ops.extrude_face_region(bm, geom=[face])
    top = [v for v in ext["geom"] if isinstance(v, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, verts=top, vec=(0, 0, t))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    obj = c.from_bmesh(name, bm)
    obj.data.materials.append(mat)
    if planar_uv:
        _planar_uv(obj, w, h)
    return obj


def _planar_uv(obj, w, h):
    mesh = obj.data
    uv = mesh.uv_layers.new(name="UVMap")
    for poly in mesh.polygons:
        for li in poly.loop_indices:
            co = mesh.vertices[mesh.loops[li].vertex_index].co
            uv.data[li].uv = (co.x / w + 0.5, co.y / h + 0.5)


def titanium():
    return c.material("TitaniumFrame", (0.20, 0.21, 0.23, 1), rough=0.34,
                      metal=1.0)


def build_screen():
    # anti-reflective coating: a weak specular keeps the screen readable
    mat = c.material("ScreenEmissive", (0, 0, 0, 1), rough=0.12,
                     Specular_IOR_Level=0.05, Emission_Strength=1.0)
    tex = c.image_node(mat, os.path.join(c.TEX, "screen.png"),
                       "Emission Color")
    tex.interpolation = "Linear"
    obj = slab("PhoneScreen", W - 0.0036, L - 0.0036, 0.0088, 0.00012,
               T / 2 + 0.00004, mat, planar_uv=True)
    return c.finish(obj, mat)


def build_body():
    obj = slab("PhoneFrame", W, L, 0.0105, T, -T / 2, titanium())
    c.finish(obj, titanium(), bevel=0.0007)
    return obj


def build_glass():
    front = c.material("BezelGlass", (0.01, 0.01, 0.012, 1), rough=0.1,
                       Specular_IOR_Level=0.3)
    back = c.material("BackGlass", (0.16, 0.20, 0.30, 1), rough=0.55)
    f = slab("PhoneFront", W - 0.0012, L - 0.0012, 0.0097, 0.0001,
             T / 2 - 0.00002, front)
    b = slab("PhoneBack", W - 0.0012, L - 0.0012, 0.0097, 0.0001,
             -T / 2 - 0.00008, back)
    return [c.finish(f, front), c.finish(b, back)]


def build_camera():
    """Raised plate with three lenses and a flash, on the back."""
    plate = slab("CameraPlate", 0.032, 0.032, 0.008, 0.0016,
                 -T / 2 - 0.0016, c.material("CamGlass", (0.1, 0.12, 0.17, 1),
                                             rough=0.15))
    c.finish(plate, plate.data.materials[0], bevel=0.0004)
    parts = [plate]
    for x, y in ((-0.0075, 0.0075), (0.0075, 0.0075), (-0.0075, -0.0075)):
        parts += _lens(x, y)
    return parts


def _lens(x, y):
    z = -T / 2 - 0.0016
    rim = c.material("LensRim", (0.55, 0.55, 0.57, 1), rough=0.3, metal=1.0)
    glass = c.material("LensGlass", (0.02, 0.025, 0.04, 1), rough=0.04,
                       Coat_Weight=1.0)
    out = []
    for name, rad, depth, mat in (("Rim", 0.0067, 0.0014, rim),
                                  ("Lens", 0.0050, 0.0016, glass)):
        bpy.ops.mesh.primitive_cylinder_add(
            radius=rad, depth=depth, vertices=48,
            location=(x, y, z - depth / 2 + 0.0001))
        o = bpy.context.active_object
        o.name = f"Cam{name}"
        out.append(c.finish(o, mat, bevel=0.0003))
    return out


def build():
    parts = [build_body(), build_screen()] + build_glass() + build_camera()
    bpy.ops.object.select_all(action="DESELECT")
    bpy.ops.object.select_all(action="DESELECT")
    for o in parts:
        o.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.transform_apply(location=True)  # bake, origin at 0
    for o in parts:
        o.rotation_euler[0] = math.radians(90)
    bpy.ops.object.transform_apply(rotation=True)
    for o in parts:
        o.select_set(False)
    return parts
