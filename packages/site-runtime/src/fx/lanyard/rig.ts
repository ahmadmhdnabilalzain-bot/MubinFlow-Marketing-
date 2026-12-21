// The lanyard rig: a pinned anchor, a chain of light links joined by
// Rapier rope joints, and a badge at the end. Motion stays in the
// plane of the page (no sideways drift in depth); the badge may turn
// freely, so a throw makes it twist. World units are metres, y is up,
// the anchor sits at the origin and the rope hangs towards -y.
import RAPIER from "@dimforge/rapier3d-compat";

export const STEP = 1 / 120;       // one solver step, seconds
export const GRAVITY = -9.81;
export const MAX_THROW = 9;        // fastest a released badge may go, m/s
export const MAX_SPIN = 6;         // fastest it may turn, rad/s

export interface RigOptions {
  length: number;                  // rope length, anchor to badge top
  links: number;                   // rope joints in the chain
  badgeHalf: { w: number; h: number };
  bounds?: number;                 // half width of the box, metres
}
export const DEFAULT_RIG: RigOptions = { length: 1.2, links: 6,
  badgeHalf: { w: 0.3, h: 0.42 } };

let ready: Promise<void> | undefined;
export const engineReady = (): Promise<void> => (ready ??= RAPIER.init());

export interface Pose { x: number; y: number; roll: number; yaw: number }
export interface Rig {
  readonly opts: RigOptions;
  readonly dragging: boolean;
  step: () => void;
  stepFor: (seconds: number) => void;
  grab: (x: number, y: number) => void;
  drag: (x: number, y: number) => void;
  release: () => void;
  throwAt: (vx: number, vy: number) => void;
  nudge: (dx: number) => void;
  pose: () => Pose;
  /** Points from the anchor down to the badge's attach point. */
  ropePoints: () => { x: number; y: number }[];
  /** Sum of the link distances: what the rope really measures. */
  ropeLength: () => number;
  speed: () => number;      // how fast the badge moves, m/s
  settled: () => boolean;
  dispose: () => void;
}

const yawOf = (q: RAPIER.Rotation) =>
  Math.atan2(2 * (q.w * q.y + q.x * q.z), 1 - 2 * (q.y * q.y + q.x * q.x));
const rollOf = (q: RAPIER.Rotation) =>
  Math.atan2(2 * (q.w * q.z + q.x * q.y), 1 - 2 * (q.z * q.z + q.x * q.x));

function plane(d: RAPIER.RigidBodyDesc) {   // no drift in depth
  return d.enabledTranslations(true, true, false);
}

