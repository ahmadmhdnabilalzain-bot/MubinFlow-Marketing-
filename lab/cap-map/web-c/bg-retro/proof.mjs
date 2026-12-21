// Live proof for capc-bg-retro. Builds the lab page, serves it and
// drives it in Chromium (WebGL2 in software here) for each background
// at 1440 and 375 wide and in reduced motion. Writes frames and a run
// log. Run: node --import tsx lab/cap-map/web-c/bg-retro/proof.mjs
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "../../../..");
const req = createRequire(join(ROOT, "packages/site-runtime/package.json"));
const { build } = req("esbuild");
const { chromium } = req("playwright-core");
const { findChromium } = await import(pathToFileURL(
  join(ROOT, "packages/site-look/src/chromium.ts")).href);

const OUT = join(HERE, "frames");
mkdirSync(OUT, { recursive: true });
const KINDS = ["crt", "radar", "glyphs", "dither"];
const VIEWS = [
  { id: "1440", w: 1440, h: 900, mobile: false, reduce: false },
  { id: "375", w: 375, h: 812, mobile: true, reduce: false },
  { id: "1440-reduced", w: 1440, h: 900, mobile: false, reduce: true },
];
const log = [];
const say = (s) => { log.push(s); console.log(s); };

const js = (await build({
  entryPoints: [join(HERE, "page.ts")], bundle: true, write: false,
  format: "esm", target: "es2022", platform: "browser", logLevel: "error",
})).outputFiles[0].text;
const html = readFileSync(join(HERE, "index.html"), "utf8");
const server = createServer((r, res) => {
  const p = (r.url ?? "/").split("?")[0];
  if (p === "/page.js") {
    res.writeHead(200, { "content-type": "text/javascript" }).end(js);
  } else res.writeHead(200, { "content-type": "text/html" }).end(html);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${server.address().port}`;

const exe = findChromium();
const browser = await chromium.launch({
  ...(exe ? { executablePath: exe } : {}),
  args: ["--use-gl=angle", "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader", "--no-sandbox"],
});
const LUM = `(c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]`;

// The 99th percentile luminance behind the copy, text hidden.
async function behindText(page, shot) {
  return page.evaluate(async ([b64, lumSrc]) => {
    const lum = eval(lumSrc);
    const img = new Image(); img.src = "data:image/jpeg;base64," + b64;
    await img.decode();
    const copy = document.querySelector(".copy").getBoundingClientRect();
    const k = img.naturalWidth / innerWidth;
    const c = document.createElement("canvas");
    c.width = Math.round(copy.width * k); c.height = Math.round(copy.height * k);
    const g = c.getContext("2d");
    g.drawImage(img, copy.x * k, copy.y * k, c.width, c.height, 0, 0,
      c.width, c.height);
    const d = g.getImageData(0, 0, c.width, c.height).data, v = [];
    const lin = (u) => { u /= 255;
      return u <= .04045 ? u / 12.92 : ((u + .055) / 1.055) ** 2.4; };
    for (let i = 0; i < d.length; i += 4) {
      v.push(lum([lin(d[i]), lin(d[i + 1]), lin(d[i + 2])]));
    }
    v.sort((a, b) => a - b);
    return v[Math.floor(v.length * .99)];
  }, [shot.toString("base64"), LUM]);
}

let bad = 0;
for (const kind of KINDS) for (const v of VIEWS) {
  const ctx = await browser.newContext({
    viewport: { width: v.w, height: v.h }, deviceScaleFactor: 1,
    isMobile: v.mobile, hasTouch: v.mobile,
    reducedMotion: v.reduce ? "reduce" : "no-preference",
  });
  const page = await ctx.newPage();
  const errs = [];
  page.on("pageerror", (e) => errs.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error") errs.push(m.text()); });
  await page.goto(`${base}/?bg=${kind}`);
  await page.waitForFunction(() => window.__bg);
  if (!v.reduce) await page.waitForFunction(() => window.__bg.frames > 30,
    null, { timeout: 30000 });
  const t0 = Date.now();
  await page.screenshot({ path: join(OUT, `${kind}-${v.id}.jpg`),
    type: "jpeg", quality: 82 });
  let moved = "n/a";
  if (!v.reduce) {
    await page.waitForTimeout(4000);
    await page.screenshot({ path: join(OUT, `${kind}-${v.id}-later.jpg`),
      type: "jpeg", quality: 82 });
    moved = "second frame filed 4 s later";
  }
  const info = await page.evaluate(() => ({ ...window.__bg,
    env: undefined, tier: innerWidth < 700 ? "phone" : "full" }));
  await page.addStyleTag({ content: ".copy,nav{visibility:hidden}" });
  const bare = await page.screenshot({ type: "jpeg", quality: 92 });
  const l99 = await behindText(page, bare);
  const ratio = (0.7936 + .05) / (l99 + .05);   // paper #e7efea
  const ok = errs.length === 0 && info.mounted &&
    info.mode === (v.reduce ? "still" : "live") && ratio >= 4.5 &&
    (v.reduce || info.steps === 0);
  if (!ok) bad++;
  say(`${ok ? "ok " : "BAD"} ${kind.padEnd(6)} ${v.id.padEnd(13)} mode=` +
    `${info.mode} frames=${info.frames} steps=${info.steps} scale=` +
    `${info.scale.toFixed(2)} text-contrast>=${ratio.toFixed(1)}:1 ` +
    `(${moved}) errors=${errs.length}${Date.now() - t0 > 0 ? "" : ""}`);
  errs.forEach((e) => say("   error: " + e));
  await ctx.close();
}
await browser.close(); server.close();
writeFileSync(join(HERE, "run.log"), log.join("\n") + "\n");
say(bad ? `FAILED: ${bad} run(s)` : "all 12 runs passed");
process.exit(bad ? 1 : 0);
