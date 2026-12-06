// Rapier (convex hulls) against cannon-es (three spheres per bean) on
// the coffee shot: time, determinism, settling, overlap.
import { createHash } from "node:crypto";
import * as CANNON from "cannon-es";
import { coffeeShot, compileShot, validateShot } from "../src";
import { simulateRapier } from "../src/sim-rapier";

const c = compileShot(validateShot(coffeeShot(
  { width: 1080, height: 1920, seconds: 4 }, 150)));

function cannon(): number[][][] {
  const w = new CANNON.World({ gravity: new CANNON.Vec3(0, -250, 0) });
  w.solver.iterations = 20;
  const bm = new CANNON.Material("b"), fm = new CANNON.Material("f");
  w.addContactMaterial(new CANNON.ContactMaterial(bm, fm,
    { friction: 0.72, restitution: 0.125 }));
  w.addContactMaterial(new CANNON.ContactMaterial(bm, bm,
    { friction: 0.81, restitution: 0.25 }));
  const floor = new CANNON.Body({ mass: 0, material: fm });
  floor.addShape(new CANNON.Plane());
  floor.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
  w.addBody(floor);
  const wall = (x: number, z: number, ry: number) => {
    const b = new CANNON.Body({ mass: 0, material: fm });
    b.addShape(new CANNON.Plane());
    b.position.set(x, 0, z);
    b.quaternion.setFromEuler(0, ry, 0);
    w.addBody(b);
  };
  wall(-7, 0, Math.PI / 2); wall(7, 0, -Math.PI / 2);
  wall(0, -11, 0); wall(0, 7, Math.PI);
  const bodies = c.instances.map((i) => {
    const b = new CANNON.Body({ mass: 0.2, material: bm,
      linearDamping: 0.1, angularDamping: 0.8, allowSleep: true,
      sleepSpeedLimit: 1, sleepTimeLimit: 0.2 });
    const a = 0.6 * i.scale;
    b.addShape(new CANNON.Sphere(0.28 * i.scale));
    b.addShape(new CANNON.Sphere(0.26 * i.scale), new CANNON.Vec3(a * 0.45,
      0, 0));
    b.addShape(new CANNON.Sphere(0.26 * i.scale), new CANNON.Vec3(-a * 0.45,
      0, 0));
    b.position.set(...i.position);
    b.quaternion.set(...i.quaternion);
    w.addBody(b);
    return b;
  });
  w.allowSleep = true;
  const out = bodies.map(() => [] as number[][]);
  const rec = () => bodies.forEach((b, k) => out[k]!.push([b.position.x,
    b.position.y, b.position.z]));
  rec();
  for (let f = 0; f < c.frames + 1; f++) {
    for (let s = 0; s < 16; s++) w.step(1 / 480);
    rec();
  }
  return out;
}

const hash = (o: unknown) => createHash("sha256").update(JSON.stringify(o))
  .digest("hex").slice(0, 12);
function stats(rows: number[][][], label: string, ms: number) {
  const last = rows.map((r) => r.at(-1)!), prev = rows.map((r) => r.at(-2)!);
  const speed = Math.max(...last.map((p, k) => Math.hypot(p[0]! - prev[k]![0]!,
    p[1]! - prev[k]![1]!, p[2]! - prev[k]![2]!) * 30));
  let near = 9;
  for (let a = 0; a < last.length; a++) for (let b = a + 1; b < last.length;
    b++) {
    near = Math.min(near, Math.hypot(last[a]![0]! - last[b]![0]!,
      last[a]![1]! - last[b]![1]!, last[a]![2]! - last[b]![2]!));
  }
  const ymin = Math.min(...rows.flatMap((r) => r.map((p) => p[1]!)));
  console.log(label, { ms, hash: hash(rows), maxSpeedAtEnd: speed.toFixed(2),
    nearestCentres: near.toFixed(2), lowestY: ymin.toFixed(2) });
}
for (let k = 0; k < 2; k++) {
  let t = Date.now();
  stats(cannon(), "cannon-es", Date.now() - t);
  t = Date.now();
  const r = await simulateRapier(c);
  stats(Object.values(r).map((rows) => rows.map((p) => p.slice(0, 3))),
    "rapier   ", Date.now() - t);
}
