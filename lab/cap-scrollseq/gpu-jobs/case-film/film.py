# Cycles render of the case film. Run: blender -b -P film.py -- desk|phone
# Mirrors src/render/pose.js and product.js so the lab frames and these
# frames share timing, framing and beats. Output: ./out/<set>/fNNN.png
import math
import os
import sys

import bpy

SET = sys.argv[sys.argv.index('--') + 1]
N, W, H = {'desk': (150, 1440, 900), 'phone': (60, 450, 900)}[SET]
PORTRAIT = SET == 'phone'
BG = (0.838, 0.855, 0.888)  # linear value of #eceef2 under Standard
WID, DEP, BASE, UPPER, LID = 2.3, 1.3, 0.6, 0.42, 0.5

PHASES = {'turn': (0, .3), 'open': (.22, .5), 'rise': (.46, .72),
          'explode': (.7, .95)}


def ss(x):
    x = min(1, max(0, x))
    return x * x * (3 - 2 * x)


def ph(t, k):
    a, b = PHASES[k]
    return ss((t - a) / (b - a))


def mix(a, b, k):
    return a + (b - a) * k


def mat(name, color, rough=0.35, metal=0, coat=0, emit=None):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat
    if emit:
        b.inputs['Emission Color'].default_value = (*emit, 1)
        b.inputs['Emission Strength'].default_value = 6
    return m


def rbox(name, w, h, d, r, m):
    bpy.ops.mesh.primitive_cube_add(size=1)
    o = bpy.context.object
    o.name = name
    o.scale = (w, d, h)
    bpy.ops.object.transform_apply(scale=True)
    bv = o.modifiers.new('bevel', 'BEVEL')
    bv.width, bv.segments, bv.limit_method = r, 8, 'NONE'
    bpy.ops.object.shade_smooth()
    o.data.materials.append(m)
    return o


def pod(m, metal):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.34, segments=64,
                                         ring_count=32)
    head = bpy.context.object
    head.scale = (1, 1.05, 0.92)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.1, depth=0.82,
                                        location=(0, -0.08, -0.48))
    stem = bpy.context.object
    bv = stem.modifiers.new('b', 'BEVEL')
    bv.width, bv.segments = 0.07, 6
    for o in (head, stem):
        bpy.context.view_layer.objects.active = o
        bpy.ops.object.shade_smooth()
        o.data.materials.append(m)
    root = bpy.data.objects.new('pod', None)
    bpy.context.collection.objects.link(root)
    head.parent = stem.parent = root
    return root


def build():
    shell = mat('shell', (0.9, 0.9, 0.88), 0.3, 0, 0.6)
    dark = mat('dark', (0.02, 0.02, 0.03), 0.5)
    glow = mat('glow', (0.05, 0.2, 0.2), 0.4, emit=(0.2, 0.9, 0.78))
    o = {}
    o['body'] = rbox('body', WID, BASE + UPPER, DEP, 0.1, shell)
    o['base'] = rbox('base', WID, BASE, DEP, 0.1, shell)
    o['upper'] = rbox('upper', WID, UPPER, DEP, 0.1, shell)
    o['lid'] = rbox('lid', WID, LID, DEP, 0.12, shell)
    o['lid'].data.transform(__import__('mathutils').Matrix.Translation(
        (0, -DEP / 2, LID / 2)))
    bpy.ops.mesh.primitive_torus_add(major_radius=0.55, minor_radius=0.09)
    o['core'] = bpy.context.object
    o['core'].data.materials.append(glow)
    o['pods'] = [pod(shell, None) for _ in range(2)]
    o['wells'] = []
    for _ in range(2):
        bpy.ops.mesh.primitive_circle_add(radius=0.26, fill_type='NGON')
        w = bpy.context.object
        w.data.materials.append(dark)
        o['wells'].append(w)
    return o


