import { createServer, type Server } from "node:http";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { build } from "esbuild";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser } from "playwright-core";
import { launch } from "./serve";

// Set PROOF_DIR to also file the numbers and the pictures.
const PROOF = process.env["PROOF_DIR"];
const proof: Record<string, unknown> = {};
type Rgb = [number, number, number];
type Wp = { __wp: Record<string, (...a: never[]) => unknown> };

let server: Server, url = "", browser: Browser;
beforeAll(async () => {
  const out = await build({
    entryPoints: [new URL("./web-b-portal-entry.ts", import.meta.url)
      .pathname],
    bundle: true, format: "esm", write: false, target: "es2022",
    platform: "browser", logLevel: "error",
  });
  const js = out.outputFiles[0]!.text;
  server = createServer((req, res) => {
    if ((req.url ?? "/").split("?")[0] === "/main.js") {
      res.writeHead(200, { "content-type": "text/javascript" }).end(js);
    } else {
      res.writeHead(200, { "content-type": "text/html" }).end(
        '<!doctype html><meta charset="utf-8">' +
        '<script type="module" src="/main.js"></script>');
    }
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  url = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
  browser = await launch();
});
afterAll(async () => {
  if (PROOF) {
    mkdirSync(PROOF, { recursive: true });
    writeFileSync(join(PROOF, "numbers.json"),
      JSON.stringify(proof, null, 2) + "\n");
  }
  await browser.close(); server.close();
});

type Page = Awaited<ReturnType<typeof open>>;
async function open(query = "", viewport = { width: 800, height: 600 }) {
  const page = await browser.newPage({ viewport });
  page.on("pageerror", (e) => { throw e; });
  await page.goto(`${url}/?${query}`);
  await page.waitForFunction(() => "__wp" in window);
  return page;
}
const wp = <T>(page: Page, n: string, ...a: unknown[]) => page.evaluate(
  ([name, args]) => (window as never as Wp).__wp[name as string]!(
    ...(args as never[])), [n, a] as const) as Promise<T>;
const two = (page: Page) => page.evaluate(() => new Promise((r) =>
  requestAnimationFrame(() => requestAnimationFrame(r))));

// Scroll to a share of the section's travel, wait for the block to
// publish that progress, then keep a screenshot.
async function stop(page: Page, p: number, h: number, name: string) {
  await page.evaluate((y) => scrollTo(0, y), p * (4 * h - h));
  await page.waitForFunction((want) => {
    const s = (window as never as Wp).__wp["state"]!() as { portal: string };
    return Math.abs(Number(s.portal) - want) < 0.002;
  }, p);
  await two(page);
  const png = await page.screenshot({ type: "png" });
  if (PROOF) {
    mkdirSync(PROOF, { recursive: true });
    writeFileSync(join(PROOF, `${name}.png`), png);
  }
  return wp<number>(page, "keep", png.toString("base64"));
}
const at = (page: Page, i: number, x: number, y: number) =>
  wp<Rgb>(page, "at", i, x, y);
const isTeal = (c: Rgb) => c[1] > 90 && c[0] < 60 && c[2] > 80;
const isOrange = (c: Rgb) => c[0] > 200 && c[1] > 100 && c[2] < 80;

describe("the portal on a real GPU: full form", () => {
  it("one renderer, a stencil buffer, two scenes", async () => {
    const page = await open();
    const r = await wp<{ form: string }>(page, "ready");
    expect(r.form).toBe("full");
    await page.waitForFunction(() => {
      const s = (window as never as Wp).__wp["state"]!() as
        { frames: number };
      return s.frames > 3;
    });
    const gl = await wp<{ stencil: boolean; stencilBits: number }>(page, "gl");
    expect(gl.stencil).toBe(true);
    expect(gl.stencilBits).toBeGreaterThanOrEqual(8);
    const s = await wp<{ canvases: number; stats: { outer: number;
      inner: number; mask: number } }>(page, "state");
    expect(s.canvases).toBe(1);                      // one renderer, one canvas
    expect(s.stats.outer).toBeGreaterThan(2);
    expect(s.stats.inner).toBeGreaterThan(2);
    expect(s.stats.mask).toBeGreaterThan(2);
    proof["renderer"] = { canvases: s.canvases, ...gl, draws: s.stats };
    await page.close();
  });

  it("the second scene sits inside a rounded frame at rest", async () => {
    const page = await open();
    await wp(page, "ready");
    const i = await stop(page, 0, 600, "stop-0");
    // The frame rests at the right: centre x 600, 448 to 752 across.
    expect(isTeal(await at(page, i, 520, 300))).toBe(true);
    expect(isOrange(await at(page, i, 520, 300))).toBe(false);
    expect(isTeal(await at(page, i, 100, 100))).toBe(false);   // outside
    // The stencil follows the rounded corner: the square corner is out.
    expect(isTeal(await at(page, i, 450, 116))).toBe(false);
    expect(isTeal(await at(page, i, 520, 190))).toBe(true);
    const sh = await wp<Record<string, number>>(page, "shares", i);
    expect(sh["orange"]).toBeGreaterThan(0.02);      // the outer scene shows
    expect(sh["teal"]).toBeGreaterThan(0.08);
    expect(sh["magenta"]).toBeGreaterThan(0.005);    // inner meshes drawn
    proof["rest"] = sh;
    await page.close();
  });

  it("grows with scroll and the frames differ at three stops", async () => {
    const page = await open();
    await wp(page, "ready");
    const stops = [0, 0.4, 0.7, 1], idx: number[] = [], rows: unknown[] = [];
    for (const p of stops) {
      idx.push(await stop(page, p, 600, `stop-${p * 100}`));
      const sh = await wp<Record<string, number>>(page, "shares",
        idx.at(-1)!);
      const st = await wp<{ frame: unknown; stats: unknown; frameMs: number }>(
        page, "state");
      rows.push({ progress: p, ...sh, frame: st.frame, frameMs: st.frameMs });
    }
    const inner = (k: number) => (rows[k] as { teal: number; magenta: number })
      .teal + (rows[k] as { magenta: number }).magenta;
    expect(inner(0)).toBeLessThan(inner(1));
    expect(inner(1)).toBeLessThan(inner(2));
    expect(inner(2)).toBeLessThan(inner(3));
    expect(inner(3)).toBeGreaterThan(0.97);            // the view is covered
    expect((rows[3] as { orange: number }).orange).toBe(0);
    expect((rows[3] as { page: number }).page).toBe(0);
    const diffs: Record<string, number> = {};
    for (let a = 0; a < idx.length; a++) for (let b = a + 1; b < idx.length;
      b++) {
      diffs[`${a}-${b}`] = await wp<number>(page, "differ", idx[a]!, idx[b]!);
      expect(diffs[`${a}-${b}`]).toBeGreaterThan(5000);
    }
    proof["scroll"] = { viewport: "800x600", rows, diffs };
    await page.close();
  });

  it("covered view: the outer scene stops being drawn", async () => {
    const page = await open();
    await wp(page, "ready");
    await stop(page, 1, 600, "filled");
    const a = await wp<{ stats: { outer: number; inner: number } }>(page,
      "state");
    await page.waitForTimeout(300);
    const b = await wp<{ stats: { outer: number; inner: number } }>(page,
      "state");
    expect(b.stats.inner).toBeGreaterThan(a.stats.inner);   // still drawing
    expect(b.stats.outer).toBe(a.stats.outer);              // outer skipped
    proof["filled"] = { outerBefore: a.stats.outer, outerAfter: b.stats.outer,
      innerBefore: a.stats.inner, innerAfter: b.stats.inner };
    await page.close();
  });

  it("right-to-left mirrors the frame to the left", async () => {
    const page = await open("dir=rtl");
    await wp(page, "ready");
    const i = await stop(page, 0, 600, "rtl-0");
    expect(isTeal(await at(page, i, 280, 300))).toBe(true);
    expect(isTeal(await at(page, i, 520, 300))).toBe(false);
    const f = await wp<{ frame: { cx: number } }>(page, "state");
    expect(f.frame.cx).toBeLessThan(0);
    await page.close();
  });

  it("reduced motion draws one frame at rest and stays", async () => {
    const page = await open("rm=1");
    const r = await wp<{ form: string }>(page, "ready");
    expect(r.form).toBe("still");
    const a = await wp<number>(page, "keep",
      (await page.screenshot({ type: "png" })).toString("base64"));
    await page.evaluate(() => scrollTo(0, 1500));
    await page.waitForTimeout(300);
    const b = await wp<number>(page, "keep",
      (await page.screenshot({ type: "png" })).toString("base64"));
    expect(await wp<number>(page, "differ", a, b)).toBe(0);
    const s = await wp<{ portal: string; frames: number }>(page, "state");
    expect(s.portal).toBe("0.000");
    expect(s.frames).toBe(0);                          // no loop ran
    await page.close();
  });

  it("no WebGL: no canvas, the poster stays", async () => {
    const page = await open("webgl=0");
    const r = await wp<{ form: string }>(page, "ready");
    expect(r.form).toBe("static");
    expect(await page.locator("canvas").count()).toBe(0);
    await page.close();
  });
});

describe("the portal on a phone: a render-target card", () => {
  const view = { width: 390, height: 800 };
  it("shows the second scene through a card, with no stencil", async () => {
    const page = await open("phone=1", view);
    const r = await wp<{ form: string }>(page, "ready");
    expect(r.form).toBe("phone");
    await page.waitForFunction(() => {
      const s = (window as never as Wp).__wp["state"]!() as
        { frames: number };
      return s.frames > 3;
    });
    const gl = await wp<{ stencil: boolean }>(page, "gl");
    expect(gl.stencil).toBe(false);
    const i = await stop(page, 0, 800, "phone-0");
    // Frame centre x = 292, 218 to 366 across; inside is the card.
    expect(isTeal(await at(page, i, 330, 560))).toBe(true);
    expect(isTeal(await at(page, i, 60, 100))).toBe(false);
    const out = await at(page, i, 350, 30);        // outside the card
    expect(out[0]).toBeLessThan(60);              // page colour, not teal
    expect(out[1]).toBeLessThan(60);
    expect(out[2]).toBeGreaterThan(40);
    const s = await wp<{ canvases: number; stats: { cardPixels: number;
      outer: number; inner: number } }>(page, "state");
    expect(s.canvases).toBe(1);
    expect(s.stats.cardPixels).toBe(Math.floor(390 * 0.5 * 1));  // half size
    expect(s.stats.inner).toBeGreaterThan(2);
    const sh = await wp<Record<string, number>>(page, "shares", i);
    proof["phone"] = { gl, cardPixels: s.stats.cardPixels, shares: sh };
    await page.close();
  });

  it("grows to fill the phone view and the frames differ", async () => {
    const page = await open("phone=1", view);
    await wp(page, "ready");
    const a = await stop(page, 0, 800, "p-a");
    const b = await stop(page, 0.5, 800, "p-b");
    const c = await stop(page, 1, 800, "p-c");
    expect(await wp<number>(page, "differ", a, b)).toBeGreaterThan(2000);
    expect(await wp<number>(page, "differ", b, c)).toBeGreaterThan(2000);
    const sh = await wp<Record<string, number>>(page, "shares", c);
    expect(sh["teal"]! + sh["magenta"]!).toBeGreaterThan(0.97);
    expect(sh["orange"]).toBe(0);
    await page.close();
  });
});
