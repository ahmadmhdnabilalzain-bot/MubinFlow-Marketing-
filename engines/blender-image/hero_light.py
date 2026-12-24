"""The materials and the light of the picked picture: warm from the
right, cool from the left, a soft box above, a dark glossy floor."""
import bpy


def material(name, colour, rough):
    """Satin metal with a fine brushed grain."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nodes, links = m.node_tree.nodes, m.node_tree.links
    b = nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*colour, 1)
    b.inputs["Metallic"].default_value = 1.0
    b.inputs["Roughness"].default_value = rough
    where = nodes.new("ShaderNodeTexCoord")
    stretch = nodes.new("ShaderNodeMapping")
    stretch.inputs["Scale"].default_value = (1.2, 45.0, 45.0)
    noise = nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 1.0
    bump = nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.3
    bump.inputs["Distance"].default_value = 0.02
    links.new(where.outputs["Object"], stretch.inputs["Vector"])
    links.new(stretch.outputs["Vector"], noise.inputs["Vector"])
    links.new(noise.outputs["Fac"], bump.inputs["Height"])
    links.new(bump.outputs["Normal"], b.inputs["Normal"])
    return m


def shine(name, img):
    """A screen: its own picture, lit from within, in exact colour."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nodes, links = m.node_tree.nodes, m.node_tree.links
    nodes.remove(nodes["Principled BSDF"])
    tex = nodes.new("ShaderNodeTexImage")
    tex.image, tex.interpolation = img, "Cubic"
    lit = nodes.new("ShaderNodeEmission")
    tex.extension = "CLIP"
    past = nodes.new("ShaderNodeMix")  # past the capture: its own paper
    past.data_type = "RGBA"
    past.inputs["A"].default_value = (0.905, 0.922, 0.939, 1)
    links.new(tex.outputs["Alpha"], past.inputs["Factor"])
    links.new(tex.outputs["Color"], past.inputs["B"])
    links.new(past.outputs["Result"], lit.inputs["Color"])
    out = nodes["Material Output"]
    links.new(lit.outputs["Emission"], out.inputs["Surface"])
    return m


def area(name, colour, power, size, at, aim=(0, 0, -2)):
    from mathutils import Vector
    lamp = bpy.data.lights.new(name, "AREA")
    lamp.color, lamp.energy = colour, power
    lamp.shape, lamp.size, lamp.size_y = "RECTANGLE", size[0], size[1]
    obj = bpy.data.objects.new(name, lamp)
    obj.location = at
    obj.rotation_euler = (Vector(aim) - Vector(at)).to_track_quat(
        "-Z", "Y").to_euler()
    bpy.context.collection.objects.link(obj)
    return obj


def room():
    """What the metal mirrors: a dim studio, brighter overhead."""
    world = bpy.data.worlds.new("studio")
    bpy.context.scene.world = world
    world.use_nodes = True
    nodes, links = world.node_tree.nodes, world.node_tree.links
    where = nodes.new("ShaderNodeTexCoord")
    split = nodes.new("ShaderNodeSeparateXYZ")
    ramp = nodes.new("ShaderNodeValToRGB")
    half = nodes.new("ShaderNodeMapRange")
    half.inputs["From Min"].default_value = -1
    links.new(where.outputs["Generated"], split.inputs["Vector"])
    links.new(split.outputs["Z"], half.inputs["Value"])
    links.new(half.outputs["Result"], ramp.inputs["Fac"])
    stops = ramp.color_ramp.elements
    stops[0].position, stops[0].color = 0.3, (0.02, 0.025, 0.032, 1)
    stops[1].position, stops[1].color = 1.0, (0.5, 0.52, 0.56, 1)
    mid = stops.new(0.52)
    mid.color = (0.14, 0.15, 0.17, 1)
    links.new(ramp.outputs["Color"], nodes["Background"].inputs["Color"])


def fade_out(m, b):
    """The floor shows near the folio only: no horizon line."""
    nodes, links = m.node_tree.nodes, m.node_tree.links
    where = nodes.new("ShaderNodeNewGeometry")
    squash = nodes.new("ShaderNodeVectorMath")
    squash.operation = "MULTIPLY"
    squash.inputs[1].default_value = (1 / 15, 1 / 7, 0)
    length = nodes.new("ShaderNodeVectorMath")
    length.operation = "LENGTH"
    alpha = nodes.new("ShaderNodeMapRange")
    alpha.inputs["From Min"].default_value = 0.35
    alpha.inputs["To Min"].default_value = 1
    alpha.inputs["To Max"].default_value = 0
    links.new(where.outputs["Position"], squash.inputs[0])
    links.new(squash.outputs["Vector"], length.inputs[0])
    links.new(length.outputs["Value"], alpha.inputs["Value"])
    links.new(alpha.outputs["Result"], b.inputs["Alpha"])


def floor(z):
    bpy.ops.mesh.primitive_plane_add(size=80, location=(0, 0, z))
    plane = bpy.context.object
    m = bpy.data.materials.new("floor")
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (0.018, 0.022, 0.03, 1)
    b.inputs["Roughness"].default_value = 0.55
    b.inputs["Specular IOR Level"].default_value = 0.12
    fade_out(m, b)
    plane.data.materials.append(m)
    return plane


def light(floor_z):
    room()
    floor(floor_z)
    area("warm", (1.0, 0.56, 0.2), 3600, (3, 9), (17, -7, 4))
    area("warm-rim", (1.0, 0.7, 0.4), 2600, (1, 9), (14, 2, 3))
    area("warm-in", (1.0, 0.66, 0.32), 150, (0.6, 6), (1.5, -6, -2),
         (-5, 0, -2))
    area("cool", (0.42, 0.62, 1.0), 1300, (3, 9), (-17, -7, 3))
    area("top", (1.0, 0.97, 0.93), 600, (20, 3), (0, -6, 12))
    area("front", (0.85, 0.88, 0.95), 350, (16, 6), (-3, -22, 3))
