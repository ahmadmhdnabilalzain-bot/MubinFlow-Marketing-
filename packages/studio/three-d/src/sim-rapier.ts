// Rigid-body simulation with Rapier (Apache-2.0, WebAssembly), run in
// Node. The same WASM runs in a browser page; the result is the same.
import RAPIER from "@dimforge/rapier3d-compat";
import type { Compiled, Instance, Tracks } from "./compile";

let ready: Promise<void> | undefined;
const init = () => (ready ??= RAPIER.init());

export async function simulateRapier(c: Compiled): Promise<Tracks> {
  await init();
  const { shot } = c;
  const sim = shot.simulation;
  const world = new RAPIER.World({ x: 0, y: sim.gravity, z: 0 });
  const fps = shot.canvas.fps;
  world.timestep = 1 / (fps * sim.substeps);
  world.integrationParameters.numSolverIterations = 12;
  const M = RAPIER.CoefficientCombineRule.Multiply;
  const surf = shot.surface;
  const fixed = (hx: number, hy: number, hz: number, x: number, y: number,
    z: number, fr: number, re: number) => {
    const b = world.createRigidBody(RAPIER.RigidBodyDesc.fixed()
      .setTranslation(x, y, z));
    world.createCollider(RAPIER.ColliderDesc.cuboid(hx, hy, hz)
      .setFriction(fr).setRestitution(re).setFrictionCombineRule(M)
      .setRestitutionCombineRule(M), b);
  };
  if (surf) {
    fixed(surf.size / 2, 10, surf.size / 2, 0, surf.y - 10,
      0, surf.friction, surf.restitution);
    const b = surf.bounds;
    if (b) {
      const h = b.height / 2, t = 5;
      fixed(t, h, b.halfZ + 2 * t, b.halfX + t, h, b.centerZ, 0.1, 0.2);
      fixed(t, h, b.halfZ + 2 * t, -b.halfX - t, h, b.centerZ, 0.1, 0.2);
      fixed(b.halfX + 2 * t, h, t, 0, h, b.centerZ + b.halfZ + t, 0.1, 0.2);
      fixed(b.halfX + 2 * t, h, t, 0, h, b.centerZ - b.halfZ - t, 0.1, 0.2);
    }
  }
  const byId = new Map(shot.objects.map((o) => [o.id, o]));
  const bodies: { name: string; body?: RAPIER.RigidBody; ins: Instance }[] =
    [];
  const add = (ins: Instance) => {
    const o = byId.get(ins.object)!;
    const [qx, qy, qz, qw] = ins.quaternion;
    const body = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic()
      .setTranslation(...ins.position).setRotation({ x: qx, y: qy, z: qz,
        w: qw }).setLinearDamping(o.physics.linearDamping)
      .setAngularDamping(o.physics.angularDamping)
      .setCcdEnabled(true).setLinvel(...ins.velocity)
      .setAngvel({ x: ins.angular[0], y: ins.angular[1], z: ins.angular[2] }));
    const pts = Float32Array.from(c.meshes[ins.object]!.hull
      .map((v) => v * ins.scale));
    const desc = RAPIER.ColliderDesc.convexHull(pts);
    if (!desc) throw new Error(`no convex hull for ${ins.object}`);
    world.createCollider(desc.setDensity(o.physics.density)
      .setFriction(o.physics.friction).setRestitution(o.physics.restitution)
      .setFrictionCombineRule(M).setRestitutionCombineRule(M), body);
    return body;
  };
  for (const ins of c.instances) {
    if (byId.get(ins.object)!.physics.mode !== "dynamic") continue;
    bodies.push({ name: ins.name, ins,
      ...(ins.spawn === undefined ? { body: add(ins) } : {}) });
  }
  const out: Tracks = Object.fromEntries(bodies.map((b) => [b.name, []]));
  // Before it leaves its source a poured bean waits high above it, out
  // of the frame, so it never streaks across a frame at its spawn.
  const waiting = (ins: Instance, t: number): number[] => {
    const d = Math.max(0, ins.spawn! - t);
    const [x, y, z] = ins.position, q = ins.quaternion;
    return [x, y + Math.min(400, 0.5 * Math.abs(sim.gravity) * d * d
      + Math.abs(ins.velocity[1]) * d), z, q[0], q[1], q[2], q[3]];
  };
  const record = (t: number) => {
    for (const b of bodies) {
      if (!b.body) { out[b.name]!.push(waiting(b.ins, t)); continue; }
      const p = b.body.translation(), q = b.body.rotation();
      out[b.name]!.push([p.x, p.y, p.z, q.x, q.y, q.z, q.w]);
    }
  };
  record(0);
  for (let f = 0; f < c.frames + 1; f++) {
    for (let s = 0; s < sim.substeps; s++) {
      const t = (f + s / sim.substeps) / fps;
      for (const b of bodies) {
        if (!b.body && t >= b.ins.spawn!) b.body = add(b.ins);
      }
      world.step();
    }
    record((f + 1) / fps);
  }
  world.free();
  return out;
}
