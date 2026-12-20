// A made object that bursts into its pre-cut shards as the page
// scrolls. The shards come from asset-pipe's fracture (one glb, a node
// `shard_<i>` each); this block only plays them. Scroll sets the burst
// and nothing else moves it. Reduced motion shows the whole object,
// no WebGL, data saver and low memory keep the poster. A phone gets
// fewer pieces: the extra shards ride with their nearest kept one.
import type { BufferGeometry, Mesh, Object3D } from "three";
import type { Env } from "../../capabilities";
import { chooseForm, type Form } from "../../scenes/form";
import { mountBlock, type Block, type Builder } from "../../scenes/mount";
import { disposeTree, sizeOf, BUDGET } from "../../scenes/turntable";
import { fitDistance, withinBudget } from "../../scenes/math";
import { scrollProgress } from "../clip/scrub";
import {
  FRAGMENT, VERTEX, motionFor, type Motion, type V3,
} from "./shader";

export * from "./shader";

// The most pieces that move at once, by tier. A phone is not offered
// a full cut: it moves 16 groups, however many shards the file holds.
export const TIER_CAP: Record<"full" | "phone", number> =
  { full: 48, phone: 16 };

export interface ShatterWant { shards?: number }
export type ShatterPlan =
  | { ok: true; form: Form; groups: number; cap: number; whole: boolean }
  | { ok: false; reason: string };

export function planShatter(env: Env, shards: number,
  want: ShatterWant = {}): ShatterPlan {
  if (shards < 2) return { ok: false, reason: "needs two or more shards" };
  const { form, reason } = chooseForm(env);
  if (form === "static") {
    return { ok: false, reason: `${reason}: poster stays` };
  }
  const cap = TIER_CAP[form === "phone" ? "phone" : "full"];
  const asked = Math.max(2, Math.floor(want.shards ?? shards));
  return { ok: true, form, cap, groups: Math.min(asked, shards, cap),
    whole: form === "still" };
}

// The burst this visitor sees for a scroll position: still means the
// whole object whatever the page does.
export const burstProgress = (plan: Extract<ShatterPlan, { ok: true }>,
  scroll: number): number =>
  plan.whole ? 0 : Math.min(1, Math.max(0, scroll || 0));

