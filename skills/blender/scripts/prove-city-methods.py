"""Prove the city methods in skills/blender/city-*.md at small size.

  blender -b --factory-startup -P prove-city-methods.py
  python -I prove-city-methods.py            (bpy module)

Each check prints one line, "ok: ..." or "FAIL: ...". Exit code 1 if any
fails. Checks: instance against realize, distance LOD, curve traffic,
library link, seed input, Ocean modifier.
"""
import os
import sys
import tempfile

import bpy

FAILS = []


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def tree(name, out=True):
    t = bpy.data.node_groups.new(name, "GeometryNodeTree")
    t.interface.new_socket("Geometry", in_out="OUTPUT",
                           socket_type="NodeSocketGeometry")
    return t


def host(t):
    bpy.ops.mesh.primitive_plane_add()
    obj = bpy.context.object
    obj.modifiers.new("n", "NODES").node_group = t
    return obj


def evaluated(obj):
    dg = bpy.context.evaluated_depsgraph_get()
    dg.update()
    return dg, obj.evaluated_get(dg)


def report(name, ok, text):
    print(("ok: " if ok else "FAIL: ") + name + " " + text)
    if not ok:
        FAILS.append(name)


def check_instance_vs_realize():
    reset()
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3)
    src = bpy.context.object
    t = tree("s")
    n, link = t.nodes.new, t.links.new
    grid = n("GeometryNodeMeshGrid")
    grid.inputs["Vertices X"].default_value = 20
    grid.inputs["Vertices Y"].default_value = 20
    pts = n("GeometryNodeMeshToPoints")
    info = n("GeometryNodeObjectInfo")
    info.inputs["Object"].default_value = src
    inst = n("GeometryNodeInstanceOnPoints")
    real = n("GeometryNodeRealizeInstances")
    out = n("NodeGroupOutput")
    link(grid.outputs["Mesh"], pts.inputs["Mesh"])
    link(pts.outputs["Points"], inst.inputs["Points"])
    link(info.outputs["Geometry"], inst.inputs["Instance"])
    link(inst.outputs["Instances"], real.inputs["Geometry"])
    link(real.outputs["Geometry"], out.inputs["Geometry"])
    obj = host(t)
    obj.hide_viewport = False
    _, ev = evaluated(obj)
    faces = len(ev.to_mesh().polygons)
    want = 400 * len(src.data.polygons)
    report("realize", faces == want, f"{faces} faces from 400 instances")


def check_distance_lod():
    reset()
    bpy.ops.mesh.primitive_cube_add()
    hi = bpy.context.object
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1)
    lo = bpy.context.object
    cam = bpy.data.objects.new("C", bpy.data.cameras.new("C"))
    bpy.context.scene.collection.objects.link(cam)
    bpy.context.scene.camera = cam
    t = tree("l")
    n, link = t.nodes.new, t.links.new
    line = n("GeometryNodeMeshLine")
    line.inputs["Count"].default_value = 10
    line.mode = "OFFSET"
    line.inputs["Offset"].default_value = (20.0, 0.0, 0.0)
    pts = n("GeometryNodeMeshToPoints")
    link(line.outputs["Mesh"], pts.inputs["Mesh"])
    cam_info = n("GeometryNodeObjectInfo")
    cam_info.transform_space = "ORIGINAL"
    link(n("GeometryNodeInputActiveCamera").outputs[0],
         cam_info.inputs["Object"])
    dist = n("ShaderNodeVectorMath")
    dist.operation = "DISTANCE"
    link(n("GeometryNodeInputPosition").outputs[0], dist.inputs[0])
    link(cam_info.outputs["Location"], dist.inputs[1])
    far = n("FunctionNodeCompare")
    far.data_type = "FLOAT"
    far.operation = "GREATER_THAN"
    far.inputs[1].default_value = 80.0
    link(dist.outputs["Value"], far.inputs[0])
    pick = n("GeometryNodeSwitch")
    pick.input_type = "INT"
    pick.inputs["True"].default_value = 1
    link(far.outputs["Result"], pick.inputs["Switch"])
    join = n("GeometryNodeJoinGeometry")
    for o in (hi, lo):
        oi = n("GeometryNodeObjectInfo")
        oi.transform_space = "RELATIVE"
        oi.inputs["Object"].default_value = o
        wrap = n("GeometryNodeGeometryToInstance")
        link(oi.outputs["Geometry"], wrap.inputs[0])
        link(wrap.outputs[0], join.inputs[0])
    inst = n("GeometryNodeInstanceOnPoints")
    inst.inputs["Pick Instance"].default_value = True
    link(pts.outputs["Points"], inst.inputs["Points"])
    link(join.outputs[0], inst.inputs["Instance"])
    link(pick.outputs["Output"], inst.inputs["Instance Index"])
    link(inst.outputs["Instances"], n("NodeGroupOutput").inputs["Geometry"])
    dg, _ = evaluated(host(t))
    sizes = sorted({len(i.object.data.polygons)
                    for i in dg.object_instances if i.is_instance})
    report("lod", len(sizes) == 2, f"two variants picked {sizes}")


