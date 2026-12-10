"""Depth and mask passes, rendered through a flat material override."""
import os

import bpy
import numpy as np


def near_far(job):
    sub = job["subject"]
    ds = [sum((a - b) ** 2 for a, b in zip(p["position"], sub["center"]))
          ** 0.5 for p in job["poses"]]
    return max(0.001, min(ds) - sub["radius"] * 1.2), \
        max(ds) + sub["radius"] * 1.2


def flat_material(name, build_value):
    """Emission material whose grey level is build_value(nodes, links)."""
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    em = nt.nodes.new("ShaderNodeEmission")
    comb = nt.nodes.new("ShaderNodeCombineXYZ")
    value = build_value(nt)
    for axis in ("X", "Y", "Z"):
        nt.links.new(value, comb.inputs[axis])
    nt.links.new(comb.outputs["Vector"], em.inputs["Color"])
    nt.links.new(em.outputs["Emission"], out.inputs["Surface"])
    return mat


def depth_value(near, far):
    def build(nt):
        cd = nt.nodes.new("ShaderNodeCameraData")
        mr = nt.nodes.new("ShaderNodeMapRange")
        mr.clamp = True
        mr.inputs["From Min"].default_value = near
        mr.inputs["From Max"].default_value = far
        nt.links.new(cd.outputs["View Z Depth"], mr.inputs["Value"])
        return mr.outputs["Result"]
    return build


def normal_material():
    """World-space normal as colour: n * 0.5 + 0.5."""
    mat = bpy.data.materials.new("normal")
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    em = nt.nodes.new("ShaderNodeEmission")
    geo = nt.nodes.new("ShaderNodeNewGeometry")
    mp = nt.nodes.new("ShaderNodeVectorMath")
    mp.operation = "MULTIPLY_ADD"
    mp.inputs[1].default_value = (0.5, 0.5, 0.5)
    mp.inputs[2].default_value = (0.5, 0.5, 0.5)
    nt.links.new(geo.outputs["Normal"], mp.inputs[0])
    nt.links.new(mp.outputs["Vector"], em.inputs["Color"])
    nt.links.new(em.outputs["Emission"], out.inputs["Surface"])
    return mat


def normals(sc, out, label):
    name = label + "_normal.png"
    flat_render(sc, os.path.join(out, name), normal_material(), False, 0.5)
    return name


def index_value(nt):
    oi = nt.nodes.new("ShaderNodeObjectInfo")
    mt = nt.nodes.new("ShaderNodeMath")
    mt.operation = "DIVIDE"
    mt.inputs[1].default_value = 255.0
    nt.links.new(oi.outputs["Object Index"], mt.inputs[0])
    return mt.outputs["Value"]


def flat_render(sc, path, mat, depth16, world_value):
    """One quick render with every surface replaced by the material."""
    keep = (sc.render.engine, sc.cycles.samples, sc.cycles.use_denoising,
            sc.view_settings.view_transform, sc.render.filter_size,
            sc.render.film_transparent, sc.world)
    w = bpy.data.worlds.new("flat")
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs["Color"].default_value = (
        (world_value,) * 3 + (1.0,))
    sc.world = w
    sc.render.film_transparent = False
    sc.cycles.samples = 4 if depth16 else 1
    sc.cycles.use_denoising = False
    sc.render.filter_size = 1.5 if depth16 else 0.01
    sc.view_settings.view_transform = "Raw"
    sc.render.dither_intensity = 0.0
    sc.render.image_settings.color_mode = "RGB"
    sc.render.image_settings.color_depth = "16" if depth16 else "8"
    bpy.context.view_layer.material_override = mat
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
    bpy.context.view_layer.material_override = None
    (_, sc.cycles.samples, sc.cycles.use_denoising,
     sc.view_settings.view_transform, sc.render.filter_size,
     sc.render.film_transparent, sc.world) = keep
    sc.render.image_settings.color_mode = "RGBA"
    sc.render.image_settings.color_depth = "8"


def depth(sc, out, label, nf, job):
    mat = flat_material("depth", depth_value(*nf))
    name = label + "_depth.png"
    flat_render(sc, os.path.join(out, name), mat, True, 1.0)
    return name


def save_gray(path, grey):
    h, w = grey.shape
    im = bpy.data.images.new("m", w, h, alpha=False)
    rgba = np.ones((h, w, 4), dtype=np.float32)
    rgba[..., :3] = grey[..., None]
    im.pixels.foreach_set(rgba.ravel())
    im.filepath_raw, im.file_format = path, "PNG"
    im.save()
    bpy.data.images.remove(im)


def masks(sc, out, label, job, groups):
    mat = flat_material("ids", index_value)
    ids = os.path.join(out, label + "_mask.png")
    flat_render(sc, ids, mat, False, 0.0)
    im = bpy.data.images.load(ids)
    im.colorspace_settings.name = "Non-Color"
    w, h = im.size
    px = np.empty(w * h * 4, dtype=np.float32)
    im.pixels.foreach_get(px)
    idx = np.rint(px.reshape(h, w, 4)[..., 0] * 255).astype(np.int32)
    bpy.data.images.remove(im)
    files = {"ids": label + "_mask.png", "boxes": {}, "objects": {}}
    for o in job["objects"]:
        name = "%s_mask_%s.png" % (label, o["id"])
        m = idx == o["index"]
        save_gray(os.path.join(out, name), m.astype(np.float32))
        files["objects"][o["id"]] = name
        files["boxes"][o["id"]] = box_of(m)
    return files


def box_of(m):
    """[left, top, right, bottom] in pixels from the top left, or null."""
    ys, xs = np.where(m[::-1])
    if len(ys) == 0:
        return None
    return [int(xs.min()), int(ys.min()), int(xs.max()) + 1,
            int(ys.max()) + 1]
