"""Three calm key frames: strangers, tangled, lock.
Run: python keyframes.py <out-dir> [percent] [samples] [name...]"""
import math
import os
import random
import sys

import bpy
from mathutils import Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from forms import PIECES, materials, piece, stand  # noqa: E402

YELLOW = (0.93, 0.56, 0.064)
# x, y, yaw, size: no grid, strong size contrast, backs half turned
STRANGERS = {'paper': (-0.55, -1.5, 34, 1.18), 'stone': (0.75, 1.5, -48, 1.0),
             'metal': (-0.5, 5.2, 52, 0.8), 'glass': (0.7, -2.0, -30, 0.55)}
TANGLED = {'paper': (-1.15, 0.2, 30, 1.2), 'stone': (1.1, 1.3, -40, 1.1),
           'metal': (-0.55, 2.9, 18, 1.0), 'glass': (0.75, -0.9, -22, 0.8)}


def reset(percent, samples):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.render.resolution_x, scene.render.resolution_y = 1080, 1920
    scene.render.resolution_percentage = percent
    scene.view_settings.view_transform = 'AgX'
    scene.view_settings.look = 'AgX - Medium High Contrast'
    scene.world = bpy.data.worlds.new('room')
    scene.world.use_nodes = True
    back = scene.world.node_tree.nodes['Background']
    back.inputs['Color'].default_value = (0.0055, 0.0075, 0.0105, 1)
    return scene


def link(obj):
    bpy.context.collection.objects.link(obj)
    return obj


def aim(obj, at):
    way = Vector(at) - obj.location
    obj.rotation_euler = way.to_track_quat('-Z', 'Y').to_euler()


def area(at, look, power, size, colour=(1.0, 0.95, 0.88)):
    lamp = bpy.data.lights.new('area', 'AREA')
    lamp.energy, lamp.size, lamp.color = power, size, colour
    obj = link(bpy.data.objects.new('area', lamp))
    obj.location = at
    aim(obj, look)


def floor():
    bpy.ops.mesh.primitive_plane_add(size=80)
    m = bpy.data.materials.new('floor')
    m.use_nodes = True
    bsdf = m.node_tree.nodes['Principled BSDF']
    bsdf.inputs['Base Color'].default_value = (0.012, 0.014, 0.018, 1)
    bsdf.inputs['Roughness'].default_value = 0.42
    bpy.context.object.data.materials.append(m)


def camera(at, look, lens, focus, stop):
    cam = bpy.data.cameras.new('cam')
    cam.lens, cam.sensor_fit, cam.sensor_height = lens, 'VERTICAL', 36
    cam.dof.use_dof = True
    cam.dof.focus_distance = (Vector(focus) - Vector(at)).length
    cam.dof.aperture_fstop = stop
    obj = link(bpy.data.objects.new('cam', cam))
    obj.location = at
    aim(obj, look)
    bpy.context.scene.camera = obj


def glow(strength):
    m = bpy.data.materials.new('yellow')
    m.use_nodes = True
    bsdf = m.node_tree.nodes['Principled BSDF']
    bsdf.inputs['Base Color'].default_value = (*YELLOW, 1)
    bsdf.inputs['Emission Color'].default_value = (*YELLOW, 1)
    bsdf.inputs['Emission Strength'].default_value = strength
    return m


def point(at, radius=0.085):
    """The client's question: the one warm thing in the room."""
    bpy.ops.mesh.primitive_uv_sphere_add(radius=radius, location=at,
                                         segments=48, ring_count=24)
    bpy.context.object.data.materials.append(glow(2.2))
    lamp = bpy.data.lights.new('q', 'POINT')
    lamp.energy, lamp.color, lamp.shadow_soft_size = 28.0, YELLOW, radius
    link(bpy.data.objects.new('q', lamp)).location = at


