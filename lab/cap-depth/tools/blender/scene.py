"""Build and render the desert depth scene with Blender (bpy).

Usage: python tools/blender/scene.py preview|plates|stills [outdir]
Each depth band is its own mesh. For a plate, only that band is visible
to the camera (the others keep casting shadows), so every plate holds
real content with real light, ready to stack without holes.
"""
import os
import sys
from pathlib import Path

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
import terrain as T  # noqa: E402

# name, y0, y1, scale s (dune size), kind
BANDS = [
    ("mount", 2600, 9000, 1.0, "ridge"),
    ("far", 700, 2800, 5.0, "sand"),
    ("mid", 160, 820, 2.2, "sand"),
    ("near", 28, 200, 1.0, "sand"),
    ("fore", 0.6, 34, 0.6, "sand"),
]
SPREAD = 1.45


def height(kind, x, y, s):
    if kind == "ridge":
        return T.ridge(x, y)
    return T.sand(x / s, y / s) * s


def make_band(name, y0, y1, s, kind, nx=700, ny=300):
    xs, ys = T.band_grid(y0, y1, nx, ny, SPREAD)
    z = height(kind, xs, ys, s)
    verts = np.stack([xs.ravel(), ys.ravel(), z.ravel()], 1)
    faces = []
    for r in range(ny - 1):
        for c in range(nx - 1):
            i = r * nx + c
            faces.append((i, i + 1, i + nx + 1, i + nx))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts.tolist(), [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    for p in mesh.polygons:
        p.use_smooth = True
    return obj


def _ripples(nt, coord):
    """Wind ripples: banded wave, warped by noise, as a bump height."""
    mapping = nt.nodes.new("ShaderNodeMapping")
    mapping.inputs["Rotation"].default_value[2] = 0.35
    nt.links.new(coord.outputs["Object"], mapping.inputs["Vector"])
    wave = nt.nodes.new("ShaderNodeTexWave")
    wave.wave_type = "BANDS"
    wave.inputs["Scale"].default_value = 5.5
    wave.inputs["Distortion"].default_value = 6.0
    wave.inputs["Detail"].default_value = 3.0
    nt.links.new(mapping.outputs["Vector"], wave.inputs["Vector"])
    return wave


def sand_material(rocky=False):
    mat = bpy.data.materials.new("rock" if rocky else "sand")
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    coord = nt.nodes.new("ShaderNodeTexCoord")
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 30 if rocky else 160
    noise.inputs["Detail"].default_value = 12
    nt.links.new(coord.outputs["Object"], noise.inputs["Vector"])
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    lo, hi = ((0.42, 0.26, 0.20, 1), (0.78, 0.54, 0.40, 1)) if rocky \
        else ((0.50, 0.25, 0.10, 1), (0.82, 0.48, 0.22, 1))
    ramp.color_ramp.elements[0].color = lo
    ramp.color_ramp.elements[1].color = hi
    nt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    height = noise.outputs["Fac"]
    if not rocky:
        mix = nt.nodes.new("ShaderNodeMath")
        mix.operation = "ADD"
        nt.links.new(_ripples(nt, coord).outputs["Fac"], mix.inputs[0])
        nt.links.new(noise.outputs["Fac"], mix.inputs[1])
        height = mix.outputs["Value"]
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 1.0
    bump.inputs["Distance"].default_value = 0.4
    nt.links.new(height, bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    bsdf.inputs["Roughness"].default_value = 0.9
    return mat


def normal_material(rocky=False):
    """Emits the camera-space normal (rgb = n * 0.5 + 0.5), bump included.

    Rendered with the Standard view transform this is a normal map the
    browser can relight with a pointer-driven lamp."""
    mat = bpy.data.materials.new("normal")
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    coord = nt.nodes.new("ShaderNodeTexCoord")
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 30 if rocky else 160
    noise.inputs["Detail"].default_value = 12
    nt.links.new(coord.outputs["Object"], noise.inputs["Vector"])
    add = nt.nodes.new("ShaderNodeMath")
    nt.links.new(noise.outputs["Fac"], add.inputs[1])
    if not rocky:
        nt.links.new(_ripples(nt, coord).outputs["Fac"], add.inputs[0])
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Distance"].default_value = 0.4
    bump.inputs["Strength"].default_value = 0.1  # keep dune shape dominant
    nt.links.new(add.outputs["Value"], bump.inputs["Height"])
    vt = nt.nodes.new("ShaderNodeVectorTransform")
    vt.vector_type, vt.convert_from, vt.convert_to = (
        "NORMAL", "WORLD", "CAMERA")
    nt.links.new(bump.outputs["Normal"], vt.inputs["Vector"])
    half = nt.nodes.new("ShaderNodeVectorMath")
    half.operation = "MULTIPLY_ADD"
    half.inputs[1].default_value = (0.5, 0.5, 0.5)
    half.inputs[2].default_value = (0.5, 0.5, 0.5)
    nt.links.new(vt.outputs["Vector"], half.inputs[0])
    emit = nt.nodes.new("ShaderNodeEmission")
    nt.links.new(half.outputs["Vector"], emit.inputs["Color"])
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(emit.outputs["Emission"], out.inputs["Surface"])
    return mat


def make_floor(mount):
    """Huge low plane behind everything: gaps between bands show sand,
    not sky. It is part of the mount plate (the deepest ground)."""
    verts = [(-30000, 700, -60), (30000, 700, -60),
             (30000, 12000, -60), (-30000, 12000, -60)]
    mesh = bpy.data.meshes.new("floor")
    mesh.from_pydata(verts, [], [(0, 1, 2, 3)])
    obj = bpy.data.objects.new("floor", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(sand_material(True))
    return obj


def make_sky(sun_elev=8.5, sun_rot=-25.0):
    world = bpy.context.scene.world or bpy.data.worlds.new("w")
    bpy.context.scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    for n in list(nt.nodes):
        if n.type == "TEX_SKY":
            nt.nodes.remove(n)
    sky = nt.nodes.new("ShaderNodeTexSky")
    sky.sky_type = "MULTIPLE_SCATTERING"
    sky.sun_elevation = np.radians(sun_elev)
    sky.sun_rotation = np.radians(sun_rot)
    sky.air_density = 1.4
    sky.aerosol_density = 3.0
    sky.sun_size = np.radians(1.2)
    bg = nt.nodes["Background"]
    nt.links.new(sky.outputs["Color"], bg.inputs["Color"])
    bg.inputs["Strength"].default_value = 1.0


def setup_render(w, h, samples):
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = samples
    sc.cycles.use_denoising = True
    sc.render.resolution_x, sc.render.resolution_y = w, h
    sc.render.resolution_percentage = 100
    sc.view_settings.view_transform = "AgX"
    sc.view_settings.look = "AgX - Punchy"
    sc.view_settings.exposure = -0.55
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGBA"


def make_camera(z, tilt_deg=1.5, lens=28.0):
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
    cam.data.lens = lens
    cam.data.clip_end = 20000
    cam.location = (0, 0, z)
    cam.rotation_euler = (np.radians(90 - tilt_deg), 0, 0)
    bpy.context.collection.objects.link(cam)
    bpy.context.scene.camera = cam
    return cam


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def build(kind_filter=None):
    reset()
    objs = {}
    for name, y0, y1, s, kind in BANDS:
        objs[name] = make_band(name, y0, y1, s, kind)
        rocky = kind == "ridge"
        objs[name].data.materials.append(sand_material(rocky))
    objs["floor"] = make_floor(objs["mount"])
    make_sky()
    zc = float(T.sand(np.zeros(40), np.linspace(0, 12, 40)).max())
    make_camera(zc + 9.0, tilt_deg=7.0)
    return objs


def show_only(objs, name, sky):
    for k, o in objs.items():
        o.visible_camera = (k == name) or (k == "floor" and name == "mount")
    bpy.context.scene.render.film_transparent = not sky


def render(path):
    bpy.context.scene.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)


def main():
    mode = sys.argv[sys.argv.index("--") + 1] if "--" in sys.argv else sys.argv[1]
    out = Path(sys.argv[-1] if len(sys.argv) > 2 else "art/_raw")
    out.mkdir(parents=True, exist_ok=True)
    objs = build()
    if mode == "preview":
        setup_render(960, 540, 24)
        show_only(objs, "", True)
        for o in objs.values():
            o.visible_camera = True
        bpy.context.scene.render.film_transparent = False
        render(out / "preview.png")
    elif mode == "normal":
        for k, o in objs.items():
            o.data.materials.clear()
            o.data.materials.append(normal_material(k == "mount"))
            o.visible_camera = True
        sc = bpy.context.scene
        sc.world.node_tree.nodes["Background"].inputs[
            "Color"].default_value = (0.5, 0.5, 1.0, 1)
        for n in list(sc.world.node_tree.nodes):
            if n.type == "TEX_SKY":
                sc.world.node_tree.nodes.remove(n)
        setup_render(1920, 1080, 8)
        sc.view_settings.view_transform = "Standard"
        sc.view_settings.look = "None"
        sc.view_settings.exposure = 0.0
        sc.render.film_transparent = False
        render(out / "normal.png")
    elif mode == "plates":
        setup_render(1920, 1080, 64)
        show_only(objs, "__none__", True)
        if not os.environ.get("ONLY"):
            render(out / "sky.png")
        only = os.environ.get("ONLY")
        for name in [n for n in objs if n != "floor"]:
            if only and name not in only.split(","):
                continue
            show_only(objs, name, False)
            render(out / f"{name}.png")


if __name__ == "__main__":
    main()
