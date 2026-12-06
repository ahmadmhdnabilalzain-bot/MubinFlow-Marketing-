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


def rows_yup(dyn, track):
    """Y-up rows [x, y, z, qx, qy, qz, qw] per frame, per body."""
    out = {}
    for ob in dyn:
        out[ob.name] = [[loc.x, loc.z, -loc.y, q.x, q.z, -q.y, q.w]
                        for loc, q in track[ob.name]]
    return out


def key_tracks(rows, by_name):
    """Linear keys from Y-up rows; row k is frame k + 1."""
    for name, rs in rows.items():
        ob = by_name[name]
        ob.rotation_mode = "QUATERNION"
        for k, r in enumerate(rs):
            ob.location = (r[0], -r[2], r[1])
            ob.rotation_quaternion = (r[6], r[3], -r[5], r[4])
            ob.keyframe_insert("location", frame=k + 1)
            ob.keyframe_insert("rotation_quaternion", frame=k + 1)
        make_linear(ob)
