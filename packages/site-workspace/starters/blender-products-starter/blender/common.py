"""Shared helpers for the scripted products (bpy 5.3, headless)."""
import math
import os

import bmesh
import bpy

HERE = os.path.dirname(os.path.abspath(__file__))
LAB = os.path.dirname(HERE)
TEX = os.path.join(LAB, "textures")
OUT = os.path.join(LAB, "public", "models")
SCRATCH = os.path.join(LAB, ".scratch")  # git-ignored intermediates


def reset():
    """Empty scene, metres, so every product starts clean."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.unit_settings.system = "METRIC"
    s.unit_settings.scale_length = 1.0


def material(name, base=(0.8, 0.8, 0.8, 1), rough=0.5, metal=0.0, **kw):
    """Principled PBR material. kw maps socket names to values."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = base
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    for key, val in kw.items():
        bsdf.inputs[key.replace("_", " ")].default_value = val
    return m


def image_node(mat, path, socket, srgb=True, uv_map=None):
    """Plug an image file into a Principled socket of mat."""
    nt = mat.node_tree
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = bpy.data.images.load(path)
    tex.image.colorspace_settings.name = "sRGB" if srgb else "Non-Color"
    tex.image.alpha_mode = "NONE" if srgb else tex.image.alpha_mode
    if uv_map:
        uv = nt.nodes.new("ShaderNodeUVMap")
        uv.uv_map = uv_map
        nt.links.new(uv.outputs[0], tex.inputs["Vector"])
    bsdf = nt.nodes["Principled BSDF"]
    nt.links.new(tex.outputs["Color"], bsdf.inputs[socket])
    return tex


def normal_map(mat, path, strength=1.0):
    """Tangent-space normal map from a file."""
    nt = mat.node_tree
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = bpy.data.images.load(path)
    tex.image.colorspace_settings.name = "Non-Color"
    nm = nt.nodes.new("ShaderNodeNormalMap")
    nm.inputs["Strength"].default_value = strength
    nt.links.new(tex.outputs["Color"], nm.inputs["Color"])
    bsdf = nt.nodes["Principled BSDF"]
    nt.links.new(nm.outputs["Normal"], bsdf.inputs["Normal"])


def finish(obj, mat, bevel=0.0, subsurf=0, smooth=True, angle=40):
    """Material, bevel, subdivision; modifiers applied so export is clean."""
    obj.data.materials.clear()
    obj.data.materials.append(mat)
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    if bevel:
        m = obj.modifiers.new("Bevel", "BEVEL")
        m.width, m.segments, m.limit_method = bevel, 3, "ANGLE"
        m.angle_limit = math.radians(angle)
    if subsurf:
        s = obj.modifiers.new("Sub", "SUBSURF")
        s.levels = s.render_levels = subsurf
    for mod in list(obj.modifiers):
        bpy.ops.object.modifier_apply(modifier=mod.name)
    if smooth:
        bpy.ops.object.shade_smooth()
    obj.select_set(False)
    return obj


def from_bmesh(name, bm):
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj


def lathe(name, profile, steps=64, closed=False):
    """Revolve a (radius, height) profile around Z: bottles, bases."""
    bm = bmesh.new()
    verts = [bm.verts.new((r, 0.0, z)) for r, z in profile]
    edges = [bm.edges.new((a, b)) for a, b in zip(verts, verts[1:])]
    bmesh.ops.spin(bm, geom=verts + edges, cent=(0, 0, 0), axis=(0, 0, 1),
                   angle=2 * math.pi, steps=steps)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return from_bmesh(name, bm)


def cylinder_uv(obj, turns=1.0, zmin=None, zmax=None, vturns=1.0):
    """Wrap UVs around Z: u = angle, v = height. Clean, no distortion."""
    mesh = obj.data
    uv = mesh.uv_layers.active or mesh.uv_layers.new(name="UVMap")
    zs = [v.co.z for v in mesh.vertices]
    lo = zmin if zmin is not None else min(zs)
    hi = zmax if zmax is not None else max(zs)
    for poly in mesh.polygons:
        us = []
        for li in poly.loop_indices:
            co = mesh.vertices[mesh.loops[li].vertex_index].co
            us.append((math.atan2(co.y, co.x) / (2 * math.pi)) % 1.0)
        wrap = max(us) - min(us) > 0.5
        for li, u in zip(poly.loop_indices, us):
            co = mesh.vertices[mesh.loops[li].vertex_index].co
            uu = u + 1.0 if wrap and u < 0.5 else u
            uv.data[li].uv = (uu * turns, (co.z - lo) / (hi - lo) * vturns)


def smart_uv(obj, name="UVMap", margin=0.02, angle=66):
    """Auto-unwrap into layer `name` with island margin for baking."""
    mesh = obj.data
    layer = mesh.uv_layers.get(name) or mesh.uv_layers.new(name=name)
    mesh.uv_layers.active = layer
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(angle),
                             island_margin=margin)
    bpy.ops.object.mode_set(mode="OBJECT")
    obj.select_set(False)


def parent_all(objs, name):
    root = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(root)
    for o in objs:
        o.parent = root
    return root


def face_count(objs):
    return sum(len(o.data.polygons) for o in objs if o.type == "MESH")
