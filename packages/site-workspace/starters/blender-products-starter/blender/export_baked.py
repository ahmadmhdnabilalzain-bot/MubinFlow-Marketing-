"""Export the baked .blend to GLB with AO as native glTF occlusion.

  python3 export_baked.py bottle|lantern|phone
The AO image is wired through a 'glTF Material Output' node group and the
'UVBake' map, so the exporter writes occlusionTexture on TEXCOORD_1. The
lightmap has no glTF slot: the viewer loads <name>.light.webp itself.
"""
import os
import sys

import bpy

import common as c
from build import export
from bake import targets


def occlusion_group():
    ng = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
    ng.interface.new_socket("Occlusion", in_out="INPUT",
                            socket_type="NodeSocketFloat")
    return ng


def wire_ao(mat, ao_path, group):
    nt = mat.node_tree
    uv = nt.nodes.new("ShaderNodeUVMap")
    uv.uv_map = "UVBake"
    img = nt.nodes.new("ShaderNodeTexImage")
    img.image = bpy.data.images.load(ao_path)
    img.image.colorspace_settings.name = "Non-Color"
    sep = nt.nodes.new("ShaderNodeSeparateColor")
    out = nt.nodes.new("ShaderNodeGroup")
    out.node_tree = group
    nt.links.new(uv.outputs[0], img.inputs["Vector"])
    nt.links.new(img.outputs["Color"], sep.inputs["Color"])
    nt.links.new(sep.outputs["Red"], out.inputs["Occlusion"])


def main(name):
    bpy.ops.wm.open_mainfile(filepath=os.path.join(
        c.HERE, "sources", f"{name}.baked.blend"))
    group = occlusion_group()
    baked = targets()
    ao = os.path.join(c.OUT, f"{name}.ao.png")
    for o in baked:
        for slot in o.material_slots:
            wire_ao(slot.material, ao, group)
    objs = [o for o in bpy.data.objects if o.type == "MESH"
            and o.name not in ("Plane", "Floor")]
    out = os.path.join(c.OUT, f"{name}.baked.glb")
    export(out, objs)
    print(f"[export] {name}: {os.path.getsize(out)} bytes -> {out}")


if __name__ == "__main__":
    main(sys.argv[1])