const d2 = (a: V3, b: V3): number =>
  (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
const mean = (ps: V3[]): V3 => [0, 1, 2].map((k) =>
  ps.reduce((s, p) => s + p[k]!, 0) / (ps.length || 1)) as V3;

// Pick `cap` spread-out shards (farthest first) and give every shard
// the index of the nearest one. Every shard keeps a group, so no piece
// is ever left behind.
export function groupShards(centres: V3[], cap: number): number[] {
  const n = centres.length, k = Math.min(cap, n), c = mean(centres);
  const reps = [centres.reduce((b, p, i) =>
    (d2(p, c) < d2(centres[b]!, c) ? i : b), 0)];
  while (reps.length < k) {
    const far = centres.reduce((b, p, i) => {
      const near = (j: number) => Math.min(...reps.map((r) =>
        d2(centres[j]!, centres[r]!)));
      return near(i) > near(b) ? i : b;
    }, 0);
    reps.push(far);
  }
  return centres.map((p) => reps.reduce((b, r, gi) =>
    (d2(p, centres[r]!) < d2(p, centres[reps[b]!]!) ? gi : b), 0));
}

export interface Packed {
  position: Float32Array; normal: Float32Array; centre: Float32Array;
  dir: Float32Array; spin: Float32Array; stag: Float32Array;
  inner: Float32Array; motions: Motion[];
}
export interface Piece { shard: number; pos: Float32Array;
  nor: Float32Array; inner: boolean }

// Lay all pieces in one vertex buffer; each vertex carries its group's
// motion, so one draw call plays the whole burst.
export function packShards(pieces: Piece[], centres: V3[],
  group: number[]): Packed {
  const k = Math.max(...group) + 1;
  const whole = mean(centres);
  const motions = Array.from({ length: k }, (_, g) => motionFor(
    mean(centres.filter((_, i) => group[i] === g)), whole));
  const n = pieces.reduce((s, p) => s + p.pos.length / 3, 0);
  const out: Packed = { position: new Float32Array(n * 3),
    normal: new Float32Array(n * 3), centre: new Float32Array(n * 3),
    dir: new Float32Array(n * 4), spin: new Float32Array(n * 4),
    stag: new Float32Array(n), inner: new Float32Array(n), motions };
  let v = 0;
  for (const p of pieces) {
    const m = motions[group[p.shard]!]!;
    out.position.set(p.pos, v * 3);
    out.normal.set(p.nor, v * 3);
    for (let i = 0; i < p.pos.length / 3; i++, v++) {
      out.centre.set(m.centre, v * 3);
      out.dir.set([...m.dir, m.reach], v * 4);
      out.spin.set([...m.axis, m.turn], v * 4);
      out.stag[v] = m.stag;
      out.inner[v] = p.inner ? 1 : 0;
    }
  }
  return out;
}

export interface ShatterOptions extends ShatterWant {
  glbUrl: string; maxBytes?: number;
  mode?: "pin" | "pass"; section?: HTMLElement;
}

const SHARD = /^shard_(\d+)$/;

// Shards and their pieces, read from the loaded glb.
function readShards(root: Object3D): { pieces: Piece[]; centres: V3[] } {
  const pieces: Piece[] = [], centres: V3[] = [];
  const nodes = root.children.filter((c) => SHARD.test(c.name));
  nodes.sort((a, b) => Number(SHARD.exec(a.name)![1]) -
    Number(SHARD.exec(b.name)![1]));
  nodes.forEach((node, shard) => {
    centres.push(node.userData["centre"] as V3);
    node.traverse((o) => {
      const m = o as Mesh;
      if (!m.isMesh) return;
      const g: BufferGeometry = m.geometry;
      pieces.push({ shard, pos: g.getAttribute("position").array as
        Float32Array, nor: g.getAttribute("normal").array as Float32Array,
      inner: (m.material as { name: string }).name === "inner" });
    });
  });
  return { pieces, centres };
}

export const build: Builder<ShatterOptions> = async (ctx, o) => {
  const { THREE, renderer } = ctx;
  const max = o.maxBytes ?? (ctx.form === "phone" ? BUDGET.phone :
    BUDGET.full);
  if (!withinBudget(await sizeOf(o.glbUrl), max)) {
    throw new Error(`model over ${max} bytes`);
  }
  const { GLTFLoader } = await import(
    "three/examples/jsm/loaders/GLTFLoader.js");
  const gltf = await new GLTFLoader().loadAsync(o.glbUrl);
  const { pieces, centres } = readShards(gltf.scene);
  const plan = planShatter(ctx.env, centres.length, o);
  if (!plan.ok) throw new Error(plan.reason);
  const group = groupShards(centres, plan.groups);
  const pk = packShards(pieces, centres, group);
  const geo = new THREE.BufferGeometry();
  const attr = (a: Float32Array, n: number) =>
    new THREE.BufferAttribute(a, n);
  geo.setAttribute("position", attr(pk.position, 3));
  geo.setAttribute("normal", attr(pk.normal, 3));
  geo.setAttribute("aCentre", attr(pk.centre, 3));
  geo.setAttribute("aDir", attr(pk.dir, 4));
  geo.setAttribute("aSpin", attr(pk.spin, 4));
  geo.setAttribute("aStag", attr(pk.stag, 1));
  geo.setAttribute("aInner", attr(pk.inner, 1));
  geo.computeBoundingSphere();
  const radius = geo.boundingSphere!.radius;
  const uniforms = { uProgress: { value: 0 }, uRadius: { value: radius },
    uOuter: { value: new THREE.Color(0.86, 0.66, 0.24) },
    uInner: { value: new THREE.Color(0.96, 0.92, 0.84) } };
  const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms }));
  mesh.frustumCulled = false;
  const scene = new THREE.Scene();
  scene.add(mesh);
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 400);
  const fit = (w: number, h: number) => {
    camera.aspect = w / h;
    camera.position.set(0, radius * 0.4,
      fitDistance(radius * 3.2, 35, camera.aspect));
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  };
  ctx.el.dataset["shatterGroups"] = String(pk.motions.length);
  return {
    draw: () => {
      const p = burstProgress(plan, read(ctx.el, o));
      uniforms.uProgress.value = p;
      ctx.el.dataset["shatterProgress"] = p.toFixed(3);
      renderer.render(scene, camera);
    },
    resize: fit,
    dispose: () => disposeTree(scene),
  };
};

const read = (el: HTMLElement, o: ShatterOptions): number => {
  const r = (o.section ?? el).getBoundingClientRect();
  return scrollProgress({ top: r.top, height: r.height },
    el.ownerDocument.defaultView?.innerHeight ?? 1, o.mode ?? "pin");
};

export const mountShatter = (el: HTMLElement, env: Env,
  o: ShatterOptions): Block => mountBlock(el, env, o, build, "shatter");
