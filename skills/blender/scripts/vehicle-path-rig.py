"""Vehicle on a path with driven wheels and honest motion blur.

Builds an invented proxy car (box body, four wheels), a closed or open
Bezier road path, a Follow Path constraint, one animated distance value
that drives the path position and every wheel (so wheels never slip),
a chase or side camera, and a 180 degree shutter. Writes a .blend.

Run with the full Blender binary:
  blender -b --python vehicle-path-rig.py -- --out car.blend
or with the bpy module:
  python -I vehicle-path-rig.py --out car.blend --frames 120
Arguments: --out FILE (required), --frames N (120),
--fps N (30; 24 for cinematic), --speed-kmh N (90), --radius M (0.34),
--camera chase|side (chase), --shutter F (0.5), --engine CYCLES|EEVEE
(CYCLES).
See library/vehicles-action/vehicle-motion-paths.md.
"""
import argparse
import math
import sys

import bpy

ROAD = [(0, 0, 0), (0, 40, 0), (25, 80, 0), (60, 100, 0), (100, 100, 0)]


def parse_args(argv):
    if "--" in argv:
        argv = argv[argv.index("--") + 1:]
    p = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    p.add_argument("--out", required=True)
    p.add_argument("--frames", type=int, default=120)
    p.add_argument("--fps", type=int, default=30)
    p.add_argument("--speed-kmh", type=float, default=90.0)
    p.add_argument("--radius", type=float, default=0.34)
    p.add_argument("--camera", choices=("chase", "side"), default="chase")
    p.add_argument("--shutter", type=float, default=0.5)
    p.add_argument("--engine", choices=("CYCLES", "EEVEE"),
                   default="CYCLES")
    return p.parse_args(argv)


def make_road():
    curve = bpy.data.curves.new("Road", "CURVE")
    curve.dimensions = "3D"
    spline = curve.splines.new("BEZIER")
    spline.bezier_points.add(len(ROAD) - 1)
    for pt, co in zip(spline.bezier_points, ROAD):
        pt.co = co
        pt.handle_left_type = pt.handle_right_type = "AUTO"
    obj = bpy.data.objects.new("Road", curve)
    bpy.context.scene.collection.objects.link(obj)
    return obj


def curve_length(road):
    """Length in metres (object scale 1): sum of the spline lengths."""
    return sum(sp.calc_length() for sp in road.data.splines)


def box(name, size, loc, parent):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    obj = bpy.context.active_object
    obj.name, obj.scale, obj.parent = name, size, parent
    return obj


def wheel(name, radius, loc, parent):
    bpy.ops.mesh.primitive_cylinder_add(
        radius=radius, depth=0.25, rotation=(0, math.pi / 2, 0),
        location=loc)
    obj = bpy.context.active_object
    bpy.ops.object.transform_apply(rotation=True)
    obj.name, obj.parent = name, parent
    return obj


def drive_wheel(obj, radius):
    """Rolling without slip: angle = distance / radius (about X)."""
    fcurve = obj.driver_add("rotation_euler", 0)
    var = fcurve.driver.variables.new()
    var.name = "dist"
    var.type = "SINGLE_PROP"
    var.targets[0].id = obj.parent
    var.targets[0].data_path = '["travelled"]'
    fcurve.driver.expression = f"-dist / {radius}"


def make_car(radius):
    root = bpy.data.objects.new("CarRoot", None)
    bpy.context.scene.collection.objects.link(root)
    root["travelled"] = 0.0
    box("Body", (0.9, 2.1, 0.45), (0, 0, radius + 0.45), root)
    for i, (x, y) in enumerate([(-0.85, 1.3), (0.85, 1.3),
                                (-0.85, -1.3), (0.85, -1.3)]):
        drive_wheel(wheel(f"Wheel{i}", radius, (x, y, radius), root),
                    radius)
    return root


def animate(root, road, frames, fps, speed_kmh):
    length = curve_length(road)
    root["length"] = length
    con = root.constraints.new("FOLLOW_PATH")
    con.target, con.use_curve_follow = road, True
    con.use_fixed_location, con.forward_axis = True, "FORWARD_Y"
    drv = con.driver_add("offset_factor").driver
    var = drv.variables.new()
    var.targets[0].id, var.targets[0].data_path = root, '["travelled"]'
    var.name = "d"
    drv.expression = "min(d / %f, 1.0)" % length
    metres = speed_kmh / 3.6 * (frames - 1) / fps
    for frame, value in ((1, 0.0), (frames, min(metres, length))):
        root["travelled"] = value
        root.keyframe_insert('["travelled"]', frame=frame)
    for fc in root.animation_data.action.layers[0].strips[0] \
            .channelbag(root.animation_data.action.slots[0]).fcurves:
        for kp in fc.keyframe_points:
            kp.interpolation = "LINEAR"
    return length


def make_camera(root, kind):
    cam = bpy.data.objects.new("Cam", bpy.data.cameras.new("Cam"))
    bpy.context.scene.collection.objects.link(cam)
    cam.parent = root
    cam.location = (0, -7, 1.6) if kind == "chase" else (5.5, 0.5, 0.9)
    tr = cam.constraints.new("TRACK_TO")
    tr.target, tr.track_axis, tr.up_axis = root, "TRACK_NEGATIVE_Z", "UP_Y"
    cam.data.lens = 35 if kind == "chase" else 50
    bpy.context.scene.camera = cam


def add_light():
    sun = bpy.data.objects.new("Sun", bpy.data.lights.new("Sun", "SUN"))
    sun.rotation_euler = (math.radians(50), 0, math.radians(30))
    sun.data.energy = 4.0
    bpy.context.scene.collection.objects.link(sun)
    world = bpy.data.worlds.new("Sky")
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs[0].default_value = \
        (0.45, 0.6, 0.85, 1.0)
    bpy.context.scene.world = world


def set_render(args):
    sc = bpy.context.scene
    sc.render.fps = args.fps
    sc.frame_start, sc.frame_end = 1, args.frames
    sc.render.engine = "CYCLES" if args.engine == "CYCLES" \
        else "BLENDER_EEVEE"
    sc.render.use_motion_blur = True
    sc.render.motion_blur_shutter = args.shutter
    sc.render.motion_blur_position = "CENTER"


def main(argv):
    args = parse_args(argv)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    road = make_road()
    root = make_car(args.radius)
    length = animate(root, road, args.frames, args.fps, args.speed_kmh)
    make_camera(root, args.camera)
    add_light()
    set_render(args)
    bpy.ops.wm.save_as_mainfile(filepath=args.out)
    print(f"road {length:.1f} m, {args.speed_kmh} km/h, saved {args.out}")


if __name__ == "__main__":
    main(sys.argv[1:])
