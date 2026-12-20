import { describe, expect, it } from "vitest";
import { Group, Mesh, MeshBasicMaterial, BoxGeometry, Vector3,
  type Object3D } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import {
  applyExplode, createExplode, findParts, humanise, layoutLabels,
  labelText, partPoint, partProgress, planExplode, restParts, snapAxis,
} from "../src/web-b/explode";
import { makeExplodeGlb } from "../scripts/make-explode-glb";
import type { Env } from "../src/capabilities";

const DESK: Env = { reducedMotion: false, coarsePointer: false,
  saveData: false, webgl: true, lowMemory: false, width: 1440, dpr: 2 };

async function load(o: Parameters<typeof makeExplodeGlb>[0] = {}):
  Promise<Object3D> {
  const b = makeExplodeGlb(o);
  const ab = b.buffer.slice(b.byteOffset, b.byteOffset + b.length);
  return (await new GLTFLoader().parseAsync(ab as ArrayBuffer, "")).scene;
}
const part = (n: string) => `part_${n}`;
const near = (a: number, b: number) => expect(a).toBeCloseTo(b, 5);

describe("parts are found by node name prefix", () => {
  it("takes the four part_ nodes and not the frame", async () => {
    const f = findParts(await load());
    expect(f.ok).toBe(true);
    if (!f.ok) return;
    expect(f.parts.map((p) => p.name).sort()).toEqual(
      ["part_base", "part_bowl", "part_grate", "part_lid"]);
  });

  it("honours a prefix of its own, any case, and never an empty one",
    async () => {
      const m = await load();
      const a = findParts(m, { prefix: "PART_" });
      expect(a.ok && a.parts.length).toBe(4);
      const b = findParts(await load({ withParts: false }),
        { prefix: "body_" });
      expect(b.ok && b.parts.length).toBe(4);
      expect(findParts(m, { prefix: "" }).ok).toBe(false);
    });

  it("treats a part inside a part as one part", () => {
    const root = new Group(), outer = new Group(), inner = new Group();
    outer.name = "part_outer"; inner.name = "part_inner";
    outer.add(inner); root.add(outer);
    const f = findParts(root);
    expect(f.ok && f.parts.map((p) => p.name)).toEqual(["part_outer"]);
  });

  it("reads the label from the extras, else from the name", async () => {
    const f = findParts(await load());
    if (!f.ok) throw new Error("no parts");
    const lid = f.parts.find((p) => p.name === part("lid"))!;
    expect([lid.label, lid.labelAr]).toEqual(["Lid", "الغطاء"]);
    expect(humanise("part_front_ring")).toBe("Front ring");
    expect(humanise("part_")).toBe("part_");
  });
});

