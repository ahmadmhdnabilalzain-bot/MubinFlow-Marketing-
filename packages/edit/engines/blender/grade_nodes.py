"""The grade as compositor nodes, run on a strip as a modifier.

The suite's grade maths is on encoded (sRGB) values, so the nodes
convert to sRGB, apply slope, offset, power (the CDL), contrast about
mid-gray, saturation, then the look table (an OCIO file transform),
and convert back to scene-linear, which the modifier expects.
"""
import bpy
from util import link, new_group

LIN = "Linear Rec.709"
SRGB = "sRGB"
CDL = "Offset/Power/Slope (ASC-CDL)"


def _conv(nt, src, dst):
    n = nt.nodes.new("CompositorNodeConvertColorSpace")
    n.from_color_space = src
    n.to_color_space = dst
    return n


def _cdl(nt, slope, offset, power):
    """Slope, offset, power. Colour sockets cannot hold a negative
    number, so the offset is a scalar base (the smallest channel, if
    it is below zero) plus a non-negative colour."""
    n = nt.nodes.new("CompositorNodeColorBalance")
    n.inputs["Type"].default_value = CDL
    base = min(0.0, min(offset))
    for name, v in (("Slope", slope), ("Offset",
                    [o - base for o in offset]), ("Power", power)):
        s = [i for i in n.inputs if i.name == name and i.type == "RGBA"]
        s[0].default_value = (v[0], v[1], v[2], 1.0)
    for i in n.inputs:
        if i.name == "Offset" and i.type == "VALUE":
            i.default_value = base
    return n


def _out(node):
    """The colour output of a node (a Mix node's is the third)."""
    return node.outputs[2] if node.bl_idname == "ShaderNodeMix" \
        else node.outputs[0]


def _mix(nt, factor):
    n = nt.nodes.new("ShaderNodeMix")
    n.data_type = "RGBA"
    n.clamp_factor = False
    n.inputs["Factor"].default_value = factor
    return n


def _saturation(nt, prev, value):
    """CDL saturation: luma (Rec.709 weights, on encoded values) plus
    the colour's distance from it, scaled."""
    bw = nt.nodes.new("CompositorNodeRGBToBW")
    nt.links.new(_out(prev), bw.inputs[0])
    mix = _mix(nt, value)
    nt.links.new(bw.outputs[0], mix.inputs["A"])
    nt.links.new(_out(prev), mix.inputs["B"])
    return mix


def _look(nt, prev, strength):
    """The look table (sRGB in, sRGB out), mixed by `strength`."""
    to = _conv(nt, SRGB, "MubinLook")
    back = _conv(nt, "MubinLook", SRGB)
    nt.links.new(_out(prev), to.inputs[0])
    link(nt, to, back)
    mix = _mix(nt, strength)
    nt.links.new(_out(prev), mix.inputs["A"])
    nt.links.new(back.outputs[0], mix.inputs["B"])
    return mix


def grade_group(name, g, look=None):
    """A node group for grade `g` ({slope, offset, power, saturation,
    contrast}) and `look` ({strength}); either may be None."""
    nt, gin, gout = new_group(name)
    prev = _conv(nt, LIN, SRGB)
    link(nt, gin, prev)
    if g:
        c = g["contrast"]
        for n in (_cdl(nt, g["slope"], g["offset"], g["power"]),
                  _cdl(nt, (c,) * 3, (0.5 * (1 - c),) * 3, (1, 1, 1))):
            nt.links.new(_out(prev), n.inputs[0])
            prev = n
        if g["saturation"] != 1:
            prev = _saturation(nt, prev, g["saturation"])
    if look:
        prev = _look(nt, prev, look["strength"])
    end = _conv(nt, SRGB, LIN)
    nt.links.new(_out(prev), end.inputs[0])
    link(nt, end, gout)
    return nt


def attach(strip, group):
    m = strip.modifiers.new("grade", "COMPOSITOR")
    m.node_group = group
    return m
