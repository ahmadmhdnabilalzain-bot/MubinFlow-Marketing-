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
    entryPoints: [new URL("./web-b-strands-entry.ts", import.meta.url)
      .pathname],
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
  page = await browser.newPage({ viewport: { width: 700, height: 440 } });
  page.on("pageerror", (e) => { throw e; });
  await page.goto(url);
  await page.waitForFunction(() => "__st" in window);
});
afterAll(async () => {
  if (PROOF) {
    mkdirSync(PROOF, { recursive: true });
    writeFileSync(join(PROOF, "numbers.json"),
      JSON.stringify(proof, null, 2) + "\n");
  }
  await browser.close(); server.close();
});

type St = { __st: Record<string, (...a: never[]) => unknown> };
const call = <T>(name: string, ...args: unknown[]) =>
  page.evaluate(([n, a]) => (window as never as St).__st[n as string]!(
    ...(a as never[])), [name, args] as const) as Promise<T>;
const shot = async (name: string) => {
  const buf = await page.locator("#stage").screenshot();
  if (PROOF) {
    mkdirSync(PROOF, { recursive: true });
    writeFileSync(join(PROOF, name), buf);
  }
  return buf;
};
const frames = () => call<number>("frames");

describe("a strand field on a surface", () => {
  it("draws strands: the stage is not blank and links stay exact", async () => {
    const m = await call<{ form: string; count: number }>("mount");
    expect(m.form).toBe("full");
    await page.waitForFunction(() =>
      (window as never as { __st: { frames: () => number } }).__st.frames()
        > 8);
    const a = await shot("field-0-rest.png");
    proof["full"] = { ...m, bytes: a.length,
      lengthError: await call<number>("lengthError") };
    expect(a.length).toBeGreaterThan(8000);
    expect(await call<number>("lengthError")).toBeLessThan(0.01);
  });

  it("pointer motion moves the strands and two frames differ", async () => {
    // no wind, and settled: only the pointer can move them now
    await call("mount", {}, { wind: { strength: 0 } });
    await page.waitForFunction(() => {
      const w = window as never as { __st: { frames: () => number;
        tipSum: () => number }; __still?: [number, number] };
      const [f, sum] = [w.__st.frames(), w.__st.tipSum()];
      const had = w.__still;
      if (had && f < had[0] + 10) return false;
      w.__still = [f, sum];
      return had !== undefined && Math.abs(sum - had[1]) < 0.0001;
    }, undefined, { polling: "raf" });
    const before = await call<number>("tipSum");
    // the strands swing and come back to rest: the largest move counts,
    // for a slow machine has them at rest again before it is asked
    await page.evaluate((rest) => {
      const w = window as never as { __st: { tipSum: () => number };
        __moved: number };
      w.__moved = 0;
      const look = () => {
        if (!Number.isFinite(w.__moved)) return;
        w.__moved = Math.max(w.__moved, Math.abs(w.__st.tipSum() - rest));
        requestAnimationFrame(look);
      };
      look();
    }, before);
    const b0 = (await page.locator("#stage").boundingBox())!;
    await page.mouse.move(b0.x + 140, b0.y + 230);
    await page.mouse.move(b0.x + 330, b0.y + 190, { steps: 16 });
    const a = await shot("field-1-pointer-mid.png");
    await page.mouse.move(b0.x + 520, b0.y + 240, { steps: 16 });
    const b = await shot("field-2-pointer-after.png");
    // the strands answer over frames: a slow machine has drawn few so far
    const drawn = await frames();
    await page.waitForFunction((n) =>
      (window as never as { __st: { frames: () => number } }).__st.frames()
        > n, drawn + 20);
    const moved = await page.evaluate(() => {
      const w = window as never as { __moved: number };
      const most = w.__moved;
      w.__moved = NaN;
      return most;
    });
    proof["pointer"] = { before, moved, aBytes: a.length, bBytes: b.length,
      differ: !a.equals(b), frames: await frames() };
    expect(moved).toBeGreaterThan(0.001);
    expect(a.equals(b)).toBe(false);
  });

  it("a plane of strands is a second surface, drawn the same way", async () => {
    const m = await call<{ form: string }>("mount", {}, { surface:
      { kind: "plane", width: 3.2, depth: 2.4 }, root: "#1f3a24",
      tip: "#9ccf6a" });
    expect(m.form).toBe("full");
    await page.waitForFunction(() =>
      (window as never as { __st: { frames: () => number } }).__st.frames()
        > 8);
    const a = await shot("plane.png");
    proof["plane"] = { bytes: a.length };
    expect(a.length).toBeGreaterThan(8000);
  });
});

describe("tiers and floors", () => {
  it("phone form draws fewer and shorter strands", async () => {
    const full = await call<{ count: number; points: number }>("mount");
    const m = await call<{ form: string; count: number; points: number }>(
      "mount", { coarsePointer: true, width: 390, dpr: 3 });
    await page.waitForFunction(() =>
      (window as never as { __st: { frames: () => number } }).__st.frames()
        > 4);
    const a = await shot("phone.png");
    proof["phone"] = { full, phone: m, bytes: a.length };
    expect(m.form).toBe("phone");
    expect(m.count).toBeLessThan(full.count);
    expect(m.points).toBeLessThan(full.points);
  });

  it("reduced motion: one settled frame, no loop", async () => {
    const m = await call<{ form: string }>("mount",
      { reducedMotion: true });
    expect(m.form).toBe("still");
    await page.waitForTimeout(300);
    const f1 = await frames();
    await page.waitForTimeout(300);
    const f2 = await frames();
    const a = await shot("still.png");
    proof["still"] = { frames: [f1, f2], bytes: a.length };
    expect(f1).toBe(1);
    expect(f2).toBe(1);
    expect(a.length).toBeGreaterThan(8000);
  });

  it("no WebGL or a data saver: no mount, poster stays", async () => {
    const a = await call<{ handle: boolean; canvases: number }>("mountNone",
      { webgl: false });
    const b = await call<{ handle: boolean; canvases: number }>("mountNone",
      { saveData: true });
    proof["floor"] = { noGl: a, saver: b };
    expect(a).toMatchObject({ handle: true, canvases: 0 });
    expect(b).toMatchObject({ handle: true, canvases: 0 });
  });

  it("dispose removes the canvas and stops the loop", async () => {
    await call("mount");
    await page.waitForTimeout(200);
    expect(await call<number>("dispose")).toBe(0);
  });
});
