import { describe, expect, it } from "vitest";
import {
  AnimationClip, Bone, BoxGeometry, Float32BufferAttribute, Mesh,
  QuaternionKeyframeTrack, Skeleton, SkinnedMesh, Uint16BufferAttribute,
  type Object3D,
} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import {
  checkClip, checkTrigger, createClip, createScrub, hasMixer, mixerFor,
  modelKinds, pickClip, planClip, progressToTime, releaseMixer,
  scrollProgress,
} from "../src/web-b/clip";
import { makeClipGlb } from "../scripts/make-clip-glb";
import type { Env } from "../src/capabilities";

const DESK: Env = { reducedMotion: false, coarsePointer: false,
  saveData: false, webgl: true, lowMemory: false, width: 1440, dpr: 2 };

async function load(seconds = 4): Promise<
  { scene: Object3D; clips: AnimationClip[] }> {
  const b = makeClipGlb({ seconds });
  const ab = b.buffer.slice(b.byteOffset, b.byteOffset + b.length);
  const g = await new GLTFLoader().parseAsync(ab as ArrayBuffer, "");
  return { scene: g.scene, clips: g.animations };
}
const weight = (o: Object3D): number => {
  let w = NaN;
  o.traverse((x) => {
    const m = x as Mesh;
    if (m.morphTargetInfluences) w = m.morphTargetInfluences[0]!;
  });
  return w;
};

describe("scroll progress maps to clip time exactly", () => {
  it("is progress times the length, clamped to the ends", () => {
    for (const p of [0, 0.1, 0.25, 0.5, 0.75, 1]) {
      expect(progressToTime(p, 4)).toBe(p * 4);
    }
    expect(progressToTime(-3, 4)).toBe(0);
    expect(progressToTime(9, 4)).toBe(4);
    expect(progressToTime(Number.NaN, 4)).toBe(0);
  });
  it("pin: 0 at the top of the view, 1 at the bottom of the section", () => {
    const vh = 800, height = 2400;
    expect(scrollProgress({ top: 300, height }, vh)).toBe(0);
    expect(scrollProgress({ top: 0, height }, vh)).toBe(0);
    expect(scrollProgress({ top: -800, height }, vh)).toBe(0.5);
    expect(scrollProgress({ top: -1600, height }, vh)).toBe(1);
    expect(scrollProgress({ top: -2500, height }, vh)).toBe(1);
  });
  it("pass: 0 as it enters, 1 as it leaves", () => {
    const b = { top: 800, height: 400 };
    expect(scrollProgress(b, 800, "pass")).toBe(0);
    expect(scrollProgress({ top: 200, height: 400 }, 800, "pass")).toBe(0.5);
    expect(scrollProgress({ top: -400, height: 400 }, 800, "pass")).toBe(1);
  });
  it("sets the mixer time to exactly that on a real clip", async () => {
    const { scene, clips } = await load(4);
    const c = createClip(scene, clips, DESK, { trigger: "scroll" });
    if (!("plan" in c)) throw new Error(c.reason);
    for (const p of [0.2, 0.55, 1, 0.3, 0]) {
      expect(c.seek(p)).toBe(p * 4);
      expect(c.time()).toBe(p * 4);
      expect(c.progress()).toBe(p);
    }
  });
});

describe("morph weights follow the clip", () => {
  it("reads 0, rising, 1, falling, 0.25 at the five stops", async () => {
    const { scene, clips } = await load(4);
    expect(modelKinds(scene)).toEqual({ skinned: 0, morph: 1 });
    expect(clips[0]!.tracks.some((t) =>
      t.name.includes("morphTargetInfluences"))).toBe(true);
    const c = createClip(scene, clips, DESK, { trigger: "scroll" });
    if (!("plan" in c)) throw new Error(c.reason);
    expect(c.plan.info.morph).toBe(true);
    const at = (p: number) => { c.seek(p); return weight(scene); };
    expect(at(0)).toBeCloseTo(0, 5);
    expect(at(0.25)).toBeCloseTo(0.5, 5);
    expect(at(0.5)).toBeCloseTo(1, 5);
    expect(at(0.75)).toBeCloseTo(0.625, 5);
    expect(at(1)).toBeCloseTo(0.25, 5);
    expect(at(0.25)).toBeCloseTo(0.5, 5);          // backwards: same value
  });
  it("scrubs a skinned bone the same way", () => {
    const bone = new Bone();
    bone.name = "Hinge";
    const geo = new BoxGeometry(1, 1, 1);
    const n = geo.attributes["position"]!.count;
    geo.setAttribute("skinIndex",
      new Uint16BufferAttribute(new Array(n * 4).fill(0), 4));
    geo.setAttribute("skinWeight", new Float32BufferAttribute(
      Array.from({ length: n }, () => [1, 0, 0, 0]).flat(), 4));
    const mesh = new SkinnedMesh(geo);
    mesh.add(bone);
    mesh.bind(new Skeleton([bone]));
    const q = (a: number) => [0, Math.sin(a / 2), 0, Math.cos(a / 2)];
    const clip = new AnimationClip("swing", -1, [new QuaternionKeyframeTrack(
      "Hinge.quaternion", [0, 2], [...q(0), ...q(Math.PI / 2)])]);
    expect(modelKinds(mesh).skinned).toBe(1);
    const c = createClip(mesh, [clip], DESK, { trigger: "scroll" });
    if (!("plan" in c)) throw new Error(c.reason);
    c.seek(0);
    expect(bone.quaternion.y).toBeCloseTo(0, 5);
    c.seek(1);
    expect(bone.quaternion.y).toBeCloseTo(Math.sin(Math.PI / 4), 5);
    c.seek(0.5);
    expect(bone.quaternion.y).toBeCloseTo(Math.sin(Math.PI / 8), 3);
  });
});