describe("each part moves along its own axis, scaled by scroll", () => {
  it("picks the straight axis from the centre to the part", () => {
    expect(snapAxis(new Vector3(0.2, -3, 1)).toArray()).toEqual([0, -1, 0]);
    expect(snapAxis(new Vector3(-4, 1, 1)).toArray()).toEqual([-1, 0, 0]);
    expect(snapAxis(new Vector3(0, 0, 0)).toArray()).toEqual([0, 1, 0]);
  });

  it("rests at zero, travels the full reach at one, only on its axis",
    async () => {
      const root = await load();
      const f = findParts(root);
      if (!f.ok) throw new Error("no parts");
      const base = f.parts.find((p) => p.name === part("base"))!;
      const lid = f.parts.find((p) => p.name === part("lid"))!;
      expect(base.axis.toArray()).toEqual([0, -1, 0]);
      expect(lid.axis.toArray()).toEqual([0, 1, 0]);
      applyExplode(root, f.parts, f.radius, 0);
      near(lid.node.position.y, lid.rest.y);
      const half: number[] = [];
      for (const p of [0.25, 0.5, 0.75, 1]) {
        applyExplode(root, f.parts, f.radius, p);
        half.push(lid.node.position.y - lid.rest.y);
        near(lid.node.position.x, lid.rest.x);     // nothing off-axis
        near(lid.node.position.z, lid.rest.z);
      }
      expect(half[3]).toBeCloseTo(f.radius, 5);   // spread 1 = one radius
      expect(half.every((v, i) => i === 0 || v > half[i - 1]!)).toBe(true);
      expect(base.node.position.y).toBeLessThan(base.rest.y - f.radius * 0.99);
    });

  it("an axis in the extras wins, and spread scales the distance",
    async () => {
      const root = await load();
      const f = findParts(root);
      if (!f.ok) throw new Error("no parts");
      const lid = f.parts.find((p) => p.name === part("lid"))!;
      lid.axis.set(1, 0, 0);
      applyExplode(root, f.parts, f.radius, 1, { spread: 2 });
      near(lid.node.position.x - lid.rest.x, f.radius * 2);
      near(lid.node.position.y, lid.rest.y);
    });

  it("opens in order and every part arrives together", () => {
    const at = (p: number) => [0, 1, 2, 3].map((i) => partProgress(p, i, 4));
    expect(at(0)).toEqual([0, 0, 0, 0]);
    expect(at(1)).toEqual([1, 1, 1, 1]);
    const mid = at(0.4);
    for (let i = 1; i < 4; i++) expect(mid[i]!).toBeLessThan(mid[i - 1]!);
    expect(partProgress(NaN, 0, 4)).toBe(0);
    expect(partProgress(7, 3, 4)).toBe(1);
    expect(partProgress(0.5, 0, 1)).toBeCloseTo(0.5, 1);
  });

  it("works on a turned, scaled model and a scaled parent", () => {
    const root = new Group(), mid = new Group();
    root.scale.setScalar(2); root.rotation.z = Math.PI / 2;
    mid.scale.setScalar(3);
    const mk = (n: string, y: number) => {
      const m = new Mesh(new BoxGeometry(), new MeshBasicMaterial());
      m.name = n; m.position.set(0, y, 0); return m;
    };
    const a = mk("part_a", -1), b = mk("part_b", 1);
    mid.add(a, b); root.add(mid);
    const f = findParts(root);
    if (!f.ok) throw new Error("no parts");
    const before = b.getWorldPosition(new Vector3());
    applyExplode(root, f.parts, f.radius, 1);
    const after = b.getWorldPosition(new Vector3());
    // the model frame axis is +Y; the root turns it to -X and doubles it
    const moved = after.sub(before);
    near(moved.length(), f.radius * 2);
    near(moved.x, -f.radius * 2);
    // the local move is the world move through the parent's scale (3)
    // and the root's (2): one radius in the model frame is 1/3 local
    near(b.position.y - 1, f.radius / 3);
  });

  it("puts every part back where it was", async () => {
    const root = await load();
    const f = findParts(root);
    if (!f.ok) throw new Error("no parts");
    const was = f.parts.map((p) => p.node.position.toArray());
    applyExplode(root, f.parts, f.radius, 1);
    restParts(f.parts);
    expect(f.parts.map((p) => p.node.position.toArray())).toEqual(was);
    const p0 = partPoint(f.parts[0]!, 0, 0, 4, f.radius);
    expect(p0.toArray()).toEqual(f.parts[0]!.home.toArray());
  });
});

describe("the outline layer toggles", () => {
  it("is off, then on, then off, one hull per mesh", async () => {
    const root = await load();
    const c = createExplode(root, DESK);
    if (!("plan" in c)) throw new Error(c.reason);
    expect(c.outline.hulls.length).toBe(4);
    expect(c.outline.visible()).toBe(false);
    expect(c.outline.hulls.every((h) => !h.visible)).toBe(true);
    expect(c.outline.toggle()).toBe(true);
    expect(c.outline.hulls.every((h) => h.visible)).toBe(true);
    c.outline.set(false);
    expect(c.outline.hulls.some((h) => h.visible)).toBe(false);
    c.dispose();
    expect(c.outline.hulls.every((h) => h.parent === null)).toBe(true);
  });

  it("starts on when asked, and the hull follows its part", async () => {
    const root = await load();
    const c = createExplode(root, DESK, { outline: true });
    if (!("plan" in c)) throw new Error(c.reason);
    expect(c.outline.visible()).toBe(true);
    const lid = c.plan.parts.find((p) => p.name === part("lid"))!;
    const hull = c.outline.hulls.find((h) => h.parent?.parent === lid.node ||
      h.parent === lid.node)!;
    expect(hull).toBeDefined();
    const y0 = hull.getWorldPosition(new Vector3()).y;
    c.seek(1);
    expect(hull.getWorldPosition(new Vector3()).y).toBeGreaterThan(y0);
  });
});

