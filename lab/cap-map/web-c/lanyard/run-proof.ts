// Proof run for capc-lanyard: bundle the real module, drive a badge in
// Chromium (drag, throw, settle) at 1440 and 375 wide and with reduced
// motion, and write frames and a run log. Run from packages/site-runtime:
//   npx tsx ../../lab/cap-map/web-c/lanyard/run-proof.ts
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const dir = dirname(fileURLToPath(import.meta.url));
const pkg = join(dir, "../../../../packages/site-runtime");
const src = join(pkg, "src");
// The lab folder has no node_modules: resolve from the package.
const need = createRequire(join(pkg, "package.json"));
const { build } = need("esbuild");
const { chromium } = need("playwright-core");
const log: Record<string, unknown> = {};

async function bundle() {
  await build({ stdin: { resolveDir: src, loader: "ts", contents: `
    import { mountLanyard } from "./fx/lanyard";
    import { detectEnv } from "./capabilities";
    (window as any).Lanyard = { mountLanyard, detectEnv };` },
  bundle: true, format: "iife", outfile: join(dir, "lanyard.js"),
  minify: true, target: "es2022", logLevel: "error" });
}

async function run(name: string, w: number, h: number, reduced: boolean) {
  const b = await chromium.launch({ executablePath:
    process.env.CHROMIUM ?? undefined });
  const ctx = await b.newContext({ viewport: { width: w, height: h },
    deviceScaleFactor: 1,
    reducedMotion: reduced ? "reduce" : "no-preference" });
  const page = await ctx.newPage();
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto("file://" + join(dir, "index.html"));
  const form = await page.evaluate(() =>
    (window as any).lanyardReady as Promise<string>);
  const shot = (n: string) =>
    page.screenshot({ path: join(dir, `${name}-${n}.png`) });
  const out: Record<string, unknown> = { form, errors };
  if (form === "live") await live(page, out, shot, name);
  else await shot("still");
  log[name] = out;
  await b.close();
}

async function live(page: any, out: any, shot: any, name: string) {
  const box = await page.locator("#host").boundingBox();
  const badge = await page.locator("[role=button]").boundingBox();
  const cx = badge.x + badge.width / 2, cy = badge.y + badge.height / 2;
  await page.waitForTimeout(1500);
  await shot("0-rest");
  await page.mouse.move(cx, cy);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.8, cy - 120, { steps: 12 });
  await page.waitForTimeout(400);
  await shot("1-dragged");
  const len = () => page.evaluate(() =>
    (window as any).lanyard.rig.ropeLength());
  out.ropeLengthDragged = await len();
  await page.mouse.move(box.x + box.width * 0.1, cy - 40, { steps: 4 });
  await page.mouse.up();
  await page.waitForTimeout(500);
  await shot("2-thrown");
  out.ropeLengthAfterThrow = await len();
  const t0 = Date.now();
  await page.waitForFunction(() => (window as any).lanyard.rig.settled(),
    undefined, { timeout: 12000 });
  out.settleSecondsAfterRelease = (Date.now() - t0) / 1000 + 0.5;
  await shot("3-settled");
  out.restLength = await len();
  out.designLength = await page.evaluate(() =>
    (window as any).lanyard.rig.opts.length);
}

await bundle();
await run("desk-1440", 1440, 900, false);
await run("phone-375", 375, 800, false);
await run("reduced-1440", 1440, 900, true);
mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, "numbers.json"), JSON.stringify(log, null, 2));
console.log(JSON.stringify(log, null, 2));
