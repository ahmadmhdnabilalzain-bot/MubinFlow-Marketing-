// Live proof for capc-text-gl: build the real module, serve the lab
// page, run it in Chromium at 1440 and 375 wide and with reduced
// motion, and file frames and numbers under lab/cap-map/web-c/
// text-gl/proof/. No model step and no fal call: spend USD 0.00.
// Run: npx tsx scripts/proof-capc-text-gl.ts
import { createServer } from "node:http";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import type { Page } from "playwright-core";
import { launch } from "../tests/serve";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "../../..");
const LAB = join(ROOT, "lab/cap-map/web-c/text-gl");
const OUT = join(LAB, "proof");
const FONTS = join(ROOT, "packages/brand-kit/fonts");
const TYPES: Record<string, string> = { ".html": "text/html",
  ".js": "text/javascript", ".otf": "font/otf", ".ttf": "font/ttf" };

type Win = { TG: typeof import("../src/fx/text-gl/index"); __env: unknown;
  __mounts: Record<string, { canvas: HTMLCanvasElement; slow: () => boolean
    } | null>; __mountAll: () => void };

async function bundle(): Promise<string> {
  const entry = `export * from ${JSON.stringify(join(HERE,
    "../src/fx/text-gl/index.ts"))};
export { detectEnv } from ${JSON.stringify(join(HERE,
    "../src/capabilities.ts"))};`;
  const r = await build({ stdin: { contents: entry, resolveDir: HERE,
    loader: "ts" }, bundle: true, format: "iife", globalName: "TG",
  write: false, target: "es2022", platform: "browser", logLevel: "error" });
  return r.outputFiles[0]!.text;
}

async function inkOf(page: Page, id: string): Promise<number> {
  return page.evaluate((i) => {
    const c = (window as never as Win).__mounts[i]?.canvas;
    if (!c) return -1;
    const t = document.createElement("canvas");
    t.width = c.width; t.height = c.height;
    const x = t.getContext("2d")!; x.drawImage(c, 0, 0);
    const d = x.getImageData(0, 0, t.width, t.height).data;
    let n = 0; for (let k = 3; k < d.length; k += 4) if (d[k]! > 0) n++;
    return n;
  }, id);
}

async function move(page: Page, id: string, fx: number, fy: number) {
  const b = (await page.locator("#" + id).boundingBox())!;
  await page.mouse.move(b.x + b.width * fx, b.y + b.height * fy,
    { steps: 6 });
}

async function run(browser: Awaited<ReturnType<typeof launch>>,
  url: string, name: string, width: number, reduced: boolean) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 },
    deviceScaleFactor: 2,
    reducedMotion: reduced ? "reduce" : "no-preference" });
  const page = await ctx.newPage();
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto(url);
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => {
    const w = window as never as Win;
    w.__env = (w.TG as never as { detectEnv: () => unknown }).detectEnv();
    w.__mountAll();
  });
  const shot = (n: string) => page.screenshot({ path:
    join(OUT, `${name}-${n}.png`) });
  const r: Record<string, unknown> = { width, reduced, errors };
  r["env"] = await page.evaluate(() => (window as never as Win).__env);
  r["mounted"] = await page.evaluate(() => Object.fromEntries(
    Object.entries((window as never as Win).__mounts).map(([k, v]) =>
      [k, !!v])));
  await shot("0-start");
  if (!reduced) await live(page, shot, r);
  r["domText"] = await page.evaluate(() => ["warp", "assemble", "ascii"]
    .map((i) => document.getElementById(i)!.textContent));
  await ctx.close();
  return r;
}

async function live(page: Page, shot: (n: string) => Promise<unknown>,
  r: Record<string, unknown>) {
  await page.waitForTimeout(350); await shot("1-assembling");
  await page.waitForTimeout(2200); await shot("2-assembled");
  r["inkAssembled"] = await inkOf(page, "assemble");
  r["inkWarpRest"] = await inkOf(page, "warp");
  await move(page, "warp", 0.4, 0.5); await page.waitForTimeout(600);
  r["inkWarpBent"] = await inkOf(page, "warp");
  await shot("3-warp-pointer");
  await move(page, "ascii", 0.5, 0.5); await page.waitForTimeout(400);
  await shot("4-ascii-boil");
  await page.mouse.move(2, 2); await page.waitForTimeout(900);
  await shot("5-after-leave");
  r["slow"] = await page.evaluate(() => Object.fromEntries(
    Object.entries((window as never as Win).__mounts).map(([k, v]) =>
      [k, v ? v.slow() : null])));
}

async function main(): Promise<void> {
  mkdirSync(OUT, { recursive: true });
  const js = await bundle();
  writeFileSync(join(LAB, "bundle.js"), js);
  const server = createServer((req, res) => {
    const p = (req.url ?? "/").split("?")[0]!;
    const file = p === "/" ? join(LAB, "index.html") :
      p.startsWith("/fonts/") ? join(FONTS, p.slice(7)) : join(LAB, p);
    let body: Buffer;
    try { body = readFileSync(file); } catch {
      res.writeHead(404).end(); return;
    }
    res.writeHead(200, { "content-type":
      TYPES[extname(file)] ?? "application/octet-stream" }).end(body);
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const url = `http://127.0.0.1:${(server.address() as { port: number })
    .port}/`;
  const browser = await launch();
  const results = [];
  for (const [n, w, red] of [["1440", 1440, false], ["375", 375, false],
    ["reduced", 1440, true]] as const) {
    results.push(await run(browser, url, n, w, red));
  }
  await browser.close(); server.close();
  writeFileSync(join(OUT, "numbers.json"), JSON.stringify(results, null, 1));
  console.log(JSON.stringify(results));
}
main().catch((e) => { console.error(e); process.exit(1); });
