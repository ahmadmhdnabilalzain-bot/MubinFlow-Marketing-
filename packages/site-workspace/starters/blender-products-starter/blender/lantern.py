"""Product 2: rechargeable table lantern with a woven fabric shade."""
import math
import os

import bpy

import common as c


def brass():
    return c.material("BrushedBrass", (0.82, 0.62, 0.30, 1), rough=0.38,
                      metal=1.0)


def build_base():
    prof = [(0.0, 0.0), (0.056, 0.0), (0.060, 0.004), (0.060, 0.020),
            (0.054, 0.030), (0.030, 0.034), (0.0, 0.034)]
    obj = c.lathe("LanternBase", prof, steps=72)
    return c.finish(obj, brass(), bevel=0.0008, subsurf=1)


def build_shade():
    prof = [(0.058, 0.034), (0.0585, 0.050), (0.056, 0.110),
            (0.050, 0.170), (0.0475, 0.176)]
    obj = c.lathe("LanternShade", prof, steps=96)
    solid = obj.modifiers.new("Thick", "SOLIDIFY")
    solid.thickness, solid.offset = 0.0016, 0
    mat = c.material("LinenShade", (0.5, 0.3, 0.12, 1), rough=0.9,
                     Sheen_Weight=0.6,
                     Sheen_Roughness=0.4,
                     Emission_Strength=1.1)
    cc = os.path.join(c.TEX, "weave_c.png")
    c.image_node(mat, cc, "Base Color")
    c.image_node(mat, cc, "Emission Color")
    c.normal_map(mat, os.path.join(c.TEX, "weave_n.png"), 0.8)
    c.finish(obj, mat)
    c.cylinder_uv(obj, turns=8.0, zmin=0.034, zmax=0.176, vturns=3.0)
    return obj


def build_core():
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.034, segments=48,
                                         ring_count=24,
                                         location=(0, 0, 0.098))
    obj = bpy.context.active_object
    obj.name = "LanternCore"
    obj.scale = (1, 1, 1.6)
    bpy.ops.object.transform_apply(scale=True)
    mat = c.material("WarmCore", (1, 0.86, 0.6, 1), rough=0.4,
                     Emission_Color=(1.0, 0.7, 0.36, 1),
                     Emission_Strength=7.0)
    return c.finish(obj, mat)


def build_top():
    prof = [(0.0, 0.1755), (0.048, 0.1755), (0.050, 0.178),
            (0.050, 0.183), (0.045, 0.186), (0.0, 0.186)]
    obj = c.lathe("LanternTop", prof, steps=72)
    return c.finish(obj, brass(), bevel=0.0006, subsurf=1)


def build_handle():
    bpy.ops.mesh.primitive_torus_add(
        major_radius=0.040, minor_radius=0.0038, major_segments=64,
        minor_segments=20, rotation=(math.radians(90), 0, 0))
    obj = bpy.context.active_object
    obj.name = "LanternHandle"
    obj.scale = (1, 0.8, 1)  # squashed ring reads as a carry loop
    bpy.ops.object.transform_apply(scale=True, rotation=True)
    obj.location.z = 0.2145
    bpy.ops.object.transform_apply(location=True)
    return c.finish(obj, brass())


def build_ring():
    """Soft touch ring on the base (an emissive status band)."""
    prof = [(0.0605, 0.010), (0.0612, 0.010), (0.0612, 0.014),
            (0.0605, 0.014)]
    obj = c.lathe("LanternRing", prof, steps=72)
    mat = c.material("StatusRing", (0.2, 0.9, 0.6, 1), rough=0.3,
                     Emission_Color=(0.2, 1.0, 0.6, 1), Emission_Strength=3)
    return c.finish(obj, mat, smooth=True)


def build():
    return [build_base(), build_shade(), build_core(), build_top(),
            build_handle(), build_ring()]