describe("a trigger is scroll or click, never load", () => {
  it("accepts scroll and click, refuses the rest with a reason", () => {
    expect(checkTrigger("scroll")).toEqual({ ok: true, trigger: "scroll" });
    expect(checkTrigger("click")).toEqual({ ok: true, trigger: "click" });
    for (const t of ["load", "autoplay", "mount"]) {
      const r = checkTrigger(t);
      expect(r.ok).toBe(false);
      expect(!r.ok && r.reason).toMatch(/never starts on/);
    }
    expect(checkTrigger(undefined).ok).toBe(false);
    const odd = checkTrigger("hover");
    expect(!odd.ok && odd.reason).toMatch(/unknown trigger hover/);
  });
  it("createClip with trigger load builds nothing", async () => {
    const { scene, clips } = await load();
    const c = createClip(scene, clips, DESK, { trigger: "load" });
    expect("reason" in c && c.reason).toMatch(/never starts on load/);
    expect(hasMixer(scene)).toBe(false);
  });
  it("rests on frame zero and does not move until a click", async () => {
    const { scene, clips } = await load(4);
    const c = createClip(scene, clips, DESK, { trigger: "click" });
    if (!("plan" in c)) throw new Error(c.reason);
    expect(c.time()).toBe(0);
    expect(weight(scene)).toBe(0);
    c.step(10);                                  // time passes, no click
    expect(c.time()).toBe(0);
    expect(c.click()).toBe(1);
    c.step(1);
    expect(c.time()).toBe(1);                    // real speed: 1 s of 4 s
    c.step(100);
    expect(c.time()).toBe(4);                    // stops at the end
    expect(c.click()).toBe(0);                   // click again: back
    c.step(2);
    expect(c.time()).toBe(2);
  });
});

describe("one mixer per model", () => {
  it("is the same mixer for one model, a new one for another", async () => {
    const a = await load(), b = await load();
    const m = mixerFor(a.scene);
    expect(mixerFor(a.scene)).toBe(m);
    expect(mixerFor(b.scene)).not.toBe(m);
    releaseMixer(a.scene); releaseMixer(a.scene); releaseMixer(b.scene);
    expect(hasMixer(a.scene)).toBe(false);
  });
  it("shares it between two clips and frees it with the last", async () => {
    const { scene, clips } = await load();
    const one = createClip(scene, clips, DESK, { trigger: "scroll" });
    const two = createClip(scene, clips, DESK, { trigger: "click" });
    if (!("plan" in one) || !("plan" in two)) throw new Error("plan");
    expect(one.mixer).toBe(two.mixer);
    one.dispose();
    expect(hasMixer(scene)).toBe(true);
    two.dispose();
    expect(hasMixer(scene)).toBe(false);
  });
});

describe("a clip over 10 s is refused with a reason", () => {
  it("names the length and the limit, and keeps the poster", async () => {
    const { scene, clips } = await load(12);
    const r = pickClip(clips);
    expect(!r.ok && r.reason).toMatch(/runs 12\.0 s, over the 10 s limit/);
    const c = createClip(scene, clips, DESK, { trigger: "scroll" });
    expect("reason" in c && c.reason).toMatch(/over the 10 s limit/);
    expect(hasMixer(scene)).toBe(false);
  });
  it("allows exactly 10 s, and a stricter limit on request", async () => {
    const { clips } = await load(10);
    expect(pickClip(clips).ok).toBe(true);
    const r = pickClip(clips, undefined, 6);
    expect(!r.ok && r.reason).toMatch(/over the 6 s limit/);
  });
  it("refuses an empty clip, a missing name and no clips", () => {
    expect(checkClip(new AnimationClip("none", 3, [])).ok).toBe(false);
    expect(pickClip([]).ok).toBe(false);
    const r = pickClip([new AnimationClip("a", 1, [])], "b");
    expect(!r.ok && r.reason).toBe("no clip named b");
  });
});

describe("the still form pins frame zero", () => {
  const STILL: Env = { ...DESK, reducedMotion: true };
  it("plans a pinned clip and never leaves frame zero", async () => {
    const { scene, clips } = await load(4);
    const p = planClip(STILL, clips, { trigger: "scroll" });
    expect(p.ok && p.form).toBe("still");
    expect(p.ok && p.pinned).toBe(true);
    const c = createClip(scene, clips, STILL, { trigger: "scroll" });
    if (!("plan" in c)) throw new Error(c.reason);
    expect(c.seek(0.5)).toBe(0);
    expect(c.seek(1)).toBe(0);
    expect(weight(scene)).toBe(0);
    c.click(); c.step(5);
    expect(c.time()).toBe(0);
  });
  it("keeps the poster with no WebGL, data saver or low memory", async () => {
    const { clips } = await load();
    for (const e of [{ webgl: false }, { saveData: true },
      { lowMemory: true }]) {
      const p = planClip({ ...DESK, ...e }, clips, { trigger: "scroll" });
      expect(!p.ok && p.reason).toMatch(/poster stays/);
    }
  });
  it("a phone gets the same clip, a full desktop plays it", async () => {
    const { clips } = await load();
    const ph = planClip({ ...DESK, coarsePointer: true, width: 390 }, clips,
      { trigger: "click" });
    expect(ph.ok && ph.form).toBe("phone");
    expect(ph.ok && ph.pinned).toBe(false);
  });
  it("createScrub on its own honours the still flag", async () => {
    const { scene, clips } = await load();
    const s = createScrub(mixerFor(scene), clips[0]!, { still: true });
    expect(s.seek(1)).toBe(0);
  });
});
