"""The folio of hero_still.py for the browser: the still's light and metal
thrown onto the model from the still's own camera, so at rest the live
3D is the still. Screens stay out: the page lays the real ones in.

Run: python -I hero_export.py SCREENS_DIR OUT.glb [samples] [width]
The model carries: leaf0.. (poses), screen0.. (w, h), the ground shadow and
`view` (camera distance and angle, the folio's frame).
"""
import math
import os
import sys
import tempfile

import bpy
import numpy as np
from mathutils import Matrix

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.append(HERE)
from hero_still import build  # noqa: E402
from hero_relief import flatten  # noqa: E402



def render(path):
    scene = bpy.context.scene
    scene.render.filepath = path
    scene.render.image_settings.color_mode = "RGBA"
    bpy.ops.render.render(write_still=True)
    return bpy.data.images.load(path)


def seen(objects, value):
    for obj in objects:
        obj.visible_camera = value


def painted(name, image, clear):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nodes, links = m.node_tree.nodes, m.node_tree.links
    tex = nodes.new("ShaderNodeTexImage")
    tex.image, tex.extension = image, "EXTEND"
    b = nodes["Principled BSDF"]
    links.new(tex.outputs["Color"], b.inputs["Base Color"])
    if clear:
        links.new(tex.outputs["Alpha"], b.inputs["Alpha"])
    return m


def project(obj, mat, d, size):
    """UVs: where the still's camera sees each corner."""
    mesh = obj.data
    mesh.materials.clear()
    mesh.materials.append(mat)
    for face in mesh.polygons:
        face.material_index = 0
    for old in list(mesh.uv_layers):
        mesh.uv_layers.remove(old)
    uv = mesh.uv_layers.new(name="UVMap")
    for loop in mesh.loops:
        p = obj.matrix_world @ mesh.vertices[loop.vertex_index].co
        k = d / (d + p.y)
        uv.data[loop.index].uv = (0.5 + p.x * k / (size[0] / 100),
                                  0.5 + p.z * k / (size[1] / 100))


def empty(name, matrix, **extras):
    obj = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(obj)
    obj.matrix_world = matrix
    for key, value in extras.items():
        obj[key] = value
    return obj


def adopt(parent, child):
    world = child.matrix_world.copy()
    child.parent = parent
    child.matrix_world = world


def mirrored(objects, z, path):
    """The folio seen in the floor: flipped through it for one render."""
    flip = Matrix.Translation((0, 0, 2 * z)) @ Matrix.Scale(-1, 4,
                                                           (0, 0, 1))
    old = {o: o.matrix_world.copy() for o in objects}
    for obj, was in old.items():
        obj.matrix_world = flip @ was
    image = render(path)
    for obj, was in old.items():
        obj.matrix_world = was
    return image


def pixels(image):
    w, h = image.size
    px = np.empty(w * h * 4, dtype=np.float32)
    image.pixels.foreach_get(px)
    return px.reshape(h, w, 4)


def soften(image, glass):
    """The ground's picture: a contact shadow, the catcher's faint veil
    taken off, over a faint reflection; both fade before the edges."""
    w, h = image.size
    px, seen_in = pixels(image), pixels(glass)
    x = np.arange(w) / w
    y = np.arange(h) / h  # rows run up from the picture's foot
    across = np.clip(np.minimum(x, 1 - x) / 0.12, 0, 1)
    down = np.clip((0.21 - y) / 0.07, 0, 1) * np.clip(y / 0.05, 0, 1)
    shade = np.clip((px[..., 3] - 0.08) * 1.5, 0, 0.85)
    shade = shade * across[None, :] * down[:, None]
    fade = np.clip((y - 0.02) / 0.14, 0, 1)[:, None] * across[None, :]
    shine = seen_in[..., 3] * 0.16 * fade * (1 - shade)
    alpha = shade + shine
    px[..., :3] = seen_in[..., :3] * (shine / np.maximum(alpha, 1e-5))[
        ..., None]
    px[..., 3] = alpha
    image.pixels.foreach_set(px.ravel())
    image.update()
    image.pack()


def ground_shadow(image, z, d, size):
    """The ground with its baked shadow, where the folio stands."""
    nx, ny = 48, 32
    verts = [(-13 + 26 * i / nx, -4 + 18 * j / ny, z)
             for j in range(ny + 1) for i in range(nx + 1)]
    faces = [(j * (nx + 1) + i, j * (nx + 1) + i + 1,
              (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i)
             for j in range(ny) for i in range(nx)]
    mesh = bpy.data.meshes.new("shadow")
    mesh.from_pydata(verts, [], faces)
    obj = bpy.data.objects.new("shadow", mesh)
    bpy.context.collection.objects.link(obj)
    project(obj, painted("shadow", image, True), d, size)


def view(plan, d):
    """Camera and frame, in the axes of glTF (y up, z to the eye)."""
    size = plan["size"]
    half = math.tan(math.radians(plan["lens_degrees"]) / 2)
    fov = 2 * math.degrees(math.atan(half * size[1] / size[0]))
    x0, y0, x1, y1 = plan["frame"]
    empty("view", Matrix(), fov=fov, distance=d,
          box=[((x0 + x1) / 2 - size[0] / 2) / 100,
               (size[1] / 2 - (y0 + y1) / 2) / 100,
               (x1 - x0) / 100, (y1 - y0) / 100])


def main(shots, out, samples, width):
    plan, d, made = build(shots, samples, width)
    bpy.context.view_layer.update()
    glass = [m["glass"][0] for m in made]
    solid = [o for m in made for o in m["parts"]]
    ground = bpy.data.objects["floor"]
    tmp = tempfile.mkdtemp()
    seen(glass, False)
    ground.hide_render = True
    baked = painted("baked", render(os.path.join(tmp, "folio.png")), False)
    ground.hide_render = False
    seen(solid, False)
    shade = render(os.path.join(tmp, "shadow.png"))
    seen(glass, True)
    seen(solid, True)
    ground.hide_render = True
    below = mirrored(solid + glass, ground.location.z,
                     os.path.join(tmp, "mirror.png"))
    soften(shade, below)
    for i, m in enumerate(made):
        pose = glass[i].matrix_world.copy()
        leaf = empty(f"leaf{i}_pose", pose)
        bpy.context.view_layer.update()
        for obj in m["parts"]:
            if "relief" in obj:
                flatten(obj)
            project(obj, baked, d, plan["size"])
        mark = empty(f"mark{i}", pose, w=float(m["glass"][1]),
                     h=float(m["glass"][2]),
                     engraved=int(plan["leaves"][i].get("rest")
                                  == "engraved"))
        for obj in m["parts"] + [mark]:
            adopt(leaf, obj)
        leaf.name = f"leaf{i}"
    floor_z = ground.location.z
    for obj in glass + [ground]:
        bpy.data.objects.remove(obj)
    for i in range(len(made)):  # the names the glass has let go of
        bpy.data.objects[f"mark{i}"].name = f"screen{i}"
    for obj in list(bpy.data.objects):
        if obj.type == "LIGHT":
            bpy.data.objects.remove(obj)
    ground_shadow(shade, floor_z, d, plan["size"])
    view(plan, d)
    bpy.ops.export_scene.gltf(filepath=out, export_format="GLB",
                              export_extras=True, export_apply=True,
                              export_normals=True,
                              export_image_format="WEBP",
                              export_image_quality=88)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2],
         int(sys.argv[3]) if len(sys.argv) > 3 else 64,
         int(sys.argv[4]) if len(sys.argv) > 4 else 2576)
