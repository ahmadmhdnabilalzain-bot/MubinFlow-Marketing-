"""Small helpers shared by the finishing modules (Blender 5.x, bpy)."""
import bpy


def key(struct, prop, frame, value, interp=None):
    """Sets `prop` and keys it at `frame`; `interp` is the curve."""
    prefs = bpy.context.preferences.edit
    old = prefs.keyframe_new_interpolation_type
    if interp:
        prefs.keyframe_new_interpolation_type = interp
    setattr(struct, prop, value)
    struct.keyframe_insert(prop, frame=frame)
    prefs.keyframe_new_interpolation_type = old


def sock(node, name, kind=None):
    """The first input socket called `name` (of socket type `kind`)."""
    for s in node.inputs:
        if s.name == name and (kind is None or s.type == kind):
            return s
    raise KeyError(name)


def key_input(socket, frame, value, interp="LINEAR"):
    """Keys a node input socket's default value."""
    prefs = bpy.context.preferences.edit
    old = prefs.keyframe_new_interpolation_type
    prefs.keyframe_new_interpolation_type = interp
    socket.default_value = value
    socket.keyframe_insert("default_value", frame=frame)
    prefs.keyframe_new_interpolation_type = old


def new_group(name):
    """An empty compositor group with one image in and one out."""
    nt = bpy.data.node_groups.new(name, "CompositorNodeTree")
    nt.interface.new_socket("Image", in_out="INPUT",
                            socket_type="NodeSocketColor")
    nt.interface.new_socket("Image", in_out="OUTPUT",
                            socket_type="NodeSocketColor")
    gin = nt.nodes.new("NodeGroupInput")
    gout = nt.nodes.new("NodeGroupOutput")
    return nt, gin, gout


def link(nt, a, b, ia=0, ib=0):
    nt.links.new(a.outputs[ia], b.inputs[ib])