export function createRig(opts: RigOptions = DEFAULT_RIG): Rig {
  const world = new RAPIER.World({ x: 0, y: GRAVITY, z: 0 });
  world.timestep = STEP;
  world.integrationParameters.numSolverIterations = 24;
  world.integrationParameters.numInternalPgsIterations = 12;
  const none = 0;   // no collision groups: parts never collide
  const anchor = world.createRigidBody(RAPIER.RigidBodyDesc.fixed());
  const seg = opts.length / opts.links;
  const links: RAPIER.RigidBody[] = [];
  for (let i = 1; i < opts.links; i++) {
    const b = world.createRigidBody(plane(RAPIER.RigidBodyDesc.dynamic()
      .setTranslation(0, -seg * i, 0).setLinearDamping(2)
      .lockRotations()));
    world.createCollider(RAPIER.ColliderDesc.ball(0.01).setDensity(30000)
      .setCollisionGroups(none), b);
    links.push(b);
  }
  const { w, h } = opts.badgeHalf;
  const MEMBER = 0x00020001, WALLS = 0x00010002;  // badge meets walls only
  for (const side of opts.bounds ? [-1, 1] : []) {
    const wall = world.createRigidBody(RAPIER.RigidBodyDesc.fixed()
      .setTranslation(side * (opts.bounds! + 0.5), -1, 0));
    world.createCollider(RAPIER.ColliderDesc.cuboid(0.5, 4, 1)
      .setRestitution(0.35).setCollisionGroups(WALLS), wall);
  }
  const badge = world.createRigidBody(plane(RAPIER.RigidBodyDesc.dynamic()
    .setTranslation(0, -opts.length - h, 0).setLinearDamping(2.2)
    .setAngularDamping(3).setCcdEnabled(true)));
  world.createCollider(RAPIER.ColliderDesc.cuboid(w, h, 0.02)
    .setDensity(40).setRestitution(0.35)
    .setCollisionGroups(opts.bounds ? MEMBER : none), badge);
  const chain = [anchor, ...links, badge];
  const z = { x: 0, y: 0, z: 0 }, top = { x: 0, y: h, z: 0 };
  chain.slice(1).forEach((b, i) => {
    const last = i === chain.length - 2;
    world.createImpulseJoint(RAPIER.JointData.rope(seg, z,
      last ? top : z), chain[i]!, b, true);
  });
  let target: { x: number; y: number } | null = null;
  const reach = (opts.length + h) * 0.96;   // the pointer cannot pull further
  const within = (x: number, y: number) => {
    const d = Math.hypot(x, y), k = d > reach ? reach / d : 1;
    return { x: x * k, y: y * k };
  };
  const lin = () => badge.linvel();
  const attach = () => {
    const t = badge.translation(), a = rollOf(badge.rotation());
    return { x: t.x - Math.sin(a) * h, y: t.y + Math.cos(a) * h };
  };
  const pull = () => {
    if (!target) return;
    const t = badge.translation(), v = lin(), m = badge.mass() * STEP;
    badge.applyImpulse({ x: (60 * (target.x - t.x) - 11 * v.x) * m,
      y: (60 * (target.y - t.y) - 11 * v.y) * m, z: 0 }, true);
  };
  const face = () => {   // a gentle twist spring: the badge faces front
    const a = badge.angvel(), yaw = yawOf(badge.rotation());
    badge.setAngvel({ x: a.x, z: a.z, y: a.y + (-9 * yaw - 2 * a.y) * STEP },
      true);
  };
  const clamp = () => {
    const v = lin(), s = Math.hypot(v.x, v.y);
    if (s > MAX_THROW) badge.setLinvel({ x: v.x * MAX_THROW / s,
      y: v.y * MAX_THROW / s, z: 0 }, true);
  };
  const spin = (yaw: number, roll: number) => {
    const c = (n: number) => Math.max(-MAX_SPIN, Math.min(MAX_SPIN, n));
    badge.setAngvel({ x: 0, y: c(yaw), z: c(roll) }, true);
  };
  const rig: Rig = {
    opts,
    get dragging() { return target !== null; },
    step() { pull(); face(); world.step(); clamp(); },
    stepFor(sec) {
      for (let n = Math.round(sec / STEP); n > 0; n--) rig.step();
    },
    grab(x, y) { target = within(x, y); badge.wakeUp(); },
    drag(x, y) { if (target) target = within(x, y); },
    release() {
      target = null;
      const v = lin();
      spin(v.x * 0.9, badge.angvel().z);
    },
    throwAt(vx, vy) {
      target = null;
      badge.setLinvel({ x: vx, y: vy, z: 0 }, true);
      spin(vx * 0.9, 0);
      clamp();
    },
    nudge(dx) {
      badge.applyImpulse({ x: dx * badge.mass(), y: 0, z: 0 }, true);
    },
    pose() {
      const t = badge.translation(), q = badge.rotation();
      return { x: t.x, y: t.y, roll: rollOf(q), yaw: yawOf(q) };
    },
    ropePoints() {
      const pts = chain.slice(0, -1).map((b) => b.translation());
      return [...pts.map((p) => ({ x: p.x, y: p.y })), attach()];
    },
    ropeLength() {
      const p = rig.ropePoints();
      let s = 0;
      for (let i = 1; i < p.length; i++)
        s += Math.hypot(p[i]!.x - p[i - 1]!.x, p[i]!.y - p[i - 1]!.y);
      return s;
    },
    speed() {
      const v = lin();
      return Math.hypot(v.x, v.y);
    },
    settled() {
      const a = badge.angvel();
      return !target && rig.speed() < 0.03 && Math.hypot(a.y, a.z) < 0.1;
    },
    dispose() { world.free(); },
  };
  return rig;
}
