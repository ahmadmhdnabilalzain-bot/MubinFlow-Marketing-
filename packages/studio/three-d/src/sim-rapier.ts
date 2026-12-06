// Rigid-body simulation with Rapier (Apache-2.0, WebAssembly), run in
// Node. The same WASM runs in a browser page; the result is the same.
import RAPIER from "@dimforge/rapier3d-compat";
import type { Compiled } from "./compile";

/** name -> rows of [x, y, z, qx, qy, qz, qw] for frames 0 .. frames + 1. */
export type Tracks = Record<string, number[][]>;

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
  const bodies: { name: string; body: RAPIER.RigidBody }[] = [];
  const counts: Record<string, number> = {};
  for (const ins of c.instances) {
    const o = byId.get(ins.object)!;
    if (o.physics.mode !== "dynamic") continue;
    const n = (counts[ins.object] = (counts[ins.object] ?? -1) + 1);
    const [qx, qy, qz, qw] = ins.quaternion;
    const body = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic()
      .setTranslation(...ins.position).setRotation({ x: qx, y: qy, z: qz,
        w: qw }).setLinearDamping(0.1).setAngularDamping(0.8)
      .setCcdEnabled(true).setLinvel(...ins.velocity)
      .setAngvel({ x: ins.angular[0], y: ins.angular[1], z: ins.angular[2] }));
    const pts = Float32Array.from(c.meshes[ins.object]!.hull
      .map((v) => v * ins.scale));
    const desc = RAPIER.ColliderDesc.convexHull(pts);
    if (!desc) throw new Error(`no convex hull for ${ins.object}`);
    world.createCollider(desc.setDensity(o.physics.density)
      .setFriction(o.physics.friction).setRestitution(o.physics.restitution)
      .setFrictionCombineRule(M).setRestitutionCombineRule(M), body);
    bodies.push({ name: `${ins.object}.${String(n).padStart(3, "0")}`, body });
  }
  const out: Tracks = Object.fromEntries(bodies.map((b) => [b.name, []]));
  const record = () => {
    for (const { name, body } of bodies) {
      const p = body.translation(), q = body.rotation();
      out[name]!.push([p.x, p.y, p.z, q.x, q.y, q.z, q.w]);
    }
  };
  record();
  for (let f = 0; f < c.frames + 1; f++) {
    for (let s = 0; s < sim.substeps; s++) world.step();
    record();
  }
  world.free();
  return out;
}