def trail(points, thick=0.016):
    """A thin line of light through the points, fading to its start."""
    curve = bpy.data.curves.new('trail', 'CURVE')
    curve.dimensions, curve.bevel_depth = '3D', thick
    spline = curve.splines.new('BEZIER')
    spline.bezier_points.add(len(points) - 1)
    for i, (bp, at) in enumerate(zip(spline.bezier_points, points)):
        bp.co = at
        bp.handle_left_type = bp.handle_right_type = 'AUTO'
        bp.radius = 0.12 + 0.88 * i / max(1, len(points) - 1)
    obj = link(bpy.data.objects.new('trail', curve))
    obj.data.materials.append(glow(1.8))


def room(layout, mats):
    floor()
    for spec in PIECES:
        x, y, yaw, size = layout[spec[0]]
        stand(piece(spec, mats), spec[3], x, y, yaw, size)
    for x, y, _yaw, size in layout.values():
        area((x * 1.3, y - 1.1, 3.6 * size + 1.2), (x, y, 0.5 * size),
             95 * size, 0.9)
    area((5.0, 6.0, 2.5), (0, 2.0, 0.0), 220, 4.0, (0.7, 0.8, 1.0))


def many_more(mats):
    """Other strangers, further back in the dark; no number is said."""
    random.seed(7)
    for i in range(11):
        spec = PIECES[i % 4]
        obj = piece(spec, mats)
        x = random.uniform(-4.5, 4.5)
        y = random.uniform(7.0, 14.0)
        stand(obj, spec[3], x, y, random.uniform(-80, 80),
              random.uniform(0.35, 0.8))
    area((0, 9, 7), (0, 10, 0), 260, 3.0, (0.75, 0.82, 1.0))


def strangers(mats):
    room(STRANGERS, mats)
    many_more(mats)
    camera((0.15, -8.2, 3.1), (0.0, 0.4, 1.35), 62, (0.4, 0.0, 0.6), 1.1)


def tangled(mats):
    room(TANGLED, mats)
    way = [(-1.0, -0.2, 1.5), (0.7, 0.9, 1.9), (0.1, 2.5, 1.0),
           (-0.8, 2.3, 1.7), (-1.2, 0.3, 0.6), (0.3, -1.2, 0.95),
           (1.2, 0.7, 0.8), (0.6, 2.0, 1.6), (-0.4, 2.6, 1.4),
           (-1.1, 0.0, 1.1), (-0.1, -0.2, 1.75), (1.0, -0.6, 1.3),
           (-0.5, -0.9, 0.7), (0.75, 0.2, 1.55), (0.15, -1.4, 1.3)]
    trail(way, 0.007)
    point(way[-1])
    camera((0.0, -8.6, 3.3), (0.0, 0.5, 1.3), 60, way[-1], 0.7)


def lock(mats):
    floor()
    for spec in PIECES:
        piece(spec, mats).location = (0, 0, 1.02)
    area((-2.8, -2.6, 4.4), (0, 0, 1.0), 260, 1.6)
    area((3.2, -0.6, 1.6), (0, 0, 1.0), 30, 2.4, (0.7, 0.8, 1.0))
    area((0.5, 2.4, 3.2), (0, 0, 1.2), 120, 0.8)
    trail([(-3.4, -0.3, 1.02), (-1.2, -0.27, 1.02), (0.4, -0.27, 1.02),
           (1.12, -0.3, 1.02)], 0.007)
    point((1.12, -0.3, 1.02), 0.05)
    camera((0.7, -10.4, 2.3), (0.0, 0.0, 1.22), 85, (0, -0.21, 1.02), 1.1)


SHOTS = {'strangers': strangers, 'tangled': tangled, 'lock': lock}


def main(out, percent=100, samples=96, *names):
    for name in names or SHOTS:
        scene = reset(int(percent), int(samples))
        SHOTS[name](materials())
        scene.view_settings.exposure = 0.35
        scene.render.filepath = os.path.join(out, f'{name}.png')
        bpy.ops.render.render(write_still=True)


if __name__ == '__main__':
    main(*sys.argv[1:])
