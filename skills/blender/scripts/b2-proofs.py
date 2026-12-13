"""Small proofs of the B2 methods. Run with the full Blender binary:
  blender -b --factory-startup -P skills/blender/scripts/b2-proofs.py -- OUTDIR
Each proof prints "ok: ..." or "FAIL: ...". Frames are 320 x 180.
"""
import os
import subprocess
import sys

import bpy

OUT = sys.argv[sys.argv.index("--") + 1] if "--" in sys.argv else "."
HERE = os.path.dirname(os.path.abspath(__file__))


def fresh():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    return bpy.context.scene


def render_setup(sc, samples=8):
    sc.render.engine = "CYCLES"
    sc.cycles.samples = samples
    sc.cycles.use_denoising = False
    sc.render.resolution_x, sc.render.resolution_y = 320, 180
    sc.render.resolution_percentage = 100


def proof_car():
    path = os.path.join(OUT, "car.blend")
    script = os.path.join(HERE, "vehicle-path-rig.py")
    sys.argv = [script, "--", "--out", path, "--frames", "48"]
    exec(compile(open(script).read(), script, "exec"),
         {"__name__": "__main__"})
    bpy.ops.wm.open_mainfile(filepath=path)
    sc = bpy.context.scene
    sc.frame_set(48)
    root = bpy.data.objects["CarRoot"]
    wheel = bpy.data.objects["Wheel0"]
    dg = bpy.context.evaluated_depsgraph_get()
    want = -root["travelled"] / 0.34
    got = wheel.evaluated_get(dg).rotation_euler[0]
    assert abs(got - want) < 1e-3, (got, want)
    render_setup(sc)
    sc.render.filepath = os.path.join(OUT, "car_")
    sc.frame_end = 3
    bpy.ops.render.render(animation=True)
    print(f"ok: car rig, wheel angle {got:.2f} rad, 3 frames rendered")


def proof_rigid():
    sc = fresh()
    bpy.ops.mesh.primitive_plane_add(size=20)
    bpy.ops.rigidbody.object_add(type="PASSIVE")
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 5))
    cube = bpy.context.active_object
    bpy.ops.rigidbody.object_add(type="ACTIVE")
    for f in range(1, 61):
        sc.frame_set(f)
    z = cube.matrix_world.translation.z
    assert z < 1.0, z
    print(f"ok: rigid body drop, cube z after 60 frames {z:.2f} m")


def proof_glue():
    sc = fresh()
    bpy.ops.mesh.primitive_cube_add(location=(0, 0, 1))
    a = bpy.context.active_object
    bpy.ops.mesh.primitive_cube_add(location=(0, 0, 3))
    b = bpy.context.active_object
    for o in (a, b):
        bpy.context.view_layer.objects.active = o
        bpy.ops.rigidbody.object_add(type="ACTIVE")
    a.select_set(True)
    b.select_set(True)
    bpy.ops.rigidbody.connect(con_type="FIXED", pivot_type="CENTER")
    con = [o for o in bpy.data.objects if o.rigid_body_constraint][0]
    con.rigid_body_constraint.use_breaking = True
    con.rigid_body_constraint.breaking_threshold = 50.0
    assert con.rigid_body_constraint.type == "FIXED"
    print("ok: breakable fixed constraint, threshold 50")


def proof_mass():
    fresh()
    bpy.ops.mesh.primitive_cube_add(size=1)
    bpy.ops.rigidbody.object_add()
    bpy.ops.rigidbody.mass_calculate(material="Concrete")
    m = bpy.context.active_object.rigid_body.mass
    assert 1000 < m < 4000, m
    print(f"ok: mass_calculate Concrete, 1 m cube {m:.0f} kg")


def proof_gas():
    sc = fresh()
    sc.frame_end = 6
    bpy.ops.mesh.primitive_ico_sphere_add(radius=0.4, location=(0, 0, .4))
    bpy.ops.object.quick_smoke(style="FIRE", show_flows=False)
    dom = [o for o in bpy.data.objects
           if o.modifiers and o.modifiers[0].fluid_type == "DOMAIN"][0]
    ds = dom.modifiers[0].domain_settings
    ds.resolution_max = 32
    ds.cache_type = "ALL"
    ds.cache_directory = os.path.join(OUT, "cache")
    bpy.context.view_layer.objects.active = dom
    bpy.ops.fluid.bake_all()
    assert ds.has_cache_baked_data
    print("ok: Mantaflow fire bake, 6 frames at 32 divisions")


def proof_materials():
    fresh()
    mat = bpy.data.materials.new("p")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes["Principled BSDF"]
    for key, val in (("Coat Weight", 1.0), ("Coat Roughness", 0.02),
                     ("Coat IOR", 1.33), ("Metallic", 0.7),
                     ("Transmission Weight", 0.0)):
        bsdf.inputs[key].default_value = val
    assert bsdf.inputs["Coat IOR"].default_value > 1.3
    vol = bpy.data.materials.new("v")
    vol.use_nodes = True
    pv = vol.node_tree.nodes.new("ShaderNodeVolumePrincipled")
    pv.inputs["Blackbody Intensity"].default_value = 1.0
    print("ok: coat water film IOR 1.33 and Principled Volume blackbody")


def proof_nodes():
    fresh()
    ng = bpy.data.node_groups.new("t", "GeometryNodeTree")
    for t in ("GeometryNodeSimulationOutput", "GeometryNodeBake",
              "GeometryNodeTrimCurve", "GeometryNodeCurveToMesh"):
        ng.nodes.new(t)
    print("ok: sim zone, bake, trim curve, curve to mesh nodes exist")


def proof_ffmpeg():
    seq = os.path.join(OUT, "car_%04d.png")
    out = os.path.join(OUT, "car.mp4")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", "25",
                    "-start_number", "1", "-i", seq, "-c:v", "libx264",
                    "-crf", "18", "-pix_fmt", "yuv420p", out], check=True)
    n = subprocess.run(["ffprobe", "-v", "error", "-show_entries",
                        "stream=nb_frames", "-of", "csv=p=0", out],
                       capture_output=True, text=True).stdout.strip()
    assert n == "3", n
    print(f"ok: ffmpeg encoded {n} frames to mp4")


for proof in (proof_car, proof_ffmpeg, proof_rigid, proof_glue, proof_mass,
              proof_gas, proof_materials, proof_nodes):
    try:
        proof()
    except Exception as exc:  # report every proof, do not stop
        print(f"FAIL: {proof.__name__}: {exc!r}")
