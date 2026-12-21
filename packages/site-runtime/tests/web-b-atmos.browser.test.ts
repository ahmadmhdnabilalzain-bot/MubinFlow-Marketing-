import { createServer, type Server } from "node:http";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { build } from "esbuild";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser, Page } from "playwright-core";
import { launch } from "./serve";

// Set PROOF_DIR to also file the numbers and the pictures.
const PROOF = process.env["PROOF_DIR"];
const proof: Record<string, unknown> = {};

let server: Server, url = "", browser: Browser, page: Page;
beforeAll(async () => {
  const out = await build({
    entryPoints: [new URL("./web-b-atmos-entry.ts",
      import.meta.url).pathname],
    bundle: true, format: "esm", write: false, target: "es2022",
    platform: "browser", logLevel: "error",
  });
  const js = out.outputFiles[0]!.text;
  server = createServer((req, res) => {
    const path = (req.url ?? "/").split("?")[0];
    if (path === "/main.js") {
      res.writeHead(200, { "content-type": "text/javascript" }).end(js);
    } else {
      res.writeHead(200, { "content-type": "text/html" }).end(
        '<!doctype html><meta charset="utf-8"><body style="margin:0">' +
        '<script type="module" src="/main.js"></script>');
    }
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  url = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
  browser = await launch();
  page = await browser.newPage();
  page.on("pageerror", (e) => { throw e; });
  await page.goto(url);
  await page.waitForFunction(() => "__wa" in window);
});
afterAll(async () => {
  if (PROOF) {
    mkdirSync(PROOF, { recursive: true });
    writeFileSync(join(PROOF, "numbers.json"),
      JSON.stringify(proof, null, 2) + "\n");
  }
  await browser.close(); server.close();
});

type Wa = { __wa: Record<string, (...a: never[]) => Promise<unknown>> };
const call = <T>(name: string, ...args: unknown[]) =>
  page.evaluate(([n, a]) => (window as never as Wa).__wa[n as string]!(
    ...(a as never[])), [name, args] as const) as Promise<T>;

describe("height fog on a real GPU, held to the CPU maths", () => {
  type F = { out: number[]; cpu: number[]; f: number };
  it("off: the wall is untouched; on: it matches the CPU fog", async () => {
    const off = await call<F>("fogFlat", false);
    const on = await call<F>("fogFlat", true);
    for (const v of off.out) expect(Math.abs(v - 128)).toBeLessThanOrEqual(2);
    on.out.forEach((v, i) => expect(Math.abs(v - on.cpu[i]!))
      .toBeLessThanOrEqual(3));
    expect(on.f).toBeGreaterThan(0.3);
    expect(on.out[0]).toBeGreaterThan(off.out[0]! + 20);   // hazier
    proof["fog"] = { off: off.out, on: on.out, cpuReference: on.cpu,
      amount: on.f };
  });
});

describe("the light-shaft pass on a real GPU", () => {
  type S = { plan: { rays: boolean; dropped: string[] }; all: number;
    nearSun: number; corner: number };
  it("adds light from the sky near the sun, more than in a corner",
    async () => {
      const off = await call<S>("shafts", "desk", false, false);
      const on = await call<S>("shafts", "desk", true, false);
      expect(on.plan.rays).toBe(true);
      expect(off.plan.rays).toBe(false);
      expect(on.all).toBeGreaterThan(off.all + 2);
      const near = on.nearSun - off.nearSun, far = on.corner - off.corner;
      expect(near).toBeGreaterThan(far);
      proof["shafts"] = { off, on, addedNearSun: near, addedCorner: far };
    });
  it("adds nothing when a wall hides the sky", async () => {
    const off = await call<S>("shafts", "desk", false, true);
    const on = await call<S>("shafts", "desk", true, true);
    expect(Math.abs(on.all - off.all)).toBeLessThan(0.5);
    proof["shaftsWall"] = { off, on };
  });
  it("a phone drops the pass and draws what the off frame draws",
    async () => {
      const off = await call<S>("shafts", "phone", false, false);
      const on = await call<S>("shafts", "phone", true, false);
      expect(on.plan.rays).toBe(false);
      expect(on.plan.dropped).toEqual(["rays"]);
      expect(on.all).toBeCloseTo(off.all, 6);
      proof["shaftsPhone"] = { off, on };
    });
});

describe("smoke ribbons on a real GPU", () => {
  type R = { coverageA: number; coverageB: number; hashA: number;
    hashB: number; t0: number; t1: number; count: number };
  it("draw, and move as the clock runs", async () => {
    const r = await call<R>("ribbons", false, "desk");
    expect(r.coverageA).toBeGreaterThan(1500);
    expect(r.t1).toBeCloseTo(3, 6);
    expect(r.hashA).not.toBe(r.hashB);
    proof["ribbons"] = r;
  });
  it("reduced motion freezes the clock and the picture", async () => {
    const r = await call<R>("ribbons", true, "desk");
    expect(r.t0).toBe(0);
    expect(r.t1).toBe(0);
    expect(r.hashA).toBe(r.hashB);
    expect(r.coverageA).toBeGreaterThan(1500);
    proof["ribbonsStill"] = r;
  });
  it("a phone draws fewer ribbons, and still draws them", async () => {
    const d = await call<R>("ribbons", false, "desk");
    const p = await call<R>("ribbons", false, "phone");
    expect(p.count).toBeLessThan(d.count + 1);
    expect(p.coverageA).toBeGreaterThan(500);
    proof["ribbonsPhone"] = p;
  });
});

describe("one render of the scene, whatever is switched on", () => {
  it("fog, shafts and ribbons add no second scene render", async () => {
    const fog = await call<number>("renders", { fog: true });
    const rays = await call<number>("renders", { fog: true, rays: true });
    const all = await call<number>("renders", { fog: true, rays: true,
      ribbons: true });
    expect([fog, rays, all]).toEqual([2, 2, 2]);   // two frames, one each
    proof["renders"] = { fogOnly: fog / 2, withRays: rays / 2,
      all: all / 2, frames: 2 };
  });
});

describe("frame time, recorded per tier", () => {
  type T = { report: { tier: string; frames: number; meanMs: number;
    medianMs: number; p95Ms: number; maxMs: number };
  plan: { tier: string; rays: number | null; ribbons: number;
    segments: number; dropped: string[] }; png: string };
  it("records both tiers and files the numbers and pictures", async () => {
    const full = await call<T>("tier", "desk", 40);
    const phone = await call<T>("tier", "phone", 40);
    expect(full.report.tier).toBe("full");
    expect(phone.report.tier).toBe("phone");
    for (const t of [full, phone]) {
      expect(t.report.frames).toBe(40);
      expect(t.report.medianMs).toBeGreaterThan(0);
      expect(t.report.p95Ms).toBeGreaterThanOrEqual(t.report.medianMs);
    }
    expect(full.plan.rays).not.toBeNull();
    expect(phone.plan.rays).toBeNull();
    expect(phone.plan.ribbons).toBeLessThan(full.plan.ribbons);
    expect(phone.report.medianMs).toBeLessThan(full.report.medianMs);
    proof["tiers"] = { full: { plan: full.plan, report: full.report },
      phone: { plan: phone.plan, report: phone.report },
      note: "software GL (SwiftShader), 480x300, GPU waited each frame" };
    if (PROOF) {
      mkdirSync(PROOF, { recursive: true });
      for (const [n, t] of [["full", full], ["phone", phone]] as const)
        writeFileSync(join(PROOF, `scene-${n}.png`),
          Buffer.from(t.png.split(",")[1]!, "base64"));
    }
  });
});

describe("pictures for the record", () => {
  it("draws each part on and off and files a picture of each", async () => {
    const shots: Record<string, object> = {
      "bare": { fog: { density: 0 } },
      "fog-only": { fog: true },
      "rays-only": { fog: { density: 0 }, rays: true },
      "ribbons-only": { fog: { density: 0 }, ribbons: true },
      "all-on": { fog: true, rays: true, ribbons: true },
    };
    for (const [name, want] of Object.entries(shots)) {
      const png = await call<string>("png", want, "desk");
      expect(png.length).toBeGreaterThan(5000);
      if (PROOF) {
        mkdirSync(PROOF, { recursive: true });
        writeFileSync(join(PROOF, `${name}.png`),
          Buffer.from(png.split(",")[1]!, "base64"));
      }
    }
  });
});
