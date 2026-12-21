// Live proof for capc-nav-fx: renders the three menus (five items
// each) in Chromium at 1440 and 375 wide, plus reduced motion and an
// Arabic row, and writes frames and a run log.
//   node --import tsx lab/cap-map/web-c/nav-fx/proof.mjs
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { buildLab } from "../../../../packages/site-runtime/src/fx/nav-fx/fixture.ts";
import { findChromium } from "../../../../packages/site-look/src/chromium.ts";

const pkg = new URL("../../../../packages/site-runtime/package.json",
  import.meta.url);
const { chromium } = createRequire(pkg)("playwright-core");
const OUT = "lab/cap-map/web-c/nav-fx/frames";
mkdirSync(OUT, { recursive: true });
const url = "file://" + await buildLab("/tmp/navfx-proof");
const exe = findChromium();
const browser = await chromium.launch({
  ...(exe ? { executablePath: exe } : {}), args: ["--no-sandbox"] });
const log = [];
const say = (s) => { log.push(s); console.log(s); };

async function run(name, w, h, ctx, q = "") {
  const c = await browser.newContext({ viewport: { width: w, height: h },
    ...ctx });
  const p = await c.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  await p.goto(url + q);
  const st = await p.evaluate(() => ({
    dock: window.__nf.dock.magnifies, goo: window.__nf.goo.mode,
    flow: window.__nf.flow.mode,
    items: ["dock", "goo", "flow"].map((i) =>
      document.querySelectorAll(`#${i} a`).length) }));
  say(`${name}: ${w}x${h} ${JSON.stringify(st)} errors=${errs.length}`);
  return { c, p };
}

async function hoverFrames(p, name) {
  const dock = await p.locator("#dock a").nth(2).boundingBox();
  if (dock) await p.mouse.move(dock.x + dock.width / 2, dock.y + 20);
  await p.waitForTimeout(300);
  await p.locator("#goo a").nth(3).hover();
  await p.waitForTimeout(120);
  await p.screenshot({ path: join(OUT, `${name}-mid.png`), fullPage: true });
  await p.waitForTimeout(700);
  const row = await p.locator("#flow a").nth(1).boundingBox();
  await p.mouse.move(row.x + 60, row.y - 20);
  await p.mouse.move(row.x + 60, row.y + 8);
  await p.waitForTimeout(600);
  await p.screenshot({ path: join(OUT, `${name}-settled.png`),
    fullPage: true });
  say(`${name}: flowing row 2 entered by ` +
    await p.locator("#flow a").nth(1).getAttribute("data-flow-edge"));
}

for (const [name, w, h, ctx, q] of [
  ["desktop-1440", 1440, 900, {}, ""],
  ["phone-375", 375, 800, { hasTouch: true, isMobile: true }, ""],
  ["reduced-1440", 1440, 900, { reducedMotion: "reduce" }, ""],
  ["arabic-1440", 1440, 900, {}, "?lang=ar"],
]) {
  const { c, p } = await run(name, w, h, ctx, q);
  await hoverFrames(p, name);
  await c.close();
}
await browser.close();
writeFileSync(join(OUT, "run.log"), log.join("\n") + "\n");
