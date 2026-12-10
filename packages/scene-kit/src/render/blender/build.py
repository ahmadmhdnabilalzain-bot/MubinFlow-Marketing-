"""Builds the scene from a job: meshes, models, floor, lights, camera."""
import math
import os

import bpy
from mathutils import Vector

IMPORTERS = {
    ".glb": lambda p: bpy.ops.import_scene.gltf(filepath=p),
    ".gltf": lambda p: bpy.ops.import_scene.gltf(filepath=p),
    ".obj": lambda p: bpy.ops.wm.obj_import(filepath=p),
    ".stl": lambda p: bpy.ops.wm.stl_import(filepath=p),
    ".ply": lambda p: bpy.ops.wm.ply_import(filepath=p),
}


def srgb_to_linear(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def hex_linear(h, a=1.0):
    h = h.lstrip("#")
    rgb = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(srgb_to_linear(v) for v in rgb) + (a,)


def make_material(name, m):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    b = mat.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = hex_linear(m["color"])
    b.inputs["Metallic"].default_value = m["metallic"]
    b.inputs["Roughness"].default_value = m["roughness"]
    if m["emission"] > 0:
        b.inputs["Emission Color"].default_value = hex_linear(m["color"])
        b.inputs["Emission Strength"].default_value = m["emission"]
    return mat


def set_material(ob, mat):
    ob.data.materials.clear()
    ob.data.materials.append(mat)


def mesh_object(o):
    me = bpy.data.meshes.new(o["id"])
    me.from_pydata([tuple(v) for v in o["mesh"]["vertices"]], [],
                   [tuple(f) for f in o["mesh"]["faces"]])
    me.update()
    ob = bpy.data.objects.new(o["id"], me)
    bpy.context.scene.collection.objects.link(ob)
    if o["mesh"].get("smooth"):
        for p in me.polygons:
            p.use_smooth = True
    if o["bevelM"] > 0:
        md = ob.modifiers.new("bevel", "BEVEL")
        md.width, md.segments, md.limit_method = o["bevelM"], 3, "ANGLE"
    set_material(ob, make_material(o["id"], o["material"]))
    return [ob]


def import_model(path):
    ext = os.path.splitext(path)[1].lower()
    before = set(bpy.data.objects)
    IMPORTERS[ext](path)
    new = [x for x in bpy.data.objects if x not in before]
    return new


def model_world_bounds(objs):
    pts = []
    for ob in objs:
        if ob.type == "MESH":
            pts += [ob.matrix_world @ Vector(c) for c in ob.bound_box]
    lo = [min(p[i] for p in pts) for i in range(3)]
    hi = [max(p[i] for p in pts) for i in range(3)]
    return lo, hi


def model_objects(o):
    objs = import_model(o["path"])
    root = bpy.data.objects.new(o["id"], None)
    bpy.context.scene.collection.objects.link(root)
    for ob in objs:
        if ob.parent is None:
            ob.parent = root
    root.scale = (o["scale"],) * 3
    root.rotation_euler[2] = math.radians(o["rotationZDeg"])
    root.location = o["offset"]
    meshes = [x for x in objs if x.type == "MESH"]
    if o["material"]:
        mat = make_material(o["id"], o["material"])
        for ob in meshes:
            set_material(ob, mat)
    return meshes


def add_objects(job):
    groups = {}
    for o in job["objects"]:
        obs = mesh_object(o) if o["kind"] == "mesh" else model_objects(o)
        for ob in obs:
            ob.pass_index = o["index"]
        groups[o["id"]] = obs
    return groups


def add_floor(job):
    f = job["floor"]
    if not f:
        return
    r = job["subject"]["radius"] * 30
    me = bpy.data.meshes.new("floor")
    me.from_pydata([(-r, -r, 0), (r, -r, 0), (r, r, 0), (-r, r, 0)], [],
                   [(0, 1, 2, 3)])
    ob = bpy.data.objects.new("floor", me)
    bpy.context.scene.collection.objects.link(ob)
    ob.is_shadow_catcher = f["shadowCatcher"]
    set_material(ob, make_material("floor", {
        "color": f["color"], "metallic": 0, "roughness": 0.6,
        "emission": 0}))


def look_at(ob, target):
    d = Vector(target) - ob.location
    ob.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()


def add_lights(job):
    sub = job["subject"]
    for i, l in enumerate(job["lights"]):
        kind = {"area": "AREA", "sun": "SUN", "point": "POINT"}[l["kind"]]
        ld = bpy.data.lights.new("l%d" % i, kind)
        ld.color = hex_linear(l.get("color", "#ffffff"))[:3]
        ld.energy = l["energy"] if kind != "SUN" else l["energy"] / 100
        if kind == "AREA":
            ld.size = l["size"]
        ob = bpy.data.objects.new("l%d" % i, ld)
        bpy.context.scene.collection.objects.link(ob)
        ob.location = l["position"]
        look_at(ob, l.get("target", sub["center"]))


def add_camera(job):
    c = job["camera"]
    cam = bpy.data.cameras.new("cam")
    cam.sensor_fit = "VERTICAL"
    cam.sensor_height = 24.0
    cam.lens = 12.0 / math.tan(math.radians(c["fovDeg"]) / 2)
    cam.clip_start, cam.clip_end = 0.001, 100.0
    if c["fstop"]:
        cam.dof.use_dof = True
        cam.dof.aperture_fstop = c["fstop"]
    ob = bpy.data.objects.new("cam", cam)
    bpy.context.scene.collection.objects.link(ob)
    bpy.context.scene.camera = ob
    return ob


def aim(cam, pose, focus):
    cam.location = pose["position"]
    look_at(cam, pose["lookAt"])
    if cam.data.dof.use_dof:
        cam.data.dof.focus_distance = (
            Vector(focus) - cam.location).length


def make_world(bg):
    """Colour, or an HDRI image for light and backdrop."""
    world = bpy.data.worlds.new("w")
    world.use_nodes = True
    nt = world.node_tree
    n = nt.nodes["Background"]
    n.inputs["Color"].default_value = hex_linear(bg.get("color", "#000000"))
    n.inputs["Strength"].default_value = bg.get("strength", 1.0)
    if "hdri" in bg:
        env = nt.nodes.new("ShaderNodeTexEnvironment")
        env.image = bpy.data.images.load(bg["hdri"])
        nt.links.new(env.outputs["Color"], n.inputs["Color"])
    return world
