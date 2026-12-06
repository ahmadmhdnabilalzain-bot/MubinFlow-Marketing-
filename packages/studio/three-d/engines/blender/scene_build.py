"""Builds the Blender scene from a compiled shot (see src/compile.ts).

The description is Y-up, centimetres. Blender is Z-up, so a point
(x, y, z) becomes (x, -z, y). One Blender unit is one centimetre.
"""
import math
import os

import bpy
import mathutils


def yup(p):
    return (p[0], -p[2], p[1])


def srgb_to_linear(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def hex_linear(h, alpha=1.0):
    v = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(srgb_to_linear(x) for x in v) + (alpha,)


def hex_rgb_linear(c):
    return tuple(srgb_to_linear(x) for x in c) + (1.0,)


def make_mesh(name, m):
    pos = m["positions"]
    verts = [yup(pos[i:i + 3]) for i in range(0, len(pos), 3)]
    idx = m["indices"]
    # Winding is kept: the axis change is a rotation, not a mirror.
    faces = [tuple(idx[i:i + 3]) for i in range(0, len(idx), 3)]
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    nrm = m["normals"]
    me.normals_split_custom_set_from_vertices(
        [yup(nrm[i:i + 3]) for i in range(0, len(nrm), 3)])
    uv = me.uv_layers.new(name="uv")
    uvs = m["uvs"]
    for loop in me.loops:
        k = loop.vertex_index * 2
        uv.data[loop.index].uv = (uvs[k], uvs[k + 1])
    cols = m.get("colors")
    if cols:
        ca = me.color_attributes.new("col", "FLOAT_COLOR", "POINT")
        for k in range(len(me.vertices)):
            ca.data[k].color = hex_rgb_linear(cols[k * 3:k * 3 + 3])
    for poly in me.polygons:
        poly.use_smooth = True
        tri = poly.index * 3
        for g in m["groups"]:
            if g["start"] <= tri * 1 < g["start"] + g["count"]:
                poly.material_index = g["part"]
    return me


def bump_nodes(nt, bsdf, strength, scale):
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 1.0 / max(scale, 1e-3)
    noise.inputs["Detail"].default_value = 6
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = strength
    bump.inputs["Distance"].default_value = scale * 0.5
    nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])


def variation_nodes(nt, bsdf, mat, base_rgb, rough):
    """Roughness and colour that vary across the surface, in cm."""
    pos = nt.nodes.new("ShaderNodeNewGeometry")
    rv, cv = mat.get("roughnessVariation", 0), mat.get("colorVariation", 0)
    vs = mat.get("variationScale", 6)
    if rv > 0:
        n = nt.nodes.new("ShaderNodeTexNoise")
        n.inputs["Scale"].default_value = 1.0 / vs
        n.inputs["Detail"].default_value = 5
        n.inputs["Roughness"].default_value = 0.6
        m = nt.nodes.new("ShaderNodeMath")
        m.operation = "MULTIPLY_ADD"
        m.use_clamp = True
        nt.links.new(pos.outputs["Position"], n.inputs["Vector"])
        nt.links.new(n.outputs["Fac"], m.inputs[0])
        m.inputs[1].default_value = 3.2 * rv * rough
        m.inputs[2].default_value = rough - 1.6 * rv * rough
        nt.links.new(m.outputs[0], bsdf.inputs["Roughness"])
    if cv > 0:
        n = nt.nodes.new("ShaderNodeTexNoise")
        n.inputs["Scale"].default_value = 1.0 / vs
        n.inputs["Detail"].default_value = 5
        n.noise_dimensions = "4D"
        n.inputs["W"].default_value = 3.7
        mx = nt.nodes.new("ShaderNodeMix")
        mx.data_type = "RGBA"
        mx.blend_type = "MULTIPLY"
        mx.inputs[0].default_value = 1.0
        m = nt.nodes.new("ShaderNodeMath")
        m.operation = "MULTIPLY_ADD"
        nt.links.new(pos.outputs["Position"], n.inputs["Vector"])
        nt.links.new(n.outputs["Fac"], m.inputs[0])
        m.inputs[1].default_value = 3.2 * cv
        m.inputs[2].default_value = 1.0 - 1.6 * cv
        nt.links.new(m.outputs[0], mx.inputs[7])
        mx.inputs[6].default_value = base_rgb
        nt.links.new(mx.outputs[2], bsdf.inputs["Base Color"])


