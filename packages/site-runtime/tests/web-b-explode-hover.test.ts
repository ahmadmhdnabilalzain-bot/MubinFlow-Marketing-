import { describe, expect, it } from "vitest";
import { PerspectiveCamera, type Mesh, type Object3D } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { createExplode, findParts } from "../src/web-b/explode";
import { createHover } from "../src/web-b/explode/hover";
import { makeExplodeGlb } from "../scripts/make-explode-glb";
import type { Env } from "../src/capabilities";

const ENV: Env = { reducedMotion: false, coarsePointer: false,
  saveData: false, webgl: true, lowMemory: false, width: 1440, dpr: 1 };

async function load(o: Parameters<typeof makeExplodeGlb>[0] = {}):
  Promise<Object3D> {
  const b = makeExplodeGlb(o);
  const ab = b.buffer.slice(b.byteOffset, b.byteOffset + b.length);
  return (await new GLTFLoader().parseAsync(ab as ArrayBuffer, "")).scene;
}
async function rig() {
  const root = await load();
  const f = findParts(root);
  if (!f.ok) throw new Error(f.reason);
  const cam = new PerspectiveCamera(35, 1, 0.1, 100);
  cam.position.set(0, 0, 9);
  cam.lookAt(0, 0, 0);
  cam.updateMatrixWorld(true);
  return { root, parts: f.parts, cam };
}
const opacityOf = (n: Object3D) => {
  let o = -1;
  n.traverse((x) => {
    const m = x as Mesh;
    if (m.isMesh) o = (m.material as { opacity: number }).opacity;
  });
  return o;
};

describe("a ray lights one named part and dims the rest", () => {
  it("picks the part under each of three points", async () => {
    const { parts, cam } = await rig();
    const h = createHover(parts);
    const seen = [[0, -0.32], [0, -0.14], [0, 0.21]]
      .map(([x, y]) => h.pick(x!, y!, cam));
    expect(seen.every((s) => s !== null)).toBe(true);
    expect(new Set(seen).size).toBe(3);
    expect(h.pick(0.97, 0.97, cam)).toBeNull();
  });

  it("lights one, dims three, and lets go", async () => {
    const { parts, cam } = await rig();
    const h = createHover(parts);
    const name = h.pick(0, -0.14, cam)!;
    h.set(name);
    const lv = h.levels();
    expect(lv[name]).toBe(1);
    expect(Object.values(lv).filter((v) => v < 1)).toHaveLength(3);
    const lit = parts.find((p) => p.name === name)!;
    const other = parts.find((p) => p.name !== name)!;
    expect(opacityOf(lit.node)).toBe(1);
    expect(opacityOf(other.node)).toBeLessThan(0.5);
    expect(h.cage.visible).toBe(true);
    h.set(null);
    expect(opacityOf(other.node)).toBe(1);
    expect(h.cage.visible).toBe(false);
  });

  it("puts the cage round the lit part", async () => {
    const { parts } = await rig();
    const h = createHover(parts);
    const p = parts[0]!;
    h.set(p.name);
    expect(h.cage.position.distanceTo(
      p.node.getWorldPosition(h.cage.position.clone()))).toBeLessThan(1.5);
    expect(h.cage.scale.x).toBeGreaterThan(0.5);
  });

  it("a tap lights a part and a second tap lets go", async () => {
    const { parts } = await rig();
    const h = createHover(parts);
    expect(h.tap(parts[1]!.name)).toBe(parts[1]!.name);
    expect(h.tap(parts[2]!.name)).toBe(parts[2]!.name);
    expect(h.tap(parts[2]!.name)).toBeNull();
  });

  it("pulses, and holds steady when motion is reduced", async () => {
    const { parts } = await rig();
    const a = createHover(parts), b = createHover(parts, { pulse: false });
    a.set(parts[0]!.name); b.set(parts[0]!.name);
    const ga = new Set<number>(), gb = new Set<number>();
    for (const t of [0, 0.2, 0.4, 0.6]) {
      a.tick(t); b.tick(t); ga.add(a.glow()); gb.add(b.glow());
    }
    expect(ga.size).toBeGreaterThan(1);
    expect(gb.size).toBe(1);
  });

  it("leaves a shared material alone and restores it", async () => {
    const { parts } = await rig();
    const materials = () => {
      const out: unknown[] = [];
      parts[0]!.node.traverse((n) => {
        if ((n as Mesh).isMesh) out.push((n as Mesh).material);
      });
      return out;
    };
    const before = materials();
    expect(before.length).toBeGreaterThan(0);
    const h = createHover(parts);
    h.set(parts[1]!.name);
    h.dispose();
    materials().forEach((m, i) => expect(m).toBe(before[i]));
    expect(opacityOf(parts[0]!.node)).toBe(1);
  });
});

describe("the explode controller", () => {
  it("has hover only when asked, and still refuses a model with no parts",
    async () => {
      const root = await load();
      const off = createExplode(root, ENV, {});
      expect("plan" in off && off.hover).toBeNull();
      const on = createExplode(root, ENV, { hover: true });
      expect("plan" in on && on.hover).not.toBeNull();
      const bare = createExplode(await load({ withParts: false }), ENV,
        { hover: true, prefix: "part_" });
      expect(bare).toHaveProperty("reason");
    });

  it("a reduced-motion visitor gets a steady glow", async () => {
    const c = createExplode(await load(), { ...ENV, reducedMotion: true },
      { hover: true });
    if (!("plan" in c) || !c.hover) throw new Error("no hover");
    c.hover.set(c.plan.parts[0]!.name);
    c.hover.tick(0.3); const a = c.hover.glow();
    c.hover.tick(0.9);
    expect(c.hover.glow()).toBe(a);
  });
});
