"""Rigid-body simulation in Blender (Bullet), baked to linear keys."""
import json

import bpy

from scene_build import make_linear, yup


def volume(o):
    m = o["model"]
    if m["kind"] == "bean":
        a = m["length"] / 2
        return 4 / 3 * 3.1416 * a * a * 0.68 * a * 0.46 * 0.85
    return 1.0


def add_body(ob, o, active):
    bpy.context.view_layer.objects.active = ob
    bpy.ops.rigidbody.object_add(type="ACTIVE" if active else "PASSIVE")
    rb = ob.rigid_body
    p = o["physics"]
    rb.collision_shape = "CONVEX_HULL" if active else "BOX"
    rb.friction, rb.restitution = p["friction"], p["restitution"]
    if active:
        rb.mass = p["density"] * volume(o) * ob.scale[0] ** 3
        rb.use_margin = True
        rb.collision_margin = 0.01
        rb.linear_damping, rb.angular_damping = 0.1, 0.8
        rb.use_deactivation = True
        rb.deactivate_linear_velocity = 3.0
        rb.deactivate_angular_velocity = 3.0


def simulate(job, bodies, surface, objs, walls=()):
    sc = bpy.context.scene
    sim = job["shot"]["simulation"]
    sc.gravity = (0, 0, sim["gravity"])
    bpy.ops.rigidbody.world_add()
    rw = sc.rigidbody_world
    rw.substeps_per_frame = sim["substeps"]
    rw.solver_iterations = 40
    rw.point_cache.frame_start, rw.point_cache.frame_end = 1, job["frames"] + 2
    dyn = []
    for oid, obs in bodies.items():
        o = objs[oid][1]
        if o["physics"]["mode"] == "dynamic":
            for ob in obs:
                add_body(ob, o, True)
                dyn.append(ob)
    if surface is not None:
        s = job["shot"]["surface"]
        add_body(surface, {"physics": {"friction": s["friction"],
                                       "restitution": s["restitution"]}},
                 False)
    for w in walls:
        add_body(w, {"physics": {"friction": 0.1, "restitution": 0.2}},
                 False)
    track = {ob.name: [] for ob in dyn}
    for f in range(1, job["frames"] + 3):
        sc.frame_set(f)
        for ob in dyn:
            mw = ob.matrix_world
            track[ob.name].append((mw.translation.copy(),
                                   mw.to_quaternion()))
    return dyn, track


def bake_keys(dyn, track):
    bpy.ops.rigidbody.world_remove()
    for ob in dyn:
        ob.rotation_mode = "QUATERNION"
        for k, (loc, q) in enumerate(track[ob.name]):
            ob.location, ob.rotation_quaternion = loc, q
            ob.keyframe_insert("location", frame=k + 1)
            ob.keyframe_insert("rotation_quaternion", frame=k + 1)
        make_linear(ob)


def export_track(dyn, track, path):
    """Y-up positions and quaternions (x, y, z, w), per frame."""
    out = {}
    for ob in dyn:
        rows = []
        for loc, q in track[ob.name]:
            p = (loc.x, loc.z, -loc.y)
            rows.append([round(v, 5) for v in p] +
                        [round(v, 5) for v in (q.x, q.z, -q.y, q.w)])
        out[ob.name] = rows
    with open(path, "w") as fh:
        json.dump(out, fh)