def check_curve_traffic():
    reset()
    t = tree("tr")
    n, link = t.nodes.new, t.links.new
    line = n("GeometryNodeCurvePrimitiveLine")
    line.inputs["End"].default_value = (400.0, 0.0, 0.0)
    ml = n("GeometryNodeMeshLine")
    ml.inputs["Count"].default_value = 40
    ml.mode = "OFFSET"
    idx = n("GeometryNodeInputIndex")
    frac = n("ShaderNodeMath")
    frac.operation = "DIVIDE"
    frac.inputs[1].default_value = 40.0
    link(idx.outputs[0], frac.inputs[0])
    speed = n("ShaderNodeMath")
    speed.operation = "MULTIPLY"
    speed.inputs[1].default_value = 0.01
    link(n("GeometryNodeInputSceneTime").outputs["Frame"], speed.inputs[0])
    total = n("ShaderNodeMath")
    link(frac.outputs[0], total.inputs[0])
    link(speed.outputs[0], total.inputs[1])
    wrap = n("ShaderNodeMath")
    wrap.operation = "WRAP"
    wrap.inputs[1].default_value = 1.0
    wrap.inputs[2].default_value = 0.0
    link(total.outputs[0], wrap.inputs[0])
    samp = n("GeometryNodeSampleCurve")
    samp.mode = "FACTOR"
    link(line.outputs["Curve"], samp.inputs["Curves"])
    link(wrap.outputs[0], samp.inputs["Factor"])
    pts = n("GeometryNodeMeshToPoints")
    link(ml.outputs["Mesh"], pts.inputs["Mesh"])
    setp = n("GeometryNodeSetPosition")
    link(pts.outputs["Points"], setp.inputs["Geometry"])
    link(samp.outputs["Position"], setp.inputs["Position"])
    verts = n("GeometryNodePointsToVertices")
    link(setp.outputs["Geometry"], verts.inputs[0])
    link(verts.outputs[0], n("NodeGroupOutput").inputs["Geometry"])
    obj = host(t)
    xs = []
    for frame in (1, 26):
        bpy.context.scene.frame_set(frame)
        _, ev = evaluated(obj)
        xs.append(ev.to_mesh().vertices[0].co.x)
    report("traffic", abs(xs[1] - xs[0] - 100.0) < 0.5,
           f"first car moved {xs[1] - xs[0]:.1f} m in 25 frames")


def check_library_link():
    reset()
    t = bpy.data.node_groups.new("TowerA", "GeometryNodeTree")
    t.use_fake_user = True
    path = os.path.join(tempfile.mkdtemp(), "lib.blend")
    bpy.ops.wm.save_as_mainfile(filepath=path)
    reset()
    with bpy.data.libraries.load(path, link=True) as (src, dst):
        dst.node_groups = list(src.node_groups)
    got = bpy.data.node_groups["TowerA"]
    report("library", got.library is not None, "node group linked")


def check_seed_input():
    reset()
    t = tree("sd")
    sock = t.interface.new_socket("Seed", in_out="INPUT",
                                  socket_type="NodeSocketInt")
    mod = host(t).modifiers[0]
    mod.properties.inputs[sock.identifier]["value"] = 41
    got = mod.properties.inputs[sock.identifier]["value"]
    report("seed", got == 41, "modifier.properties.inputs set to 41")


def check_ocean():
    reset()
    bpy.ops.mesh.primitive_plane_add()
    mod = bpy.context.object.modifiers.new("o", "OCEAN")
    ok = mod.resolution == 7 and mod.spatial_size == 50
    report("ocean", ok, f"defaults resolution {mod.resolution}")


def main():
    for check in (check_instance_vs_realize, check_distance_lod,
                  check_curve_traffic, check_library_link,
                  check_seed_input, check_ocean):
        try:
            check()
        except Exception as exc:  # report, keep going
            report(check.__name__, False, repr(exc))
    print("blender", bpy.app.version_string)
    sys.exit(1 if FAILS else 0)


if __name__ == "__main__":
    main()
