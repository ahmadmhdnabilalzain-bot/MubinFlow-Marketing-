// Rendered-frame tests. They run when the engine is found and are
// skipped, with the reason printed, when it is not.
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { blenderRenderer, brightBox, coffeeShot, edgeSoftness, hashPixels,
  luma, meanAbsDiff, packShot, percentile, readFrame, threeRenderer,
  type RenderOptions, type ShotInput, type ShotRenderer } from "../src";

const tex = path.join(__dirname, "../assets");
const tmp = () => mkdtempSync(path.join(tmpdir(), "three-d-"));
const SMALL = { width: 270, height: 480, seconds: 2 };

/** A single bright bean on a black floor, falling from above. */
function dropShot(): ShotInput {
  const s = coffeeShot(SMALL, 1) as any;
  s.objects[0].scatter = { center: [0, 30, 0], size: [0.1, 0.1, 0.1],
    spin: 0 };
  s.objects[0].material = { baseColor: "#ffffff", roughness: 0.6 };
  s.surface.material = { baseColor: "#000000", roughness: 1 };
  s.environment = { kind: "color", color: "#000000", intensity: 0 };
  s.lights[0].intensity = 4;
  s.camera = { position: [0, 8, 34], lookAt: [0, 7, 0], fov: 30 };
  s.simulation.gravity = -981;
  s.render.samples = 16;
  s.render.denoise = false;
  return s;
}

function suite(r: ShotRenderer, samples: number) {
  const opt = (extra: Partial<RenderOptions> = {}): RenderOptions =>
    ({ outDir: tmp(), samples, textureDir: tex, ...extra });

  it("renders the same frame twice, pixel for pixel", async () => {
    const shot = coffeeShot(SMALL, 20);
    const a = await r.render(shot, opt({ from: 30, to: 30 }));
    const b = await r.render(shot, opt({ from: 30, to: 30 }));
    expect(hashPixels(a.files[0]!)).toBe(hashPixels(b.files[0]!));
  });

  it("keeps brightest and darkest regions in range, not clipped", async () => {
    const shot = coffeeShot(SMALL, 20);
    const res = await r.render(shot, opt({ from: 50, to: 50 }));
    const f = readFrame(res.files[0]!);
    expect(f.width).toBe(270);
    const l = luma(f);
    const p1 = percentile(l, 0.01), p99 = percentile(l, 0.99);
    expect(p1).toBeGreaterThan(0.02);
    expect(p99).toBeLessThan(0.97);
    expect(p99 - p1).toBeGreaterThan(0.25);
  });

  it("anti-aliases edges against a one-sample render", async () => {
    const shot = packShot({ width: 360, height: 640, seconds: 1 });
    const o = opt({ from: 8, to: 8 });
    const good = await r.render(shot, o);
    const rough = await r.render({ ...shot, render: { ...(shot as any).render,
      samples: 1, denoise: false } }, { ...o, outDir: tmp(), samples: 1 });
    const a = edgeSoftness(readFrame(good.files[0]!));
    const b = edgeSoftness(readFrame(rough.files[0]!));
    expect(a).toBeGreaterThan(b * 1.25);
  });

  it("blurs a falling bean along its path, not a resting one", async () => {
    const shot = dropShot();
    const res = await r.render(shot, opt({ from: 6, to: 60, step: 54 }));
    const fall = brightBox(readFrame(res.files[0]!), 0.25);
    const rest = brightBox(readFrame(res.files[1]!), 0.25);
    const first = res.tracks["bean.000"]!;
    expect(first[1]![1]!).toBeLessThan(first[0]![1]!);
    expect(rest.count).toBeGreaterThan(20);
    expect(fall.h).toBeGreaterThan(rest.h * 1.4);
  });

  it("makes a transparent render with empty corners and a solid object",
    async () => {
      const s = packShot({ width: 270, height: 480, seconds: 1 }) as any;
      s.render.transparent = true;
      const res = await r.render(s, opt({ from: 5, to: 5 }));
      const f = readFrame(res.files[0]!);
      const px = (x: number, y: number) => f.data[(y * f.width + x) * 4 + 3]!;
      expect(px(2, 2)).toBe(0);
      expect(px(f.width - 3, 5)).toBe(0);
      expect(px(135, 240)).toBe(255);
    });
}

async function gate(r: ShotRenderer, name: string, samples: number) {
  const av = await r.available();
  if (!av.ok) console.warn(`SKIP ${name} render tests: ${av.reason}`);
  describe.skipIf(!av.ok)(`${name} renders`, () => suite(r, samples));
}

await gate(blenderRenderer, "blender", 24);
await gate(threeRenderer, "three", 16);

describe("both engines, one description", () => {
  it("agree on overall brightness of the same shot", async () => {
    const [a, b] = [await blenderRenderer.available(),
      await threeRenderer.available()];
    if (!a.ok || !b.ok) { console.warn("SKIP engine comparison"); return; }
    const shot = packShot({ width: 270, height: 480, seconds: 1 });
    const A = await blenderRenderer.render(shot, { outDir: tmp(),
      samples: 24, from: 8, to: 8, textureDir: tex });
    const B = await threeRenderer.render(shot, { outDir: tmp(), samples: 16,
      from: 8, to: 8, textureDir: tex });
    const d = meanAbsDiff(readFrame(A.files[0]!), readFrame(B.files[0]!));
    expect(d).toBeLessThan(0.12);
  });
});
