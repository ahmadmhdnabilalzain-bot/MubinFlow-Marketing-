import { describe, expect, it } from "vitest";
import { MATRIX, parseIdentity } from "../src";
import { lockupNames } from "../src/lockups";
import { MOCKUP_CAP, MOCKUP_H, MOCKUP_W, SCENES, arabicRtl, logoInk,
  mockupFiles, mockupScenes, scenePng } from "../src/mockups";
import { fitLockup } from "../src/mockup-shapes";
import { decodePng } from "../src/raster";
import { plainKit } from "./once";
import { sidra } from "./brands";

const id = parseIdentity(sidra);

describe("mock-up scenes", () => {
  const scenes = mockupScenes(id);
  it("keeps the scene count within the image cap", () => {
    expect(scenes.length).toBe(4);
    expect(scenes.length).toBeLessThanOrEqual(MOCKUP_CAP);
    expect(SCENES.map((s) => s.name)).toEqual(["card", "bag", "shirt",
      "box"]);
  });
  it("shows the logo in every scene, at full size, checks passing", () => {
    const files = mockupFiles(id);
    expect(files.map((f) => f.path)).toEqual(["card", "bag", "shirt", "box"]
      .map((n) => `mockups/sidra-${n}.png`));
    for (const f of files) {
      const im = decodePng(f.bytes);
      expect([im.w, im.h]).toEqual([MOCKUP_W, MOCKUP_H]);
      for (const c of f.checks) expect(c.ok).toBe(true);
    }
    for (const s of scenes) {
      const im = scenePng(s);
      for (const p of s.logos) {
        expect(logoInk(im, p)).toBeGreaterThan(300);
      }
    }
  });
  it("fails the logo check when the logo is left out of a scene", () => {
    const s = scenes[1]!, im = scenePng({ ...s, layers: s.layers.filter(
      (l) => !s.logos[0]!.layers.includes(l)) });
    expect(logoInk(im, s.logos[0]!)).toBeLessThan(40);
  });
  it("sets Arabic right to left, the mark on the right, turn or not", () => {
    const arabic = scenes[0]!.logos.find((p) => p.name === "arabic")!;
    expect(arabic.deg).not.toBe(0);
    expect(arabicRtl(arabic)).toBe(true);
    const box = scenes[3]!.logos[0]!;
    expect(box.name).toBe("bilingual");
    expect(arabicRtl(fitLockup(id, "arabic", "colour",
      { x0: 0, y0: 0, x1: 800, y1: 400 }, 0.6, "#ffffff", 0))).toBe(true);
  });
  it("catches a mirrored Arabic lockup", () => {
    const p = fitLockup(id, "arabic", "colour", { x0: 0, y0: 0, x1: 800,
      y1: 400 }, 0.6, "#ffffff", 0);
    const flip = (ls: typeof p.layers) => ls.map((l) => ({ ...l,
      cmds: l.cmds.map((c) => c.t === "Z" ? c : { ...c, x: 800 - c.x }) }));
    const bad = { ...p, parts: { mark: flip(p.parts.mark!),
      arabic: flip(p.parts.arabic!) } };
    expect(arabicRtl(bad)).toBe(false);
  });
});

describe("mock-ups in the kit", () => {
  it("writes no drawn scene, and says why for each", async () => {
    const kit = await plainKit();
    expect(kit.files.filter((f) => f.path.startsWith("mockups/")))
      .toEqual([]);
    const row = MATRIX.find((r) => r.id === "mockups")!;
    expect(row.status).toBe("none");
    expect(row.paths("sidra", lockupNames(id))).toEqual([]);
    const owed = kit.pictureSeat;
    expect(owed).toHaveLength(4);
    expect(owed[0]!.reason).toContain("objects drawn in code");
    expect(owed[0]!.next).toContain("picture seat");
    // the team reads it in the kit itself, scene by scene
    const note = kit.files.find((f) => f.path === "notes/hand-over.md")!;
    const said = new TextDecoder().decode(note.bytes);
    expect(said).toContain("Left out: mock-ups");
    for (const o of owed) expect(said).toContain(o.path);
    expect(kit.checks.filter((c) => !c.ok)).toEqual([]);
  }, 120000);
});
