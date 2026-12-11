"""Texture a model and draw it, headless: python apply_textures.py job.json

job.json: model (obj/glb/ply path, or "primitive:sphere|cube|plane|torus"),
mapping ("uv" keeps the model's UVs, "box" projects from the three axes,
"camera" projects through the camera onto UVs), maps {albedo, normal,
roughness, height, ao: png path}, tile [u, v], apply_to "all" or a list
of material names, camera {loc, look, lens} (else framed from bounds),
mode "render" or "depth", size [w, h], samples, out (png path).
"""
import json
import math
import sys

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector


def load_model(spec):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    if spec.startswith("primitive:"):
        kind = spec.split(":")[1]
        add = {"sphere": bpy.ops.mesh.primitive_uv_sphere_add,
               "cube": bpy.ops.mesh.primitive_cube_add,
               "plane": bpy.ops.mesh.primitive_plane_add,
               "torus": bpy.ops.mesh.primitive_torus_add}[kind]
        add()
        bpy.ops.object.shade_smooth()
    elif spec.endswith(".obj"):
        bpy.ops.wm.obj_import(filepath=spec)
    elif spec.endswith((".glb", ".gltf")):
        bpy.ops.import_scene.gltf(filepath=spec)
    elif spec.endswith(".ply"):
        bpy.ops.wm.ply_import(filepath=spec)
    else:
        raise SystemExit(f"cannot load {spec}")
    return [o for o in bpy.context.scene.objects if o.type == "MESH"]


def image_node(nt, path, non_color):
    n = nt.nodes.new("ShaderNodeTexImage")
    n.image = bpy.data.images.load(path)
    n.image.colorspace_settings.name = "Non-Color" if non_color else "sRGB"
    return n


def textured_material(name, maps, tile, mapping):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    coord = nt.nodes.new("ShaderNodeTexCoord")
    scale = nt.nodes.new("ShaderNodeMapping")
    scale.inputs["Scale"].default_value = (tile[0], tile[1], 1)
    src = "Object" if mapping == "box" else "UV"
    nt.links.new(coord.outputs[src], scale.inputs["Vector"])

    def tex(key, non_color):
        n = image_node(nt, maps[key], non_color)
        if mapping == "box":
            n.projection, n.projection_blend = "BOX", 0.25
        nt.links.new(scale.outputs["Vector"], n.inputs["Vector"])
        return n

    if "albedo" in maps:
        nt.links.new(tex("albedo", False).outputs["Color"],
                     bsdf.inputs["Base Color"])
    if "roughness" in maps:
        nt.links.new(tex("roughness", True).outputs["Color"],
                     bsdf.inputs["Roughness"])
    if "normal" in maps:
        nm = nt.nodes.new("ShaderNodeNormalMap")
        nt.links.new(tex("normal", True).outputs["Color"], nm.inputs["Color"])
        nt.links.new(nm.outputs["Normal"], bsdf.inputs["Normal"])
    return m


def depth_material(near, far):
    m = bpy.data.materials.new("depth")
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    cam = nt.nodes.new("ShaderNodeCameraData")
    rng = nt.nodes.new("ShaderNodeMapRange")
    rng.inputs["From Min"].default_value = near
    rng.inputs["From Max"].default_value = far
    rng.inputs["To Min"].default_value = 1.0
    rng.inputs["To Max"].default_value = 0.0
    rng.clamp = True
    em = nt.nodes.new("ShaderNodeEmission")
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(cam.outputs["View Z Depth"], rng.inputs["Value"])
    nt.links.new(rng.outputs["Result"], em.inputs["Color"])
    nt.links.new(em.outputs["Emission"], out.inputs["Surface"])
    return m


def bounds(objs):
    pts = [o.matrix_world @ Vector(c) for o in objs for c in o.bound_box]
    lo = Vector((min(p[i] for p in pts) for i in range(3)))
    hi = Vector((max(p[i] for p in pts) for i in range(3)))
    return lo, hi


def make_camera(job, objs):
    lo, hi = bounds(objs)
    centre, radius = (lo + hi) / 2, max((hi - lo).length / 2, 0.01)
    c = job.get("camera") or {}
    lens = c.get("lens", 50)
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
    cam.data.lens = lens
    bpy.context.scene.collection.objects.link(cam)
    if "loc" in c:
        loc, look = Vector(c["loc"]), Vector(c.get("look", centre))
    else:
        d = radius * 2.6 * (lens / 35)
        loc = centre + Vector((d * 0.6, -d * 0.8, d * 0.4))
        look = centre
    cam.location = loc
    cam.rotation_euler = (look - loc).to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.camera = cam
    return cam, (look - loc).length, radius


def project_uvs(objs, cam):
    sc = bpy.context.scene
    for o in objs:
        me = o.data
        layer = me.uv_layers.new(name="camera")
        me.uv_layers.active = layer
        for loop in me.loops:
            v = o.matrix_world @ me.vertices[loop.vertex_index].co
            p = world_to_camera_view(sc, cam, v)
            layer.data[loop.index].uv = (p.x, p.y)


def lights():
    sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN"))
    sun.data.energy = 3.0
    sun.rotation_euler = (math.radians(50), 0, math.radians(35))
    bpy.context.scene.collection.objects.link(sun)
    w = bpy.data.worlds.new("w")
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = (
        0.55, 0.6, 0.7, 1)
    bpy.context.scene.world = w


def main():
    job = json.load(open(sys.argv[sys.argv.index("--") + 1
                                  if "--" in sys.argv else -1]))
    objs = load_model(job["model"])
    cam, dist, radius = make_camera(job, objs)
    mapping, mode = job.get("mapping", "uv"), job.get("mode", "render")
    if mapping == "camera":
        project_uvs(objs, cam)
    only = job.get("apply_to", "all")
    for o in objs:
        slots = o.material_slots or [None]
        if not o.material_slots:
            o.data.materials.append(None)
        for i, s in enumerate(o.material_slots):
            if mode == "depth":
                o.material_slots[i].material = depth_material(
                    max(dist - radius, 0.01), dist + radius)
            elif only == "all" or (s.material and s.material.name in only):
                o.material_slots[i].material = textured_material(
                    f"tex{i}", job["maps"], job.get("tile", [1, 1]), mapping)
    lights()
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.samples = job.get("samples", 32)
    sc.cycles.use_denoising = False
    sc.cycles.device = "CPU"
    sc.render.resolution_x, sc.render.resolution_y = job.get(
        "size", [768, 768])
    sc.render.resolution_percentage = 100
    sc.render.image_settings.file_format = "PNG"
    sc.view_settings.view_transform = (
        "Standard" if mode == "depth" else "Khronos PBR Neutral")
    if mode == "depth":
        sc.world.node_tree.nodes["Background"].inputs[0].default_value = (
            0, 0, 0, 1)
    sc.render.filepath = job["out"]
    bpy.ops.render.render(write_still=True)


main()
