import { createServer, type Server } from "node:http";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { build } from "esbuild";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser } from "playwright-core";
import { launch } from "./serve";
import { makeExplodeGlb } from "../scripts/make-explode-glb";

// Set PROOF_DIR to also file the numbers and the pictures.
const PROOF = process.env["PROOF_DIR"];
const proof: Record<string, unknown> = {};
let server: Server, url = "", browser: Browser;

beforeAll(async () => {
  const out = await build({
    entryPoints: [new URL("./web-b-explode-entry.ts",
      import.meta.url).pathname],
    bundle: true, format: "esm", write: false, target: "es2022",
    platform: "browser", logLevel: "error",
  });
  const js = out.outputFiles[0]!.text, burner = makeExplodeGlb();
  server = createServer((req, res) => {
    const path = (req.url ?? "/").split("?")[0];
    if (path === "/main.js") {
      res.writeHead(200, { "content-type": "text/javascript" }).end(js);
    } else if (path === "/burner.glb") {
      res.writeHead(200, { "content-type": "model/gltf-binary",
        "content-length": burner.length })
        .end(req.method === "HEAD" ? undefined : burner);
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

type Wc = { __wc: Record<string, (...a: never[]) => unknown> };
const state = (p: import("playwright-core").Page) => p.evaluate(() =>
  (window as never as Wc).__wc["state"]!() as { hover: string | null;
    frames: number });
const frames = (n: number, p: import("playwright-core").Page) =>
  p.evaluate((k) => new Promise<void>((r) => {
    let i = 0;
    const go = () => (++i >= k ? r() : requestAnimationFrame(go));
    requestAnimationFrame(go);
  }), n);
const keep = (p: import("playwright-core").Page, b: Buffer) =>
  p.evaluate((b64) => (window as never as Wc).__wc["keep"]!(
    b64 as never) as Promise<{ index: number }>, b.toString("base64"))
    .then((r) => r.index);
const differ = (p: import("playwright-core").Page, i: number, j: number) =>
  p.evaluate(([a, b]) => (window as never as Wc).__wc["differ"]!(
    a as never, b as never) as number, [i, j] as const);

describe("hover on the exploded product in a real page", () => {
  it("three points light three different parts; leaving clears",
    async () => {
      const page = await browser.newPage({
        viewport: { width: 800, height: 600 } });
      page.on("pageerror", (e) => { throw e; });
      await page.goto(`${url}/?hover=1`);
      await page.waitForFunction(() => "__wc" in window);
      await page.evaluate(() => (window as never as Wc).__wc["ready"]!());
      await page.waitForFunction(() => ((window as never as Wc).__wc[
        "state"]!() as { frames: number }).frames > 3);
      await page.evaluate(() => scrollTo(0, 0.6 * (4 * 600 - 600)));
      // the stack has opened to where the page was scrolled
      await page.waitForFunction(() => Math.abs(Number(((window as never as
        Wc).__wc["state"]!() as { progress: string }).progress) - 0.6) < 0.002);
      await frames(6, page);
      const shot = async (name: string) => {
        const b = await page.screenshot({ type: "png" });
        if (PROOF) {
          mkdirSync(PROOF, { recursive: true });
          writeFileSync(join(PROOF, name), b);
        }
        return b;
      };
      await page.mouse.move(2, 2);
      await frames(4, page);
      const idle = await keep(page, await shot("hover-none.png"));
      expect((await state(page)).hover).toBe("");
      const lit: Record<string, string> = {};
      const pics: number[] = [];
      const done = new Set<string>();
      for (let y = 560; y > 40; y -= 14) {      // sweep the part stack
        await page.mouse.move(400, y);
        await frames(4, page);
        const h = (await state(page)).hover;
        if (h && !done.has(h)) {
          done.add(h);
          lit[`400,${y}`] = h;
          pics.push(await keep(page, await shot(`hover-${h}.png`)));
        }
      }
      const names = new Set(Object.values(lit));
      expect(names.size).toBeGreaterThanOrEqual(3);
      const diffs = await Promise.all(pics.map((p) => differ(page, idle, p)));
      diffs.forEach((d) => expect(d).toBeGreaterThan(500));
      await page.mouse.move(2, 2);
      await frames(5, page);
      expect((await state(page)).hover).toBe("");
      const after = await keep(page, await shot("hover-after.png"));
      expect(await differ(page, idle, after)).toBeLessThan(50);
      proof["hover"] = { viewport: "800x600", scroll: 0.6, lit,
        pixelsDifferingFromIdle: diffs };
      await page.close();
    });

  it("without hover true nothing lights", async () => {
    const page = await browser.newPage({
      viewport: { width: 800, height: 600 } });
    await page.goto(`${url}/`);
    await page.waitForFunction(() => "__wc" in window);
    await page.evaluate(() => (window as never as Wc).__wc["ready"]!());
    await page.mouse.move(400, 270);
    await frames(5, page);
    expect((await state(page)).hover).toBeNull();
    await page.close();
  });
});