def make_material(name, mat, per_instance, texture_dir, metal_caps=False):
    ma = bpy.data.materials.new(name)
    ma.use_nodes = True
    nt = ma.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    base = hex_linear(mat["baseColor"])
    bsdf.inputs["Base Color"].default_value = base
    if per_instance:
        info = nt.nodes.new("ShaderNodeObjectInfo")
        nt.links.new(info.outputs["Color"], bsdf.inputs["Base Color"])
    tex = mat.get("texture")
    if tex and not metal_caps:
        img = bpy.data.images.load(os.path.join(texture_dir, tex))
        node = nt.nodes.new("ShaderNodeTexImage")
        node.image = img
        nt.links.new(node.outputs["Color"], bsdf.inputs["Base Color"])
    r, met = mat["roughness"], mat["metallic"]
    cc, ccr = mat["clearcoat"], mat["clearcoatRoughness"]
    if metal_caps:
        base, r, met, cc = hex_linear("#cfd0d4"), 0.28, 1.0, 0.0
        bsdf.inputs["Base Color"].default_value = base
    bsdf.inputs["Roughness"].default_value = r
    bsdf.inputs["Metallic"].default_value = met
    bsdf.inputs["Coat Weight"].default_value = cc
    bsdf.inputs["Coat Roughness"].default_value = ccr
    if mat["bumpStrength"] > 0 and not metal_caps:
        bump_nodes(nt, bsdf, mat["bumpStrength"], mat["bumpScale"])
    if not metal_caps and not per_instance and not tex:
        variation_nodes(nt, bsdf, mat, base, r)
    return ma


def make_part(name, part, texture_dir):
    """A material of a model that carries its own: picture and glow."""
    p = dict(part["material"])
    ma = make_material(name, p, False, texture_dir)
    if part.get("texture"):
        nt = ma.node_tree
        bsdf = nt.nodes["Principled BSDF"]
        img = bpy.data.images.load(os.path.join(texture_dir, part["texture"]))
        node = nt.nodes.new("ShaderNodeTexImage")
        node.image = img
        nt.links.new(node.outputs["Color"], bsdf.inputs["Base Color"])
        if part.get("glow", 0) > 0:
            nt.links.new(node.outputs["Color"],
                         bsdf.inputs["Emission Color"])
            bsdf.inputs["Emission Strength"].default_value = part["glow"]
    return ma


def add_backdrop(job):
    b = job.get("backdrop")
    if not b:
        return None
    me = make_mesh("backdrop", b["mesh"])
    ma = bpy.data.materials.new("backdrop")
    ma.use_nodes = True
    nt = ma.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    attr = nt.nodes.new("ShaderNodeAttribute")
    attr.attribute_name = "col"
    if b["unlit"]:
        for n in list(nt.nodes):
            if n.type not in ("OUTPUT_MATERIAL", "ATTRIBUTE"):
                nt.nodes.remove(n)
        em = nt.nodes.new("ShaderNodeEmission")
        nt.links.new(attr.outputs["Color"], em.inputs["Color"])
        nt.links.new(em.outputs[0], nt.nodes["Material Output"].inputs[0])
    else:
        nt.links.new(attr.outputs["Color"], bsdf.inputs["Base Color"])
        bsdf.inputs["Roughness"].default_value = b["material"]["roughness"]
        bump_nodes(nt, bsdf, 0.1, 0.12)
    me.materials.append(ma)
    ob = bpy.data.objects.new("backdrop", me)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def add_objects(job, texture_dir):
    shot, bodies = job["shot"], {}
    meshes = {}
    for o in shot["objects"]:
        me = make_mesh(o["id"], job["meshes"][o["id"]]["mesh"])
        per = o["count"] > 1 or o["material"]["colorJitter"] > 0
        parts = job.get("parts", {}).get(o["id"])
        if parts:
            for k, p in enumerate(parts):
                me.materials.append(make_part("%s-%d" % (o["id"], k), p,
                                              texture_dir))
            meshes[o["id"]] = (me, o)
            continue
        me.materials.append(make_material(
            o["id"], o["material"], per, texture_dir))
        if o["model"]["kind"] == "can":
            me.materials.append(make_material(
                o["id"] + "-caps", o["material"], False, texture_dir, True))
        meshes[o["id"]] = (me, o)
    for i, ins in enumerate(job["instances"]):
        me, o = meshes[ins["object"]]
        ob = bpy.data.objects.new(ins["name"], me)
        bpy.context.scene.collection.objects.link(ob)
        ob.location = yup(ins["position"])
        q = ins["quaternion"]
        qy = (q[3], q[0], -q[2], q[1])
        ob.rotation_mode = "QUATERNION"
        ob.rotation_quaternion = qy
        ob.scale = (ins["scale"],) * 3
        ob.color = hex_linear(ins["color"])
        bodies.setdefault(ins["object"], []).append(ob)
    return bodies, meshes


