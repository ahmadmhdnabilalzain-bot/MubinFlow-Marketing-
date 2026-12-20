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
    entryPoints: [new URL("./web-b-fluid-entry.ts", import.meta.url)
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
  page = await browser.newPage({ viewport: { width: 700, height: 420 } });
  page.on("pageerror", (e) => { throw e; });
  await page.goto(url);
  await page.waitForFunction(() => "__fl" in window);
});
afterAll(async () => {
  if (PROOF) {
    mkdirSync(PROOF, { recursive: true });
    writeFileSync(join(PROOF, "numbers.json"),
      JSON.stringify(proof, null, 2) + "\n");
  }
  await browser.close(); server.close();
});

type Fl = { __fl: Record<string, (...a: never[]) => Promise<unknown>> };
const call = <T>(name: string, ...args: unknown[]) =>
  page.evaluate(([n, a]) => (window as never as Fl).__fl[n as string]!(
    ...(a as never[])), [name, args] as const) as Promise<T>;
const shot = async (name: string) => {
  const buf = await page.locator("#stage").screenshot();
  if (PROOF) {
    mkdirSync(PROOF, { recursive: true });
    writeFileSync(join(PROOF, name), buf);
  }
  return buf;
};

describe("stable-fluids steps on half-float targets", () => {
  it("projection takes the divergence out of a pushed flow", async () => {
    const r = await call<{ before: number; after: number; steps: string[] }>(
      "project");
    proof["project"] = r;
    expect(r.before).toBeGreaterThan(0.5);
    expect(r.after).toBeLessThan(r.before * 0.4);
    expect(r.steps).toEqual(expect.arrayContaining(["advect-velocity",
      "splat", "divergence", "pressure", "project"]));
  });

  it("advection carries the ink along the push", async () => {
    const r = await call<{ x0: number; x1: number; m0: number; m1: number }>(
      "advect");
    proof["advect"] = r;
    expect(r.x1).toBeGreaterThan(r.x0 + 0.05);
    expect(r.m1).toBeLessThanOrEqual(r.m0);   // it fades, never grows
    expect(r.m1).toBeGreaterThan(r.m0 * 0.2);
  });
});

describe("mounted in a section", () => {
  it("live: the pointer drags ink across and two frames differ", async () => {
    const m = await call<{ mode: string }>("mount", false);
    expect(m.mode).toBe("live");
    await page.waitForFunction(() =>
      (window as never as { __fl: { frames: () => number } }).__fl.frames()
        > 2);
    const a = await shot("live-0-still-dark.png");
    const b0 = (await page.locator("#stage").boundingBox())!;
    await page.mouse.move(b0.x + 80, b0.y + 180);
    await page.mouse.move(b0.x + 300, b0.y + 120, { steps: 14 });
    await page.mouse.move(b0.x + 540, b0.y + 220, { steps: 14 });
    const b = await shot("live-1-mid-drag.png");
    await page.waitForTimeout(500);
    const c = await shot("live-2-after.png");
    const fr = await call<number>("frames");
    proof["live"] = { frames: fr, aBytes: a.length, bBytes: b.length,
      cBytes: c.length, ab: !a.equals(b), bc: !b.equals(c) };
    expect(fr).toBeGreaterThan(10);
    expect(a.equals(b)).toBe(false);
    expect(b.equals(c)).toBe(false);
  });

  it("reduced motion: one still frame and no loop", async () => {
    const m = await call<{ mode: string }>("mount", true);
    expect(m.mode).toBe("still");
    await page.waitForTimeout(300);
    const f1 = await call<number>("frames");
    await page.waitForTimeout(300);
    const f2 = await call<number>("frames");
    const a = await shot("still.png");
    proof["still"] = { frames: [f1, f2], bytes: a.length };
    expect(f1).toBe(1);
    expect(f2).toBe(1);
  });

  it("no half-float target: the fluid gradient takes over", async () => {
    const r = await call<{ mode: string; why: string; shader: string;
      canvases: number }>("mountNoExt");
    proof["fallback"] = r;
    expect(r.mode).toBe("fallback");
    expect(r.why).toMatch(/half-float/);
    expect(r.shader).toBe("fluid-gradient");
    expect(r.canvases).toBe(1);     // the gradient's own canvas only
    await shot("fallback-gradient.png");
  });
});
