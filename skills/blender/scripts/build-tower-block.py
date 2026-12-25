"""Build a small procedural block of towers and render one frame.

Headless, Blender 5.3 (bpy module or `blender -b -P`). One seed gives one
block: a grid of towers whose footprint and height come from geometry
nodes, a window grid and night glow from a shader, a Nishita sky. The towers are
shapes: for a camera plan or a test only (--use), never a client render.

  python -I build-tower-block.py --out DIR --use camera-plan|test
      [--seed 7] [--towers 5]
      [--width 640] [--height 360] [--samples 16] [--night]
      [--engine CYCLES|EEVEE] [--dry-run]

With `blender -b -P build-tower-block.py -- --out DIR --use test` the arguments
after `--` are read. `--dry-run` builds the scene and the report but
renders nothing. Writes DIR/block-<seed>.png and DIR/report.json.
"""
import argparse
import json
import math
import os
import sys
import time

SPACING = 36.0          # metres between tower centres
HEIGHT_RANGE = (45.0, 230.0)
WIDTH_RANGE = (16.0, 26.0)


def parse(argv):
    if "--" in argv:
        argv = argv[argv.index("--") + 1:]
    elif argv and argv[0].endswith(".py"):
        argv = argv[1:]
    p = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    p.add_argument("--out", required=True)
    p.add_argument("--use")
    p.add_argument("--seed", type=int, default=7)
    p.add_argument("--towers", type=int, default=5)
    p.add_argument("--width", type=int, default=640)
    p.add_argument("--height", type=int, default=360)
    p.add_argument("--samples", type=int, default=16)
    p.add_argument("--engine", choices=["CYCLES", "EEVEE"],
                   default="CYCLES")
    p.add_argument("--night", action="store_true")
    p.add_argument("--dry-run", action="store_true")
    return p.parse_args(argv)


def pick(node, name):
    """First enabled input called `name` (inputs repeat by data type)."""
    return next(s for s in node.inputs if s.name == name and s.enabled)


def add(tree, kind, **props):
    node = tree.nodes.new(kind)
    for key, val in props.items():
        setattr(node, key, val)
    return node


def rand_range(tree, lo, hi, seed_socket, offset):
    """Random float in [lo, hi) from the seed, one stream per `offset`."""
    r = add(tree, "FunctionNodeRandomValue", data_type="FLOAT")
    pick(r, "Min").default_value = lo
    pick(r, "Max").default_value = hi
    add_i = add(tree, "ShaderNodeMath", operation="ADD")
    add_i.inputs[1].default_value = offset
    tree.links.new(seed_socket, add_i.inputs[0])
    tree.links.new(add_i.outputs[0], pick(r, "Seed"))
    return next(o for o in r.outputs if o.enabled)


def size_nodes(t, seed):
    """Width, depth and skewed height from the seed as one vector."""
    wx = rand_range(t, *WIDTH_RANGE, seed, 1)
    wy = rand_range(t, *WIDTH_RANGE, seed, 2)
    hh = rand_range(t, 0.0, 1.0, seed, 3)
    skew = add(t, "ShaderNodeMath", operation="POWER")
    skew.inputs[1].default_value = 2.2
    t.links.new(hh, skew.inputs[0])
    tall = add(t, "ShaderNodeMapRange")
    pick(tall, "To Min").default_value = HEIGHT_RANGE[0]
    pick(tall, "To Max").default_value = HEIGHT_RANGE[1]
    t.links.new(skew.outputs[0], pick(tall, "Value"))
    size = add(t, "ShaderNodeCombineXYZ")
    t.links.new(wx, size.inputs["X"])
    t.links.new(wy, size.inputs["Y"])
    t.links.new(tall.outputs["Result"], size.inputs["Z"])
    return size.outputs[0]


def tower_tree(material):
    t = bpy.data.node_groups.new("TowerBlock", "GeometryNodeTree")
    t.interface.new_socket("Geometry", in_out="OUTPUT",
                           socket_type="NodeSocketGeometry")
    seed_in = t.interface.new_socket("Seed", in_out="INPUT",
                                     socket_type="NodeSocketInt")
    count_in = t.interface.new_socket("Towers", in_out="INPUT",
                                      socket_type="NodeSocketInt")
    gin = add(t, "NodeGroupInput")
    gout = add(t, "NodeGroupOutput")
    seed = gin.outputs["Seed"]
    grid = add(t, "GeometryNodeMeshGrid")
    span = add(t, "ShaderNodeMath", operation="MULTIPLY")
    span.inputs[1].default_value = SPACING
    sub = add(t, "ShaderNodeMath", operation="SUBTRACT")
    sub.inputs[1].default_value = 1.0
    t.links.new(gin.outputs["Towers"], sub.inputs[0])
    t.links.new(sub.outputs[0], span.inputs[0])
    for axis in ("Size X", "Size Y"):
        t.links.new(span.outputs[0], grid.inputs[axis])
    for axis in ("Vertices X", "Vertices Y"):
        t.links.new(gin.outputs["Towers"], grid.inputs[axis])
    pts = add(t, "GeometryNodeMeshToPoints")
    t.links.new(grid.outputs["Mesh"], pts.inputs["Mesh"])
    cube = add(t, "GeometryNodeMeshCube")
    lift = add(t, "GeometryNodeTransform")
    lift.inputs["Translation"].default_value = (0.0, 0.0, 0.5)
    t.links.new(cube.outputs["Mesh"], lift.inputs["Geometry"])
    inst = add(t, "GeometryNodeInstanceOnPoints")
    t.links.new(pts.outputs["Points"], inst.inputs["Points"])
    t.links.new(lift.outputs["Geometry"], inst.inputs["Instance"])
    size = size_nodes(t, seed)
    t.links.new(size, inst.inputs["Scale"])
    setm = add(t, "GeometryNodeSetMaterial")
    setm.inputs["Material"].default_value = material
    t.links.new(inst.outputs["Instances"], setm.inputs["Geometry"])
    t.links.new(setm.outputs["Geometry"], gout.inputs["Geometry"])
    return t, seed_in.identifier, count_in.identifier


