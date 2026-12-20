// Live proof for web-b MSDF text: build the atlas from a real font,
// shape one English and one Arabic line with HarfBuzz, draw each in a
// three scene in Chromium through the real `mountMsdfText`, render the
// same text in the DOM with the same font, and compare the pictures
// by ink position and pixel difference. It also changes the English
// text and records which buffers moved. Output: lab/cap-map/web-b/
// cm-b-msdf/. Run: npx tsx scripts/proof-web-b-msdf.ts
import { createServer } from "node:http";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { buildMsdfAtlas, decodeGrey, defaultCorpus, hbShaper } from
  "../../asset-pipe/src/msdf-atlas";
import { layoutText, recordingShaper } from "../src/web-b/msdf/text";
import { launch } from "../tests/serve";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "../../..");
const OUT = join(ROOT, "lab/cap-map/web-b/cm-b-msdf");
const FONT = join(ROOT, "packages/brand-kit/fonts/NotoSansArabic-Regular.ttf");
const SIZE = 64, BOX = 960, W = 1000, H = 150, MARGIN = 20, BASE = 40;
const EN = "Dubai Marina Residences 2026";
const EN2 = "Viewings open in Abu Dhabi 2027";
const AR = "مرحبا بكم في دبي ٢٠٢٦";

const PAGE = `
import { DataTexture, OrthographicCamera, Scene, WebGLRenderer,
  TextureLoader } from "three";
import { mountMsdfText, prepareAtlasTexture, tableShaper } from
  ${JSON.stringify(join(HERE, "../src/web-b/msdf/index.ts"))};
const cfg = window.__cfg;
const env = { reducedMotion: false, coarsePointer: false, saveData: false,
  webgl: true, lowMemory: false, width: 1280, dpr: 1 };
const tex = prepareAtlasTexture(await new TextureLoader()
  .loadAsync("/atlas.png"));
const shaper = tableShaper(cfg.table);
function stage(id, text, dir) {
  const canvas = document.getElementById(id);
  const r = new WebGLRenderer({ canvas, antialias: false });
  r.setPixelRatio(1); r.setSize(cfg.W, cfg.H, false);
  r.setClearColor(0xffffff, 1);
  const cam = new OrthographicCamera(0, cfg.W, cfg.H, 0, -1, 1);
  const scene = new Scene();
  const m = mountMsdfText({ atlas: cfg.atlas, texture: tex, shaper, env,
    text, size: cfg.SIZE, maxWidth: cfg.BOX, dir, colour: "#000000",
    parent: scene });
  m.mesh.position.set(cfg.MARGIN, cfg.H - cfg.BASE - 56, 0);
  const draw = () => r.render(scene, cam);
  draw();
  return { m, draw, scene };
}
const en = stage("en", cfg.EN, "ltr"), ar = stage("ar", cfg.AR, "rtl");
window.__setEn = (t) => {
  const texV = tex.version, bufV = en.m.bufferVersion();
  const r = en.m.setText(t); en.draw();
  return { texBefore: texV, texAfter: tex.version, bufBefore: bufV,
    bufAfter: en.m.bufferVersion(), glyphs: r.count, missing: r.missing };
};
window.__ready = { en: en.m.form, ar: ar.m.form };
`;

const html = (): string => `<!doctype html><meta charset="utf-8">
<style>@font-face{font-family:P;src:url(/font.ttf)}
body{margin:0;background:#fff}
.row{width:${W}px;height:${H}px;position:relative;background:#fff}
.dom{position:absolute;left:${MARGIN}px;width:${BOX}px;top:0;
font:${SIZE}px/${H}px P;color:#000;white-space:nowrap}
canvas{display:block}</style>
<div class="row"><canvas id="en" width="${W}" height="${H}"></canvas></div>
<div class="row"><canvas id="ar" width="${W}" height="${H}"></canvas></div>
<div class="row" id="denr"><div class="dom" id="den" dir="ltr">${EN}</div></div>
<div class="row" id="dar"><div class="dom" id="dad" dir="rtl">${AR}</div></div>
<script>window.__cfg=__CFG__</script>
<script type="module" src="/main.js"></script>`;

const bbox = (g: { d: Uint8Array; w: number; h: number }) => {
  let x0 = g.w, y0 = g.h, x1 = -1, y1 = -1;
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++)
    if ((g.d[y * g.w + x] as number) < 128) {
      x0 = Math.min(x0, x); x1 = Math.max(x1, x);
      y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
  return { x0, y0, x1, y1 };
};