def pose(o, t):
    top = BASE + UPPER
    rise, ex = ph(t, 'rise'), ph(t, 'explode')
    lift = ex * 1.05
    split = ex > 0.001
    for k in ('base', 'upper', 'core'):
        o[k].hide_render = not split
    o['body'].hide_render = split
    o['body'].location.z = top / 2
    o['base'].location.z = BASE / 2 - ex * 0.25
    o['upper'].location.z = BASE + UPPER / 2 + lift
    o['core'].location.z = BASE + 0.02 + ex * 0.38
    o['lid'].location = (0, DEP / 2, top + lift)
    o['lid'].rotation_euler = (-ph(t, 'open') * 1.85, 0, 0)
    for i, p in enumerate(o['pods']):
        s = 1 if i else -1
        p.location = (s * (0.52 + rise * 0.42), -(0.05 + rise * 0.15),
                      top + lift + 0.12 + rise * 1.15)
        p.rotation_euler = (0, s * rise * 0.22, -s * rise * 0.5)
        o['wells'][i].location = (s * 0.52, -0.05, top + lift + 0.004)


def camera(t):
    turn, op, ex = ph(t, 'turn'), ph(t, 'open'), ph(t, 'explode')
    az = mix(-0.9, 0.35, turn) + mix(0, -0.25, ex)
    el = mix(0.2, 0.42, op) + mix(0, 0.28, ex)
    dist = mix(8.6, 8.4, op) + mix(0, 3.4, ex)
    aim = mix(0.62, 1.15, op) + mix(0, 0.65, ex)
    r = dist * (1.55 if PORTRAIT else 0.9)
    x = math.sin(az) * math.cos(el) * r
    z = math.cos(az) * math.cos(el) * r
    y = aim + math.sin(el) * r
    cam = bpy.data.objects['cam']
    cam.location = (x, -z, y)
    d = (cam.location - __import__('mathutils').Vector((0, 0, aim)))
    cam.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()


def scene_setup():
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.samples = 128
    sc.cycles.use_denoising = True
    sc.cycles.denoiser = 'OPTIX'
    prefs = bpy.context.preferences.addons['cycles'].preferences
    prefs.compute_device_type = 'OPTIX'
    prefs.get_devices()
    for d in prefs.devices:
        d.use = True
    sc.cycles.device = 'GPU'
    sc.render.resolution_x, sc.render.resolution_y = W, H
    sc.render.film_transparent = True
    sc.view_settings.view_transform = 'Standard'
    sc.world = bpy.data.worlds.new('w')
    sc.world.use_nodes = True
    bg = sc.world.node_tree.nodes['Background']
    bg.inputs['Color'].default_value = (0.9, 0.92, 0.96, 1)
    bg.inputs['Strength'].default_value = 0.9
    cd = bpy.data.cameras.new('cam')
    cd.sensor_fit, cd.angle = 'VERTICAL', math.radians(26)
    if PORTRAIT:
        cd.shift_y = -0.1
    else:
        cd.shift_x = -0.14
    cam = bpy.data.objects.new('cam', cd)
    sc.collection.objects.link(cam)
    sc.camera = cam
    for loc, e, col in (((-4, -5, 8), 900, (1, .96, .91)),
                        ((5, 5, 4), 500, (.84, .89, 1))):
        ld = bpy.data.lights.new('l', 'AREA')
        ld.energy, ld.size, ld.color = e, 6, col
        lo = bpy.data.objects.new('l', ld)
        lo.location = loc
        sc.collection.objects.link(lo)
        c = lo.constraints.new('TRACK_TO')
        c.target = bpy.data.objects['cam']
        c.track_axis, c.up_axis = 'TRACK_NEGATIVE_Z', 'UP_Y'
    bpy.ops.mesh.primitive_plane_add(size=60)
    bpy.context.object.is_shadow_catcher = True
    comp(sc)


def comp(sc):
    sc.use_nodes = True
    nt = sc.node_tree
    nt.nodes.clear()
    rl = nt.nodes.new('CompositorNodeRLayers')
    col = nt.nodes.new('CompositorNodeRGB')
    col.outputs[0].default_value = (*BG, 1)
    ao = nt.nodes.new('CompositorNodeAlphaOver')
    out = nt.nodes.new('CompositorNodeComposite')
    nt.links.new(col.outputs[0], ao.inputs[1])
    nt.links.new(rl.outputs['Image'], ao.inputs[2])
    nt.links.new(ao.outputs[0], out.inputs['Image'])


def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene_setup()
    o = build()
    os.makedirs(f'out/{SET}', exist_ok=True)
    for i in range(N):
        t = i / (N - 1)
        pose(o, t)
        camera(t)
        bpy.context.scene.render.filepath = f'out/{SET}/f{i:03d}.png'
        bpy.ops.render.render(write_still=True)


main()
