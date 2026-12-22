"""The four forms of the calm film: quarters of one disc, each its own
material and typeface. Blender (bpy) scene parts."""
import math
import os

import bpy

FONTS = os.path.join(os.path.dirname(__file__), '..', '..', '..',
                     'packages/studio/assets/made/art-fonts')
RADIUS = 1.0
DEPTH = 0.42
GAP = 0.006
# name, label, font, quadrant start angle, material key, ink key
PIECES = [
    ('paper', 'Quotation\nsystem', 'serif', 90, 'paper', 'ink'),
    ('stone', 'CRM', 'round', 0, 'stone', 'ink'),
    ('metal', 'ERP', 'heavy', 180, 'metal', 'light'),
    ('glass', 'Payroll', 'condensed', 270, 'glass', 'light'),
]


def node(tree, kind, **inputs):
    n = tree.nodes.new(kind)
    for key, value in inputs.items():
        n.inputs[key].default_value = value
    return n


def base_material(name, colour, rough, metal=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes['Principled BSDF']
    bsdf.inputs['Base Color'].default_value = (*colour, 1)
    bsdf.inputs['Roughness'].default_value = rough
    bsdf.inputs['Metallic'].default_value = metal
    return m, m.node_tree, bsdf


def grain(tree, bsdf, scale, strength, stretch=(1, 1, 1)):
    """Fine surface relief, so light has something to catch."""
    coords = node(tree, 'ShaderNodeTexCoord')
    mapping = node(tree, 'ShaderNodeMapping', Scale=stretch)
    noise = node(tree, 'ShaderNodeTexNoise', Scale=scale, Detail=8.0)
    bump = node(tree, 'ShaderNodeBump', Strength=strength, Distance=0.02)
    link = tree.links.new
    link(coords.outputs['Object'], mapping.inputs['Vector'])
    link(mapping.outputs['Vector'], noise.inputs['Vector'])
    link(noise.outputs['Fac'], bump.inputs['Height'])
    link(bump.outputs['Normal'], bsdf.inputs['Normal'])


def veined(tree, bsdf, low, high, scale):
    """Two tones of one stone, in soft horizontal beds."""
    coords = node(tree, 'ShaderNodeTexCoord')
    mapping = node(tree, 'ShaderNodeMapping', Scale=(1, 1, 4))
    noise = node(tree, 'ShaderNodeTexNoise', Scale=scale, Detail=12.0,
                 Roughness=0.7)
    ramp = tree.nodes.new('ShaderNodeValToRGB')
    stops = ramp.color_ramp.elements
    stops[0].position, stops[0].color = 0.38, (*low, 1)
    stops[1].position, stops[1].color = 0.64, (*high, 1)
    link = tree.links.new
    link(coords.outputs['Object'], mapping.inputs['Vector'])
    link(mapping.outputs['Vector'], noise.inputs['Vector'])
    link(noise.outputs['Fac'], ramp.inputs['Fac'])
    link(ramp.outputs['Color'], bsdf.inputs['Base Color'])


def materials():
    out = {}
    m, t, b = base_material('paper', (0.72, 0.68, 0.60), 0.92)
    grain(t, b, 90.0, 0.35)
    out['paper'] = m
    m, t, b = base_material('stone', (0.3, 0.27, 0.23), 0.7)
    veined(t, b, (0.17, 0.15, 0.13), (0.40, 0.36, 0.30), 2.2)
    grain(t, b, 28.0, 0.5)
    out['stone'] = m
    m, t, b = base_material('metal', (0.30, 0.29, 0.27), 0.34, 1.0)
    grain(t, b, 7.0, 0.16, (1, 1, 60))
    out['metal'] = m
    m, t, b = base_material('glass', (0.16, 0.17, 0.19), 0.06)
    b.inputs['Transmission Weight'].default_value = 0.92
    b.inputs['IOR'].default_value = 1.52
    b.inputs['Coat Weight'].default_value = 0.6
    out['glass'] = m
    out['ink'] = base_material('ink', (0.012, 0.012, 0.014), 0.6)[0]
    out['light'] = base_material('light', (0.62, 0.60, 0.55), 0.45)[0]
    return out


def sector_mesh(name, start, steps=64):
    """A quarter of a thick disc, its corner at the object's origin."""
    a0 = math.radians(start)
    mid = a0 + math.pi / 4
    off = (math.cos(mid) * GAP, math.sin(mid) * GAP)
    arc = [(math.cos(a0 + math.pi / 2 * i / steps) * RADIUS + off[0],
            math.sin(a0 + math.pi / 2 * i / steps) * RADIUS + off[1])
           for i in range(steps + 1)]
    ring = [(off[0], off[1])] + arc
    n = len(ring)
    verts = [(x, -DEPTH / 2, z) for x, z in ring]
    verts += [(x, DEPTH / 2, z) for x, z in ring]
    faces = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))]
    faces += [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)]
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    return mesh


def label(text, font, start, material, parent):
    """The name, well inside the face: it never touches an edge."""
    curve = bpy.data.curves.new(text, 'FONT')
    curve.body = text
    curve.font = bpy.data.fonts.load(os.path.join(FONTS, f'{font}.ttf'))
    curve.align_x, curve.align_y = 'CENTER', 'CENTER'
    curve.space_line = 0.95
    obj = bpy.data.objects.new(text, curve)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.update()
    width = max(obj.dimensions.x / 0.54, obj.dimensions.y / 0.36)
    mid = math.radians(start + 45)
    obj.scale = (RADIUS / width,) * 3
    obj.location = (math.cos(mid) * 0.57, -DEPTH / 2 - 0.004,
                    math.sin(mid) * 0.57)
    obj.rotation_euler = (math.pi / 2, 0, 0)
    obj.data.materials.append(material)
    obj.parent = parent


def piece(spec, mats):
    name, text, font, start, material, ink = spec
    obj = bpy.data.objects.new(name, sector_mesh(name, start))
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mats[material])
    bevel = obj.modifiers.new('bevel', 'BEVEL')
    bevel.width, bevel.segments = 0.022, 4
    bevel.limit_method = 'ANGLE'
    label(text, font, start, mats[ink], obj)
    return obj


def stand(obj, start, x, y, yaw, size=1.0):
    """Set a quarter on the floor at x, y, turned by yaw degrees."""
    low = min(math.sin(math.radians(start)),
              math.sin(math.radians(start + 90)), 0.0)
    cx = math.cos(math.radians(start + 45)) * 0.55 * size
    turn = math.radians(yaw)
    obj.scale = (size,) * 3
    obj.rotation_euler = (0, 0, turn)
    obj.location = (x - cx * math.cos(turn), y - cx * math.sin(turn),
                    -low * RADIUS * size)
