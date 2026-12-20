import { createServer, type Server } from "node:http";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { build } from "esbuild";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser } from "playwright-core";
import { launch } from "./serve";
import { makeClipGlb } from "../scripts/make-clip-glb";

// Set PROOF_DIR to also file the numbers and the pictures.
const PROOF = process.env["PROOF_DIR"];
const proof: Record<string, unknown> = {};

let server: Server, url = "", browser: Browser;
beforeAll(async () => {
  const out = await build({
    entryPoints: [new URL("./web-b-clip-entry.ts", import.meta.url).pathname],
    bundle: true, format: "esm", write: false, target: "es2022",
    platform: "browser", logLevel: "error",
  });
  const js = out.outputFiles[0]!.text;
  const clip = makeClipGlb({ seconds: 4 }), long = makeClipGlb({ seconds: 12 });
  server = createServer((req, res) => {
    const path = (req.url ?? "/").split("?")[0];
    const glb = (b: Buffer) => res.writeHead(200, {
      "content-type": "model/gltf-binary", "content-length": b.length })
      .end(req.method === "HEAD" ? undefined : b);
    if (path === "/main.js") {
      res.writeHead(200, { "content-type": "text/javascript" }).end(js);
    } else if (path === "/clip.glb") glb(clip);
    else if (path === "/long.glb") glb(long);
    else {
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

async function open(query = "") {
  const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
  page.on("pageerror", (e) => { throw e; });
  await page.goto(`${url}/?${query}`);
  await page.waitForFunction(() => "__wc" in window);
  return page;
}
type Wc = { __wc: Record<string, (...a: never[]) => unknown> };
const wc = <T>(page: Awaited<ReturnType<typeof open>>, n: string,
  ...a: unknown[]) => page.evaluate(([name, args]) =>
  (window as never as Wc).__wc[name as string]!(...(args as never[])),
  [n, a] as const) as Promise<T>;

describe("a scroll-scrubbed clip on a real GPU", () => {
  it("shows five different frames at five scroll stops", async () => {
    const page = await open();
    const r = await wc<{ form: string }>(page, "ready");
    expect(r.form).toBe("full");
    // Frame zero before any scroll: nothing played on load.
    await page.waitForFunction(() => (window as never as Wc).__wc["state"]!()
      && ((window as never as Wc).__wc["state"]!() as { frames: number })
        .frames > 3);
    expect(await wc<{ progress: string }>(page, "state"))
      .toMatchObject({ progress: "0.000" });
    const span = 4 * 600 - 600;                  // section less one view
    const stops = [0, 0.25, 0.5, 0.75, 1], seen: Record<string, unknown>[] = [];
    for (const [i, p] of stops.entries()) {
      await page.evaluate((y) => scrollTo(0, y), p * span);
      await page.waitForFunction((want) => {
        const s = (window as never as Wc).__wc["state"]!() as
          { progress: string };
        return Math.abs(Number(s.progress) - want) < 0.002;
      }, p);
      await page.evaluate(() => new Promise((r) =>
        requestAnimationFrame(() => requestAnimationFrame(r))));
      const png = await page.screenshot({ type: "png" });
      if (PROOF) {
        mkdirSync(PROOF, { recursive: true });
        writeFileSync(join(PROOF, `stop-${p * 100}.png`), png);
      }
      const k = await wc<{ ink: number; width: number }>(page, "keep",
        png.toString("base64"));
      seen.push({ stop: p, ...k });
      expect(k.ink).toBeGreaterThan(2000);
      expect(i).toBe(seen.length - 1);
    }
    const diffs: Record<string, number> = {};
    for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) {
      const n = await wc<number>(page, "differ", i, j);
      diffs[`${i}-${j}`] = n;
      expect(n).toBeGreaterThan(500);              // every pair differs
    }
    proof["scroll"] = { viewport: "800x600", stops: seen, diffs };
    await page.close();
  });

  it("scrolling back reproduces the first frame", async () => {
    const page = await open();
    await wc(page, "ready");
    const shot = async (y: number) => {
      await page.evaluate((v) => scrollTo(0, v), y);
      await page.waitForTimeout(200);
      await page.evaluate(() => new Promise((r) =>
        requestAnimationFrame(() => requestAnimationFrame(r))));
      return wc<{ index: number }>(page, "keep",
        (await page.screenshot({ type: "png" })).toString("base64"));
    };
    const a = await shot(900), b = await shot(1800), c = await shot(900);
    expect(await wc<number>(page, "differ", a.index, b.index))
      .toBeGreaterThan(500);
    expect(await wc<number>(page, "differ", a.index, c.index)).toBe(0);
    await page.close();
  });

  it("a click clip stays on frame zero until the click", async () => {
    const page = await open("trigger=click");
    await wc(page, "ready");
    await page.waitForTimeout(400);
    expect((await wc<{ progress: string }>(page, "state")).progress)
      .toBe("0.000");
    await page.click("#blk");
    await page.waitForFunction(() => Number(((window as never as Wc)
      .__wc["state"]!() as { progress: string }).progress) > 0.2);
    await page.close();
  });

  it("reduced motion keeps frame zero while scrolling", async () => {
    const page = await open("rm=1");
    const r = await wc<{ form: string }>(page, "ready");
    expect(r.form).toBe("still");
    await page.evaluate(() => scrollTo(0, 1500));
    await page.waitForTimeout(300);
    expect((await wc<{ progress: string }>(page, "state")).progress)
      .toBe("0.000");
    await page.close();
  });

  it("a 12 s clip is refused: the block falls back with the reason",
    async () => {
      const page = await open("glb=/long.glb");
      const r = await wc<{ form: string; reason: string }>(page, "ready");
      expect(r.form).toBe("static");
      expect(r.reason).toMatch(/over the 10 s limit/);
      proof["refused"] = r.reason;
      await page.close();
    });
});
