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
    stretch.inputs["Scale"].default_value = (38.0, 38.0, 38.0)
    noise = nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 2.4
    bump = nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.22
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


def floor(z):
    """The ground takes the soft shadow only: no band, no mirror."""
    bpy.ops.mesh.primitive_plane_add(size=80, location=(0, 0, z))
    plane = bpy.context.object
    plane.name = "floor"
    plane.is_shadow_catcher = True
    return plane


def light(floor_z):
    """Cool grey all round; warmth only from high on the left and from
    the right, each falling off."""
    room()
    floor(floor_z)
    area("warm", (1.0, 0.72, 0.46), 520, (5, 9), (17, -7, 5))
    area("warm-rim", (1.0, 0.62, 0.3), 200, (0.25, 3), (14, 2, 6))
    area("warm-left", (1.0, 0.62, 0.28), 1600, (7, 0.8), (-9, -1.5, 5.5),
         (-7, 0, 1))
    area("cool", (0.6, 0.74, 1.0), 1100, (3, 9), (-17, -7, 3))
    area("top", (0.96, 0.97, 1.0), 650, (20, 3), (0, -6, 12))
    area("front", (0.82, 0.87, 0.97), 420, (16, 6), (-3, -22, 3))


def etched(name, colour):
    """Satin engraved plate with its light baked in: even, from the
    upper left, only the cuts shading it; nothing can cast on it."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nodes, links = m.node_tree.nodes, m.node_tree.links
    nodes.remove(nodes["Principled BSDF"])

    def math(op, a, b=None):
        n = nodes.new("ShaderNodeMath")
        n.operation = op
        for k, v in enumerate((a, b)):
            if isinstance(v, (int, float)):
                n.inputs[k].default_value = v
            elif v is not None:
                links.new(v, n.inputs[k])
        return n.outputs[0]
    here = nodes.new("ShaderNodeNewGeometry")
    facing = nodes.new("ShaderNodeVectorMath")
    facing.operation = "DOT_PRODUCT"
    facing.inputs[1].default_value = (-0.52, -0.66, 0.54)
    links.new(here.outputs["Normal"], facing.inputs[0])
    grain = nodes.new("ShaderNodeTexNoise")
    grain.inputs["Scale"].default_value = 90.0
    links.new(here.outputs["Position"], grain.inputs["Vector"])
    across = nodes.new("ShaderNodeSeparateXYZ")
    links.new(here.outputs["Position"], across.inputs[0])
    lit = math("ADD", 0.12, math("MULTIPLY", facing.outputs["Value"], 1.35))
    lit = math("MULTIPLY", lit,
               math("ADD", 0.75, math("MULTIPLY", grain.outputs["Fac"], 0.5)))
    # satin falls off a little to the right and downwards
    lit = math("MULTIPLY", lit, math("ADD", 1.55, math(
        "ADD", math("MULTIPLY", across.outputs["X"], -0.08),
        math("MULTIPLY", across.outputs["Z"], 0.06))))
    tint = nodes.new("ShaderNodeVectorMath")
    tint.operation = "SCALE"
    tint.inputs[0].default_value = colour
    links.new(lit, tint.inputs["Scale"])
    out = nodes.new("ShaderNodeEmission")
    links.new(tint.outputs[0], out.inputs["Color"])
    links.new(out.outputs[0], nodes["Material Output"].inputs["Surface"])
    return m
