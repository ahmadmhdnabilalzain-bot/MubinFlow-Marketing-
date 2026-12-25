// The headless bpy script for a seamless turntable, kept as text so
// the pack stays JS and Markdown only. Print it, or write it to a file:
//   node turntable-loop.mjs > turntable-loop.py
//   node turntable-loop.mjs --write /path/turntable-loop.py
// then: blender -b scene.blend -P turntable-loop.py -- --object Product
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

export const PYTHON = String.raw`"""Seamless turntable, Blender 5.3 headless.

blender -b scene.blend -P turntable-loop.py -- --object Product \
  --frames 240 --degrees 360 --axis Z --fps 30 --render-dir out/

Frame N+1 equals frame 1, so only frames 1..N are rendered. A swing
(--degrees not a multiple of 360) is refused unless --swing is given.
Keys are linear; actions are layered in 5.x, so curves are read from
the channelbag (three-d-animation-rigging.md).
"""
import argparse
import math
import sys

try:
    import bpy
except ImportError:  # the pure helpers are tested without Blender
    bpy = None

AXES = {"X": 0, "Y": 1, "Z": 2}


def parse_args(argv=None):
    argv = list(sys.argv if argv is None else argv)
    argv = argv[argv.index("--") + 1:] if "--" in argv else argv[1:]
    p = argparse.ArgumentParser(prog="turntable-loop.py")
    p.add_argument("--object", required=True)
    p.add_argument("--frames", type=int, default=240)
    p.add_argument("--degrees", type=float, default=360.0)
    p.add_argument("--axis", choices=sorted(AXES), default="Z")
    p.add_argument("--fps", type=int, default=30)
    p.add_argument("--render-dir", default="")
    p.add_argument("--seam-check", action="store_true")
    p.add_argument("--swing", action="store_true")
    a = p.parse_args(argv)
    if a.frames < 2:
        p.error("--frames must be at least 2")
    return a


def key_frames(frames, degrees):
    """Two keys: frame 1 at 0 and frame N+1 at the full turn."""
    return [(1, 0.0), (frames + 1, math.radians(degrees))]


def seam_error_degrees(degrees):
    """Angle between frame N+1 and frame 1; 0 means a seamless spin."""
    return abs(((degrees + 180.0) % 360.0) - 180.0)


def validate(args):
    if seam_error_degrees(args.degrees) > 1e-6 and not args.swing:
        raise ValueError("degrees is not a whole turn; pass --swing")


def pivot_for(obj):
    """Parent the object to an empty at its base so the turn is clean."""
    name = obj.name + "_Turn"
    empty = bpy.data.objects.new(name, None)
    empty.location = obj.location.copy()
    bpy.context.scene.collection.objects.link(empty)
    obj.parent = empty
    obj.matrix_parent_inverse = empty.matrix_world.inverted()
    return empty


def key_turn(empty, frames, degrees, axis):
    idx = AXES[axis]
    for frame, angle in key_frames(frames, degrees):
        empty.rotation_euler[idx] = angle
        empty.keyframe_insert("rotation_euler", index=idx, frame=frame)
    act = empty.animation_data.action
    bag = act.layers[0].strips[0].channelbag(act.slots[0])
    for fc in bag.fcurves:
        for kp in fc.keyframe_points:
            kp.interpolation = "LINEAR"


def set_range(scene, frames, fps, render_dir):
    scene.render.fps = fps
    scene.frame_start, scene.frame_end = 1, frames
    if render_dir:
        scene.render.filepath = render_dir.rstrip("/") + "/f_"


def render_seam(scene, frames, render_dir):
    """Render frame N+1 once, for comparison with frame 1 only."""
    scene.frame_set(frames + 1)
    scene.render.filepath = render_dir.rstrip("/") + "/seam_check.png"
    bpy.ops.render.render(write_still=True)


def main():
    args = parse_args()
    validate(args)
    obj = bpy.data.objects[args.object]
    empty = pivot_for(obj)
    key_turn(empty, args.frames, args.degrees, args.axis)
    scene = bpy.context.scene
    set_range(scene, args.frames, args.fps, args.render_dir)
    if args.seam_check and args.render_dir:
        render_seam(scene, args.frames, args.render_dir)
    print("turntable ok: frames 1..%d, %g degrees, axis %s"
          % (args.frames, args.degrees, args.axis))


if __name__ == "__main__":
    if bpy is None:
        sys.exit("run inside Blender: blender -b file.blend -P this -- ...")
    main()
`;

const here = process.argv[1]
  && fileURLToPath(import.meta.url) === process.argv[1];
if (here) {
  const i = process.argv.indexOf('--write');
  if (i > 0 && process.argv[i + 1]) {
    fs.writeFileSync(process.argv[i + 1], PYTHON);
  } else {
    process.stdout.write(PYTHON);
  }
}
