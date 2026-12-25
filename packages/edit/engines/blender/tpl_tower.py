# Tower reveal: sky and sun (multiple-scattering), a tower rising floor by floor
# (a client model is shown whole when given), a camera that climbs
# and turns, an Arabic title laid on at the end. The title is a
# picture made outside Blender (shaped Arabic), never Blender text.
import math

import bpy
import tpl_util as U


def stand_in(floors, floor_h, twist_deg):
    objs = []
    glass = U.principled("Glass", (0.30, 0.45, 0.55, 1), 0.08, 0.6)
    for i in range(floors):
        k = i / max(floors - 1, 1)
        s = 1.0 - 0.38 * k ** 1.3
        bpy.ops.mesh.primitive_cube_add(size=1,
            location=(0, 0, floor_h * (i + 0.5)))
        o = bpy.context.object
        o.scale = (26 * s, 26 * s, floor_h * 0.94)
        o.rotation_euler[2] = math.radians(twist_deg * k)
        o.data.materials.append(glass)
        objs.append(o)
    return objs


def reveal(objs, frames, rise_share):
    """Floors grow in from nothing, bottom to top, over the first part
    of the film. Floors not yet reached are scaled to zero, so none
    hangs in the air."""
    n = len(objs)
    span = frames * rise_share
    for i, o in enumerate(objs):
        full = tuple(o.scale)
        f0 = 1 + span * i / n
        for f, k in ((1, 0.0), (f0, 0.0), (f0 + span * 0.12, 1.0)):
            o.scale = tuple(v * k for v in full)
            o.keyframe_insert("scale", frame=max(int(f), 1))


def sky(sun_el, sun_az):
    w = bpy.data.worlds.new("Sky")
    w.use_nodes = True
    n = w.node_tree.nodes
    t = n.new("ShaderNodeTexSky")
    t.sky_type = "MULTIPLE_SCATTERING"
    t.sun_elevation = math.radians(sun_el)
    t.sun_rotation = math.radians(sun_az)
    t.sun_size = math.radians(1.2)
    t.ground_albedo = 0.35
    w.node_tree.links.new(t.outputs[0], n["Background"].inputs[0])
    bpy.context.scene.world = w
    return t


def ground(size):
    bpy.ops.mesh.primitive_plane_add(size=size)
    g = bpy.context.object
    g.data.materials.append(U.principled("Sand", (0.20, 0.15, 0.10, 1), 0.9))


def title_plane(cam, path, frames, w_m):
    bpy.ops.mesh.primitive_plane_add(size=1)
    p = bpy.context.object
    p.parent = cam
    cam.data.sensor_fit = "HORIZONTAL"
    img = bpy.data.images.load(path)
    ratio = img.size[1] / img.size[0]
    p.scale = (w_m, w_m * ratio, 1)
    p.location = (0, -1.25, -3.0)
    m = bpy.data.materials.new("Title")
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    tx = nt.nodes.new("ShaderNodeTexImage")
    tx.image = img
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Strength"].default_value = 1.0
    tr = nt.nodes.new("ShaderNodeBsdfTransparent")
    mix = nt.nodes.new("ShaderNodeMixShader")
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(tx.outputs["Color"], em.inputs["Color"])
    vf = nt.nodes.new("ShaderNodeValue")
    mu = nt.nodes.new("ShaderNodeMath")
    mu.operation = "MULTIPLY"
    nt.links.new(tx.outputs["Alpha"], mu.inputs[0])
    nt.links.new(vf.outputs[0], mu.inputs[1])
    nt.links.new(mu.outputs[0], mix.inputs["Fac"])
    nt.links.new(tr.outputs[0], mix.inputs[1])
    nt.links.new(em.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs[0])
    p.data.materials.append(m)
    fade(vf.outputs[0], frames)


def fade(out, frames):
    """Alpha 0 to 1 between 72% and 88% of the film."""
    s = out.node.outputs[0]
    for f, v in ((frames * 0.72, 0.0), (frames * 0.88, 1.0)):
        out.default_value = v
        out.node.outputs[0].default_value = v
        out.node.id_data.keyframe_insert(
            'nodes["%s"].outputs[0].default_value' % out.node.name,
            frame=int(f))


def main():
    j = U.job()
    if not j.get("model"):
        U.shapes_only_for_a_test(j)
    sc = U.start(j, j.get("engine", "CYCLES"))
    sky(j["sun_elevation"], j["sun_azimuth"])
    sc.view_settings.view_transform = "AgX"
    ground(1000000)
    if j.get("model"):
        objs = U.import_model(j["model"])
    else:
        objs = stand_in(j["floors"], j["floor_h_m"], j["twist_deg"])
        reveal(objs, j["frames"], 0.62)
    lo, hi = U.bounds(objs) if j.get("model") else (None, None)
    top = j["floors"] * j["floor_h_m"]
    cam, aim = U.camera((70, -170, 12), (0, 0, top * 0.4), j["lens"])
    cam.data.clip_end = 2000000
    orbit(cam, aim, j, top)
    sun = bpy.data.lights.new("Sun", "SUN")
    sun.angle = math.radians(1.2)
    so = bpy.data.objects.new("Sun", sun)
    sc.collection.objects.link(so)
    so.rotation_euler = (math.radians(90 - j["sun_elevation"]), 0,
                         math.radians(j["sun_azimuth"]))
    if j.get("title_png"):
        title_plane(cam, j["title_png"], j["frames"], 2.3)
    U.render(sc, j, j["out"], j.get("stills"))
    U.report(j, {"floors": j["floors"], "frames": j["frames"],
                 "title": bool(j.get("title_png"))})


def orbit(cam, aim, j, top):
    """Slow climb and quarter turn round the tower, aim rising."""
    r = 190
    for f, (ang, z, zt) in ((1, (-65, 6, top * 0.3)),
                            (j["frames"], (-20, top * 0.3, top * 0.82))):
        a = math.radians(ang)
        cam.location = (r * math.sin(a + 0.6), -r * math.cos(a + 0.6), z)
        aim.location.z = zt
        cam.keyframe_insert("location", frame=f)
        aim.keyframe_insert("location", frame=f)


main()