// Shift the DOM picture by the ink-box offset, then compare.
async function compare(a: string, b: string) {
  const A = await decodeGrey(a), B = await decodeGrey(b);
  const ba = bbox(A), bb = bbox(B);
  const dx = ba.x0 - bb.x0, dy = ba.y0 - bb.y0;
  let sum = 0, over = 0, inter = 0, uni = 0, n = 0;
  for (let y = 0; y < A.h; y++) for (let x = 0; x < A.w; x++) {
    const sx = x - dx, sy = y - dy;
    const vb = sx >= 0 && sy >= 0 && sx < B.w && sy < B.h ?
      B.d[sy * B.w + sx] as number : 255;
    const va = A.d[y * A.w + x] as number;
    const diff = Math.abs(va - vb);
    sum += diff; n++; if (diff > 64) over++;
    const ia = va < 128, ib = vb < 128;
    if (ia && ib) inter++; if (ia || ib) uni++;
  }
  return { msdfInk: ba, domInk: bb, shift: { dx, dy },
    inkWidth: [ba.x1 - ba.x0 + 1, bb.x1 - bb.x0 + 1],
    inkHeight: [ba.y1 - ba.y0 + 1, bb.y1 - bb.y0 + 1],
    meanAbsDiff: +(sum / n).toFixed(3),
    pixelsOver64: over, pixelsOver64Pct: +(100 * over / n).toFixed(3),
    inkIoU: +(inter / uni).toFixed(4) };
}

async function main(): Promise<void> {
  mkdirSync(OUT, { recursive: true });
  const bytes = new Uint8Array(readFileSync(FONT));
  const atlas = await buildMsdfAtlas(bytes, [...defaultCorpus(), EN, EN2, AR]);
  writeFileSync(join(OUT, "atlas.png"), atlas.png);
  writeFileSync(join(OUT, "atlas.json"), JSON.stringify(atlas.json));
  const rec = recordingShaper(hbShaper(bytes));
  const opt = { size: SIZE, maxWidth: BOX };
  for (const t of [EN, EN2, AR]) layoutText(rec, t, opt);
  writeFileSync(join(OUT, "shaped.json"), JSON.stringify(rec.table));
  const cfg = { W, H, SIZE, BOX, MARGIN, BASE, EN, AR, atlas: atlas.json,
    table: rec.table };
  const js = (await build({ stdin: { contents: PAGE, resolveDir: HERE,
    loader: "ts" }, bundle: true, format: "esm", write: false,
  target: "es2022", platform: "browser", logLevel: "error" }))
    .outputFiles[0]!.text;
  const server = createServer((req, res) => {
    const p = (req.url ?? "/").split("?")[0];
    const send = (t: string, b: string | Buffer) =>
      res.writeHead(200, { "content-type": t }).end(b);
    if (p === "/main.js") send("text/javascript", js);
    else if (p === "/atlas.png") send("image/png", atlas.png);
    else if (p === "/font.ttf") send("font/ttf", Buffer.from(bytes));
    else send("text/html", html().replace("__CFG__", JSON.stringify(cfg)));
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const url = `http://127.0.0.1:${(server.address() as { port: number })
    .port}`;
  const browser = await launch();
  const page = await browser.newPage({ viewport: { width: W, height: 800 } });
  page.on("pageerror", (e) => { throw e; });
  await page.goto(url);
  await page.waitForFunction(() => "__ready" in window);
  await page.evaluate(() => document.fonts.ready);
  const shot = (sel: string, name: string): Promise<unknown> =>
    page.locator(sel).screenshot({ path: join(OUT, name) });
  await shot("#en", "msdf-en.png"); await shot("#ar", "msdf-ar.png");
  await shot("#denr", "dom-en.png"); await shot("#dar", "dom-ar.png");
  const change = await page.evaluate((t) =>
    (window as never as { __setEn: (s: string) => unknown }).__setEn(t), EN2);
  await shot("#en", "msdf-en-changed.png");
  const numbers = { text: { EN, AR, EN2 }, atlasGlyphs:
    Object.keys(atlas.json.glyphs).length, atlasPixels:
    [atlas.json.width, atlas.json.height], atlasPngBytes: atlas.png.length,
  forms: await page.evaluate(() => (window as never as { __ready: unknown })
    .__ready),
  english: await compare(join(OUT, "msdf-en.png"), join(OUT, "dom-en.png")),
  arabic: await compare(join(OUT, "msdf-ar.png"), join(OUT, "dom-ar.png")),
  textChange: change };
  writeFileSync(join(OUT, "numbers.json"),
    JSON.stringify(numbers, null, 2) + "\n");
  console.log(JSON.stringify(numbers, null, 2));
  await browser.close(); server.close();
}
main().catch((e) => { console.error(e); process.exit(1); });