def facade_material(night):
    m = bpy.data.materials.new("Facade")
    nt = m.node_tree
    nt.nodes.clear()
    out = add(nt, "ShaderNodeOutputMaterial")
    bsdf = add(nt, "ShaderNodeBsdfPrincipled")
    pos = add(nt, "ShaderNodeNewGeometry")
    sep = add(nt, "ShaderNodeSeparateXYZ")
    nt.links.new(pos.outputs["Position"], sep.inputs[0])
    horiz = add(nt, "ShaderNodeMath", operation="ADD")
    nt.links.new(sep.outputs["X"], horiz.inputs[0])
    nt.links.new(sep.outputs["Y"], horiz.inputs[1])
    cell = add(nt, "ShaderNodeCombineXYZ")
    scale_h = add(nt, "ShaderNodeMath", operation="DIVIDE")
    scale_h.inputs[1].default_value = 2.6
    nt.links.new(horiz.outputs[0], scale_h.inputs[0])
    scale_v = add(nt, "ShaderNodeMath", operation="DIVIDE")
    scale_v.inputs[1].default_value = 3.6
    nt.links.new(sep.outputs["Z"], scale_v.inputs[0])
    nt.links.new(scale_h.outputs[0], cell.inputs["X"])
    nt.links.new(scale_v.outputs[0], cell.inputs["Z"])
    return finish_facade(nt, m, out, bsdf, cell, night)


def window_mask(nt, sepf):
    """1 inside a window, 0 on the wall, from the cell fraction."""
    mask = None
    for axis, (lo, hi) in (("X", (0.18, 0.82)), ("Z", (0.2, 0.8))):
        a = add(nt, "ShaderNodeMath", operation="GREATER_THAN")
        a.inputs[1].default_value = lo
        nt.links.new(sepf.outputs[axis], a.inputs[0])
        b = add(nt, "ShaderNodeMath", operation="LESS_THAN")
        b.inputs[1].default_value = hi
        nt.links.new(sepf.outputs[axis], b.inputs[0])
        both = add(nt, "ShaderNodeMath", operation="MULTIPLY")
        nt.links.new(a.outputs[0], both.inputs[0])
        nt.links.new(b.outputs[0], both.inputs[1])
        if mask is None:
            mask = both
            continue
        joined = add(nt, "ShaderNodeMath", operation="MULTIPLY")
        nt.links.new(mask.outputs[0], joined.inputs[0])
        nt.links.new(both.outputs[0], joined.inputs[1])
        mask = joined
    return mask