describe("a model that cannot open is refused with a reason", () => {
  it("has no named parts", async () => {
    const root = await load({ withParts: false });
    const p = planExplode(DESK, root);
    expect(p.ok).toBe(false);
    if (!p.ok) expect(p.reason).toMatch(/no parts named part_\*/);
    const c = createExplode(root, DESK);
    expect("reason" in c && c.reason).toMatch(/name each part/);
  });

  it("keeps the poster with no WebGL, data saver or low memory",
    async () => {
      const root = await load();
      for (const bad of [{ webgl: false }, { saveData: true },
        { lowMemory: true }]) {
        const p = planExplode({ ...DESK, ...bad }, root);
        expect(p.ok).toBe(false);
        if (!p.ok) expect(p.reason).toMatch(/poster stays/);
      }
    });

  it("under reduced motion rests closed whatever the scroll", async () => {
    const root = await load();
    const c = createExplode(root, { ...DESK, reducedMotion: true });
    if (!("plan" in c)) throw new Error(c.reason);
    expect(c.plan.form).toBe("still");
    const was = c.plan.parts.map((p) => p.node.position.toArray());
    c.seek(1);
    expect(c.progress()).toBe(0);
    expect(c.plan.parts.map((p) => p.node.position.toArray())).toEqual(was);
  });
});

describe("labels mirror in right-to-left", () => {
  const pts = [{ name: "a", text: "A", x: 300, y: 100 },
    { name: "b", text: "B", x: 420, y: 110 },
    { name: "c", text: "C", x: 380, y: 590 }];

  it("stands on the right in English and on the left in Arabic", () => {
    const en = layoutLabels(pts, 800, 600, false);
    const ar = layoutLabels(pts, 800, 600, true);
    expect(en.every((p) => p.to.x === 800 - 16 && p.align === "right"))
      .toBe(true);
    expect(ar.every((p) => p.to.x === 16 && p.align === "left")).toBe(true);
    en.forEach((p, i) => {
      expect(ar[i]!.to.x).toBe(800 - p.to.x);       // an exact mirror
      expect(ar[i]!.to.y).toBe(p.to.y);
      expect(ar[i]!.from).toEqual(p.from);          // the part stays put
    });
  });

  it("pushes close labels apart and keeps them in the view", () => {
    const out = layoutLabels(pts, 800, 600, false);
    const ys = out.map((p) => p.to.y);
    expect(ys[1]! - ys[0]!).toBeGreaterThanOrEqual(24);
    const low = layoutLabels([...pts, { name: "d", text: "D", x: 1, y: 640 },
      { name: "e", text: "E", x: 1, y: 650 }], 800, 600, false);
    const ly = low.map((p) => p.to.y);
    expect(Math.max(...ly)).toBeLessThanOrEqual(584);
    expect(Math.min(...ly)).toBeGreaterThanOrEqual(16);
    for (let i = 1; i < ly.length; i++) {
      expect(ly[i]! - ly[i - 1]!).toBeGreaterThanOrEqual(23.99);
    }
  });

  it("uses the Arabic text when it has one", () => {
    const l = { label: "Lid", labelAr: "الغطاء" };
    expect(labelText(l, false)).toBe("Lid");
    expect(labelText(l, true)).toBe("الغطاء");
    expect(labelText({ label: "Lid", labelAr: null }, true)).toBe("Lid");
  });
});
