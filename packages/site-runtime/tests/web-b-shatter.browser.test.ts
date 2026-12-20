import { createServer, type Server } from "node:http";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { build } from "esbuild";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser } from "playwright-core";
import { launch } from "./serve";
import { makeShatterGlb } from "../scripts/make-shatter-glb";

// Set PROOF_DIR to also file the numbers, the pictures and the glb.
const PROOF = process.env["PROOF_DIR"];
const proof: Record<string, unknown> = {};

let server: Server, url = "", browser: Browser;
beforeAll(async () => {
  const out = await build({
    entryPoints: [new URL("./web-b-shatter-entry.ts", import.meta.url)
      .pathname],
    bundle: true, format: "esm", write: false, target: "es2022",
    platform: "browser", logLevel: "error",
  });
  const js = out.outputFiles[0]!.text;
  const made = await makeShatterGlb({ count: 40 });
  const many = await makeShatterGlb({ count: 60, seed: 3 });
  proof["asset"] = { shape: "hexagonal prism", shards: made.fracture.shards
    .length, bytes: made.glb.length, volume: made.fracture.volume };
  if (PROOF) {
    mkdirSync(PROOF, { recursive: true });
    writeFileSync(join(PROOF, "shards.glb"), made.glb);
  }
  server = createServer((req, res) => {
    const path = (req.url ?? "/").split("?")[0];
    const glb = (b: Uint8Array) => res.writeHead(200, {
      "content-type": "model/gltf-binary", "content-length": b.length })
      .end(req.method === "HEAD" ? undefined : Buffer.from(b));
    if (path === "/main.js") {
      res.writeHead(200, { "content-type": "text/javascript" }).end(js);
    } else if (path === "/shards.glb") glb(made.glb);
    else if (path === "/many.glb") glb(many.glb);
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
type Page = Awaited<ReturnType<typeof open>>;
const wc = <T>(page: Page, n: string, ...a: unknown[]) => page.evaluate(
  ([name, args]) => (window as never as Wc).__wc[name as string]!(
    ...(args as never[])), [n, a] as const) as Promise<T>;
const state = (page: Page) => wc<{ progress: string | null;
  groups: string | null }>(page, "state");
const frame = () => new Promise((r) =>
  requestAnimationFrame(() => requestAnimationFrame(r)));

async function stopAt(page: Page, p: number, name: string) {
  await page.evaluate((y) => scrollTo(0, y), p * (4 * 600 - 600));
  await page.waitForFunction((want) => {
    const s = (window as never as Wc).__wc["state"]!() as
      { progress: string | null };
    return s.progress !== null && Math.abs(Number(s.progress) - want) < 0.002;
  }, p);
  await page.evaluate(frame);
  const png = await page.screenshot({ type: "png" });
  if (PROOF) writeFileSync(join(PROOF, `${name}.png`), png);
  return wc<{ index: number; ink: number; width: number }>(page, "keep",
    png.toString("base64"));
}

describe("the burst on a real GPU", () => {
  it("scroll plays the burst: five stops, five different frames",
    async () => {
      const page = await open();
      expect((await wc<{ form: string }>(page, "ready")).form).toBe("full");
      expect((await state(page)).groups).toBe("40");
      const stops = [0, 0.25, 0.5, 0.75, 1], seen: unknown[] = [];
      const ink: number[] = [], width: number[] = [];
      for (const p of stops) {
        const k = await stopAt(page, p, `stop-${p * 100}`);
        seen.push({ stop: p, ...k });
        ink.push(k.ink); width.push(k.width);
        expect(k.ink).toBeGreaterThan(1500);
      }
      const diffs: Record<string, number> = {};
      for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) {
        diffs[`${i}-${j}`] = await wc<number>(page, "differ", i, j);
        expect(diffs[`${i}-${j}`]).toBeGreaterThan(500);
      }
      expect(width[4]!).toBeGreaterThan(width[0]! * 1.5); // shards fly out
      proof["scroll"] = { viewport: "800x600", stops: seen, diffs };
      await page.close();
    });

  it("the object is whole until the hold ends, then breaks", async () => {
    const page = await open();
    await wc(page, "ready");
    const a = await stopAt(page, 0, "hold-0");
    const b = await stopAt(page, 0.08, "hold-8");
    expect(await wc<number>(page, "differ", a.index, b.index)).toBe(0);
    const c = await stopAt(page, 0.4, "burst-40");
    expect(await wc<number>(page, "differ", a.index, c.index))
      .toBeGreaterThan(500);
    proof["hold"] = { framesZeroVsEight: 0, widthWhole: a.width };
    await page.close();
  });

  it("scrolling back puts the object together again", async () => {
    const page = await open();
    await wc(page, "ready");
    const a = await stopAt(page, 0.3, "back-a");
    await stopAt(page, 1, "back-mid");
    const c = await stopAt(page, 0.3, "back-c");
    expect(await wc<number>(page, "differ", a.index, c.index)).toBe(0);
    await page.close();
  });

  it("a phone moves 16 groups, a 60-shard file moves 48 on desktop",
    async () => {
      const ph = await open("phone=1");
      await wc(ph, "ready");
      await ph.evaluate(frame);
      expect((await state(ph)).groups).toBe("16");
      await ph.close();
      const big = await open("glb=/many.glb");
      await wc(big, "ready");
      await big.evaluate(frame);
      expect((await state(big)).groups).toBe("48");
      proof["tiers"] = { phone: 16, desktopOf60: 48, desktopOf40: 40 };
      await big.close();
    });

  it("reduced motion shows the whole object whatever the scroll",
    async () => {
      const page = await open("rm=1");
      expect((await wc<{ form: string }>(page, "ready")).form).toBe("still");
      await page.evaluate(() => scrollTo(0, 1500));
      await page.waitForTimeout(300);
      expect((await state(page)).progress).toBe("0.000");
      const png = await page.screenshot({ type: "png" });
      const k = await wc<{ index: number; width: number }>(page, "keep",
        png.toString("base64"));
      expect(k.width).toBeGreaterThan(50);
      proof["reduced"] = { progress: "0.000", width: k.width };
      await page.close();
    });
});
