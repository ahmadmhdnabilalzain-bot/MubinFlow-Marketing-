"""Soft occlusion, baked once: how shut in each point of a leaf's face
is (the recess, the grooves, the hinge side, the floor)."""
import bpy

SIZE = 512


def face_uvs(mesh, slot):
    """A second layer: every leaf's front on its own third of the map;
    every other face on one plain corner texel."""
    uv = mesh.uv_layers.new(name="occlusion")
    for poly in mesh.polygons:
        front = poly.normal.y < -0.6
        for loop in poly.loop_indices:
            co = mesh.vertices[mesh.loops[loop].vertex_index].co
            uv.data[loop].uv = ((co.x + 1) / 2 * 0.99,
                                (slot + co.z / 1.94 * 0.97) / 3.05) \
                if front else (0.999, 0.999)


def bake_occlusion(bodies, mats):
    img = bpy.data.images.new("occlusion", SIZE, SIZE * 2, alpha=False)
    img.colorspace_settings.name = "Non-Color"
    img.generated_color = (1, 1, 1, 1)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 48
    scene.world = bpy.data.worlds.new("room")
    scene.world.light_settings.distance = 0.16
    for slot, part in enumerate(bodies):
        face_uvs(part.data, slot)
        part.data.uv_layers.active = part.data.uv_layers["occlusion"]
    for m in mats:
        node = m.node_tree.nodes.new("ShaderNodeTexImage")
        node.image = img
        m.node_tree.nodes.active = node
    bpy.ops.object.select_all(action="DESELECT")
    for part in bodies:
        part.select_set(True)
    bpy.context.view_layer.objects.active = bodies[0]
    bpy.ops.object.bake(type="AO", margin=2, use_clear=False)
    img.pack()
    wire(img, mats)


def wire(img, mats):
    """Hands the baked map to glTF as each material's occlusion."""
    group = bpy.data.node_groups.new("glTF Material Output",
                                     "ShaderNodeTree")
    group.interface.new_socket("Occlusion", in_out="INPUT",
                               socket_type="NodeSocketFloat")
    for m in mats:
        nodes, links = m.node_tree.nodes, m.node_tree.links
        tex = nodes.active
        where = nodes.new("ShaderNodeUVMap")
        where.uv_map = "occlusion"
        links.new(where.outputs["UV"], tex.inputs["Vector"])
        out = nodes.new("ShaderNodeGroup")
        out.node_tree = group
        links.new(tex.outputs["Color"], out.inputs["Occlusion"])
    for m in mats:
        for node in m.node_tree.nodes:
            if node.type == "TEX_IMAGE" and node.image is not img:
                uv = m.node_tree.nodes.new("ShaderNodeUVMap")
                uv.uv_map = "UVMap"
                m.node_tree.links.new(uv.outputs["UV"],
                                      node.inputs["Vector"])