def finish_facade(nt, m, out, bsdf, cell, night):
    """Window mask from the cell, glow by hash of the cell number."""
    frac = add(nt, "ShaderNodeVectorMath", operation="FRACTION")
    nt.links.new(cell.outputs[0], frac.inputs[0])
    fl = add(nt, "ShaderNodeVectorMath", operation="FLOOR")
    nt.links.new(cell.outputs[0], fl.inputs[0])
    sepf = add(nt, "ShaderNodeSeparateXYZ")
    nt.links.new(frac.outputs[0], sepf.inputs[0])
    mask = window_mask(nt, sepf)
    hashed = add(nt, "ShaderNodeTexWhiteNoise", noise_dimensions="3D")
    nt.links.new(fl.outputs[0], hashed.inputs["Vector"])
    lit = add(nt, "ShaderNodeMath", operation="LESS_THAN")
    lit.inputs[1].default_value = 0.35 if night else 0.0
    nt.links.new(hashed.outputs["Value"], lit.inputs[0])
    glow = add(nt, "ShaderNodeMath", operation="MULTIPLY")
    nt.links.new(mask.outputs[0], glow.inputs[0])
    nt.links.new(lit.outputs[0], glow.inputs[1])
    ramp = add(nt, "ShaderNodeMix", data_type="RGBA")
    ramp.inputs["A"].default_value = (0.06, 0.07, 0.09, 1.0)
    ramp.inputs["B"].default_value = (0.02, 0.05, 0.1, 1.0)
    nt.links.new(mask.outputs[0], ramp.inputs["Factor"])
    nt.links.new(ramp.outputs["Result"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 0.25
    bsdf.inputs["Emission Color"].default_value = (1.0, 0.62, 0.3, 1.0)
    nt.links.new(glow.outputs[0], bsdf.inputs["Emission Strength"])
    nt.links.new(bsdf.outputs[0], out.inputs["Surface"])
    return m


def add_ground():
    bpy.ops.mesh.primitive_plane_add(size=2000.0)
    ground = bpy.context.object
    ground.name = "Ground"
    mat = bpy.data.materials.new("Asphalt")
    mat.node_tree.nodes["Principled BSDF"].inputs[
        "Base Color"].default_value = (0.03, 0.03, 0.035, 1.0)
    ground.data.materials.append(mat)
    return ground


def build_scene(args):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    mat = facade_material(args.night)
    tree, seed_id, count_id = tower_tree(mat)
    bpy.ops.mesh.primitive_plane_add(size=1.0)
    block = bpy.context.object
    block.name = "TowerBlock"
    mod = block.modifiers.new("Towers", "NODES")
    mod.node_group = tree
    mod.properties.inputs[seed_id]["value"] = args.seed
    mod.properties.inputs[count_id]["value"] = args.towers
    block.update_tag()
    add_ground()
    return sc, block


def set_sky(sc, night):
    world = bpy.data.worlds.new("Sky")
    sc.world = world
    nt = world.node_tree
    nt.nodes.clear()
    sky = add(nt, "ShaderNodeTexSky", sky_type="MULTIPLE_SCATTERING")
    sky.sun_elevation = math.radians(-8.0 if night else 24.0)
    sky.sun_rotation = math.radians(210.0)
    sky.air_density = 1.0
    bg = add(nt, "ShaderNodeBackground")
    bg.inputs["Strength"].default_value = 0.6 if night else 1.0
    out = add(nt, "ShaderNodeOutputWorld")
    nt.links.new(sky.outputs[0], bg.inputs["Color"])
    nt.links.new(bg.outputs[0], out.inputs["Surface"])


def set_camera(sc, towers):
    reach = SPACING * towers
    cam_data = bpy.data.cameras.new("Cam")
    cam_data.lens = 35.0
    cam = bpy.data.objects.new("Cam", cam_data)
    sc.collection.objects.link(cam)
    cam.location = (-reach * 1.5, -reach * 1.7, 90.0)
    aim = cam.constraints.new("TRACK_TO")
    target = bpy.data.objects.new("Aim", None)
    target.location = (0.0, 0.0, 70.0)
    sc.collection.objects.link(target)
    aim.target = target
    aim.track_axis = "TRACK_NEGATIVE_Z"
    aim.up_axis = "UP_Y"
    sc.camera = cam


def configure_render(sc, args, path):
    r = sc.render
    r.resolution_x, r.resolution_y = args.width, args.height
    r.resolution_percentage = 100
    r.filepath = path
    r.image_settings.file_format = "PNG"
    sc.view_settings.view_transform = "AgX"
    # Multiple Scattering skies are very bright; lower the exposure [S4003]
    sc.view_settings.exposure = 0.0 if args.night else -3.0
    if args.engine == "CYCLES":
        r.engine = "CYCLES"
        sc.cycles.device = "CPU"
        sc.cycles.samples = args.samples
        sc.cycles.use_adaptive_sampling = True
        sc.cycles.adaptive_threshold = 0.05
        sc.cycles.use_denoising = True
    else:
        r.engine = "BLENDER_EEVEE"


def main():
    global bpy
    args = parse(sys.argv)
    if args.use not in ("camera-plan", "test"):
        sys.exit("refused: these towers are built from shapes, for a camera "
                 "plan or a test only (--use camera-plan or --use test); for "
                 "a client render give a supplied, scanned or generated model")
    import bpy
    os.makedirs(args.out, exist_ok=True)
    sc, block = build_scene(args)
    set_sky(sc, args.night)
    set_camera(sc, args.towers)
    png = os.path.join(args.out, f"block-{args.seed}.png")
    configure_render(sc, args, png)
    dg = bpy.context.evaluated_depsgraph_get()
    n = sum(1 for i in dg.object_instances if i.is_instance)
    report = {"blender": bpy.app.version_string, "seed": args.seed,
              "towers": args.towers, "instances": n,
              "engine": sc.render.engine, "night": args.night,
              "rendered": False, "seconds": None, "file": png}
    if not args.dry_run:
        t0 = time.time()
        bpy.ops.render.render(write_still=True)
        report["rendered"] = os.path.exists(png)
        report["seconds"] = round(time.time() - t0, 2)
    with open(os.path.join(args.out, "report.json"), "w") as fh:
        json.dump(report, fh, indent=2)
    print(json.dumps(report))


if __name__ == "__main__":
    main()
