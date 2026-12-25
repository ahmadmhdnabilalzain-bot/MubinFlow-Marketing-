# Macro jewellery: a band with an exact number of stones, a shallow
# depth of field, dispersion in the stones. The stones that the lens
# can see are counted by ray from the camera; the count is written to
# the report and the job is refused downstream if it is not the brief.
import math

import bpy
import bmesh
import tpl_util as U
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector


def gem_mesh(r, facets=12):
    bm = bmesh.new()
    ring = lambda rr, z: [bm.verts.new((rr * math.cos(t), rr * math.sin(t),
        z)) for t in [2 * math.pi * i / facets for i in range(facets)]]
    table, girdle = ring(r * 0.55, r * 0.34), ring(r, 0.0)
    culet = bm.verts.new((0, 0, -r * 0.62))
    for i in range(facets):
        j = (i + 1) % facets
        bm.faces.new((table[i], table[j], girdle[j], girdle[i]))
        bm.faces.new((girdle[i], girdle[j], culet))
    bm.faces.new(table)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new("Gem")
    bm.to_mesh(me)
    bm.free()
    return me


def gem_material(abbe):
    m = U.principled("Diamond", (1, 1, 1, 1), 0.0, IOR=2.42,
                     Transmission_Weight=1.0)
    p = m.node_tree.nodes["Principled BSDF"]
    p.inputs["Transmission Dispersion Scale"].default_value = 2.5
    p.inputs["Transmission Dispersion Abbe Number"].default_value = abbe
    return m


def build(j):
    gold = U.principled("Gold", (1.0, 0.66, 0.22, 1), 0.12, 1.0)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.0095, minor_radius=0.0011,
        major_segments=96, minor_segments=24, rotation=(math.pi / 2, 0, 0))
    band = bpy.context.object
    band.scale = (1, 1, 1.6)
    bpy.ops.object.shade_smooth()
    band.data.materials.append(gold)
    stones, n, r = [], j["stones"], j["stone_r_m"]
    arc = math.radians(j["arc_deg"])
    for i in range(n):
        a = math.pi / 2 + arc * (i / max(n - 1, 1) - 0.5)
        o = bpy.data.objects.new("Stone%d" % i, gem_mesh(r))
        bpy.context.scene.collection.objects.link(o)
        rr = 0.0095 + 0.0011 + 0.62 * r
        o.location = (rr * math.cos(a), 0, rr * math.sin(a))
        o.rotation_euler = (0, math.pi / 2 - a, 0)
        o.data.materials.append(gem_material(j["abbe"]))
        bezel(o, r, gold)
        o["is_stone"] = True
        stones.append(o)
    return band, stones


def bezel(stone, r, gold):
    """A thin gold collar at the girdle: the seat the stone sits in."""
    bpy.ops.mesh.primitive_torus_add(major_radius=r * 1.04,
        minor_radius=r * 0.16, major_segments=48, minor_segments=12)
    b = bpy.context.object
    b.parent = stone
    b.location = (0, 0, -r * 0.08)
    b.data.materials.append(gold)
    bpy.ops.object.shade_smooth()


def visible(sc, cam, stones):
    dg = bpy.context.evaluated_depsgraph_get()
    seen, shown = 0, []
    for o in stones:
        c = o.matrix_world @ Vector((0, 0, 0))
        d = (c - cam.location).normalized()
        hit, _, _, _, ob, _ = sc.ray_cast(dg, cam.location, d)
        v = world_to_camera_view(sc, cam.evaluated_get(dg), c)
        inside = 0 <= v.x <= 1 and 0 <= v.y <= 1
        shown.append([round(v.x, 3), round(v.y, 3)])
        seen += 1 if hit and ob.name == o.name and inside else 0
    return seen, shown


def studio_world():
    """Dark everywhere but inside the stones: a ray that has passed
    through glass sees a chequered light dome, so the stones have
    something to refract; the gold reflects only the soft boxes."""
    w = U.world((0.03, 0.03, 0.04, 1), 1.0)
    n, l = w.node_tree.nodes, w.node_tree.links
    lp = n.new("ShaderNodeLightPath")
    tc = n.new("ShaderNodeTexCoord")
    ck = n.new("ShaderNodeTexChecker")
    ck.inputs["Scale"].default_value = 3.5
    ck.inputs["Color1"].default_value = (1.5, 1.5, 1.65, 1)
    ck.inputs["Color2"].default_value = (0.05, 0.05, 0.06, 1)
    mx = n.new("ShaderNodeMix")
    mx.data_type = "RGBA"
    mx.inputs["A"].default_value = (0.03, 0.03, 0.04, 1)
    l.new(tc.outputs["Generated"], ck.inputs["Vector"])
    l.new(lp.outputs["Is Transmission Ray"], mx.inputs["Factor"])
    l.new(ck.outputs["Color"], mx.inputs["B"])
    l.new(mx.outputs["Result"], n["Background"].inputs["Color"])


def main():
    j = U.job()
    U.shapes_only_for_a_test(j)
    sc = U.start(j, "CYCLES")
    sc.cycles.caustics_reflective = False
    sc.cycles.caustics_refractive = False
    studio_world()
    band, stones = build(j)
    e = math.radians(j["elev_deg"])
    cam, aim = U.camera((0, -j["dist_m"] * math.cos(e),
                         0.0105 + j["dist_m"] * math.sin(e)),
                        (0, 0, 0.0075), j["lens"])
    cam.data.sensor_fit = "HORIZONTAL"
    cam.data.clip_start = 0.005  # metres: the default 0.1 cuts the ring
    cam.data.dof.use_dof = True
    cam.data.dof.focus_object = aim
    cam.data.dof.aperture_fstop = j["fstop"]
    U.area("Top", (0, -0.03, 0.09), (0, 0, 0.01), 0.06, j["key_w"])
    U.area("Left", (-0.08, -0.05, 0.03), (0, 0, 0.01), 0.05, j["key_w"] * 0.7)
    U.area("Right", (0.08, -0.04, 0.05), (0, 0, 0.01), 0.05, j["key_w"] * 0.7)
    bpy.context.view_layer.update()
    seen, shown = visible(sc, cam, stones)
    U.report(j, {"stones_built": len(stones), "stones_visible": seen,
                 "stones_asked": j["stones"], "frame_xy": shown,
                 "frames": j["frames"]})
    if seen != j["stones"]:
        raise SystemExit("stone count: %d visible, %d asked" % (seen,
                                                                j["stones"]))
    sweep(aim, cam, j)
    U.render(sc, j, j["out"], j.get("stills"))


def sweep(aim, cam, j):
    """A slow slide across the stones: the camera arcs a few degrees."""
    for f, x in ((1, -0.0035), (j["frames"], 0.0035)):
        aim.location.x = x
        aim.keyframe_insert("location", index=0, frame=f)


main()