def add_surface(shot, texture_dir):
    s = shot.get("surface")
    if not s:
        return None
    bpy.ops.mesh.primitive_cube_add(size=1)
    ob = bpy.context.active_object
    ob.name = "surface"
    ob.scale = (s["size"], s["size"], 20)
    ob.location = (0, 0, s["y"] - 10)
    ob.data.materials.append(make_material(
        "surface", s["material"], False, texture_dir))
    return ob


def add_walls(shot):
    """Invisible walls that keep the simulation inside the frame."""
    s = shot.get("surface") or {}
    b = s.get("bounds")
    walls = []
    if not b:
        return walls
    h, t = b["height"], 10.0
    spec = [((b["halfX"] + t / 2, 0), (t, 2 * b["halfZ"] + 2 * t)),
            ((-b["halfX"] - t / 2, 0), (t, 2 * b["halfZ"] + 2 * t)),
            ((0, b["halfZ"] + t / 2), (2 * b["halfX"] + 2 * t, t)),
            ((0, -b["halfZ"] - t / 2), (2 * b["halfX"] + 2 * t, t))]
    for k, ((x, z), (sx, sz)) in enumerate(spec):
        bpy.ops.mesh.primitive_cube_add(size=1)
        ob = bpy.context.active_object
        ob.name = "wall%d" % k
        ob.scale = (sx, sz, h)
        ob.location = (x, -(z + b["centerZ"]), s["y"] + h / 2)
        ob.hide_render = True
        walls.append(ob)
    return walls


def add_env(env):
    w = bpy.data.worlds.new("world")
    bpy.context.scene.world = w
    w.use_nodes = True
    bg = w.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value = hex_linear(env["ambient"])
    bg.inputs["Strength"].default_value = env["ambientStrength"]
    for i, p in enumerate(env["panels"]):
        bpy.ops.mesh.primitive_plane_add(size=1)
        ob = bpy.context.active_object
        ob.name = "panel%d" % i
        ob.scale = (p["size"][0], p["size"][1], 1)
        ob.location = yup(p["position"])
        d = mathutils.Vector(yup([0, 0, 0])) - ob.location
        ob.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
        ma = bpy.data.materials.new(ob.name)
        ma.use_nodes = True
        nt = ma.node_tree
        for n in list(nt.nodes):
            nt.nodes.remove(n)
        em = nt.nodes.new("ShaderNodeEmission")
        em.inputs["Color"].default_value = hex_linear(p["color"])
        em.inputs["Strength"].default_value = p["radiance"]
        out = nt.nodes.new("ShaderNodeOutputMaterial")
        nt.links.new(em.outputs[0], out.inputs[0])
        ob.data.materials.append(ma)
        ob.visible_camera = False
        ob.visible_shadow = False


def make_linear(ob):
    """Blender 5 keeps curves in layered actions: set every key linear."""
    ad = ob.animation_data
    if not ad or not ad.action:
        return
    for layer in ad.action.layers:
        for strip in layer.strips:
            bag = strip.channelbag(ad.action_slot)
            for fc in (bag.fcurves if bag else []):
                for kp in fc.keyframe_points:
                    kp.interpolation = "LINEAR"
