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
    n = nt.nodes.new("CompositorNodeColorBalance")
    n.inputs["Type"].default_value = CDL
    for name, v in (("Slope", slope), ("Offset", offset),
                    ("Power", power)):
        s = [i for i in n.inputs if i.name == name and i.type == "RGBA"]
        s[0].default_value = (v[0], v[1], v[2], 1.0)
    return n


def _saturation(nt, value):
    n = nt.nodes.new("CompositorNodeColorCorrection")
    for name in ("Saturation",):
        for i in n.inputs:
            if i.name == name and i.type == "VALUE":
                i.default_value = value
    return n


def _look(nt, strength):
    """sRGB in, look applied and mixed by `strength`, sRGB out."""
    to = _conv(nt, SRGB, "MubinLook")
    back = _conv(nt, "MubinLook", SRGB)
    link(nt, to, back)
    mix = nt.nodes.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    mix.inputs["Factor"].default_value = strength
    return to, back, mix


def grade_group(name, g, look=None):
    """A node group for grade `g` ({slope, offset, power, saturation,
    contrast}) and `look` ({strength}); either may be None."""
    nt, gin, gout = new_group(name)
    nodes = [_conv(nt, LIN, SRGB)]
    if g:
        c = g["contrast"]
        nodes += [_cdl(nt, g["slope"], g["offset"], g["power"]),
                  _cdl(nt, (c,) * 3, (0.5 * (1 - c),) * 3, (1, 1, 1)),
                  _saturation(nt, g["saturation"])]
    prev = gin
    for n in nodes:
        link(nt, prev, n)
        prev = n
    if look:
        to, back, mix = _look(nt, look["strength"])
        link(nt, prev, to)
        nt.links.new(prev.outputs[0], mix.inputs["A"])
        nt.links.new(back.outputs[0], mix.inputs["B"])
        prev = mix
    end = _conv(nt, SRGB, LIN)
    nt.links.new(prev.outputs[2 if look else 0], end.inputs[0])
    link(nt, end, gout)
    return nt


def attach(strip, group):
    m = strip.modifiers.new("grade", "COMPOSITOR")
    m.node_group = group
    return m
