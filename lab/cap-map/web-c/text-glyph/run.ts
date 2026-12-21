// Live proof for capc-text-glyph: builds the lab page from real outlines
// (vector-kit outlineText), then drives it in Chromium at 1440 and 375
// wide and under reduced motion. Run from packages/site-runtime:
//   npx tsx ../../lab/cap-map/web-c/text-glyph/run.ts
import { createServer } from "node:http";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "../../../../packages/site-runtime/node_modules/esbuild/lib/main.js";
import { launch } from "../../../../packages/site-runtime/tests/serve";
import { outlineText } from "../../../../packages/vector-kit/src/text";
import { ensureFont } from "../../../../packages/vector-kit/src/fonts";

const HERE = dirname(fileURLToPath(import.meta.url));
const ENTRY = join(HERE, "../../../../packages/site-runtime/src/fx/" +
  "text-glyph/glyph-entry.ts");
const log: string[] = [];
const say = (s: string): void => { log.push(s); console.log(s); };

async function page(): Promise<{ html: string; ar: Buffer }> {
  const o = await outlineText("noto-sans-bold", "Dubai Marina", 180);
  const vb = `0 ${-o.ascent} ${o.width} ${o.ascent + o.descent}`;
  say(`outline: ${o.glyphs} glyphs, width ${o.width.toFixed(1)}`);
  const js = (await build({ entryPoints: [ENTRY], bundle: true,
    write: false, format: "iife", target: "es2022",
    logLevel: "error" })).outputFiles[0]!.text;
  const html = `<!doctype html><meta charset=utf-8>
<meta name=viewport content="width=device-width,initial-scale=1">
<title>text glyph lab</title>
<style>@font-face{font-family:NA;src:url(/ar.ttf)}
body{margin:0;padding:24px;font:700 clamp(28px,6vw,72px) sans-serif;
background:#10131a;color:#f4f1ea}
section{margin:0 0 28px}svg{width:100%;height:auto;display:block}
h2{font:12px sans-serif;opacity:.6;margin:0 0 6px}
#ar{font-family:NA;direction:rtl}</style>
<section id=s-draw><h2>draw-on, then fill</h2>
<svg viewBox="${vb}" role=img aria-label="Dubai Marina"><path id=p
 fill=none stroke-width=3 d="${o.d}"/></svg></section>
<section id=s-glitch><h2>glitch</h2><div id=gl>Dubai Marina</div></section>
<section id=s-sheen><h2>sheen</h2><div id=sh>Dubai Marina</div></section>
<section id=s-ar><h2>Arabic: sheen only</h2>
<div id=ar lang=ar dir=rtl>إطلاق دبي مارينا</div></section>
<script>${js}</script>
<script>
const rm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const p = document.getElementById("p");
window.drawn = glyph.drawOn(p, { reducedMotion: rm, seconds: 1.2,
  fillSeconds: 0.4, fill: "#f4f1ea", stroke: "#f4f1ea" });
window.gl = glyph.glitchText(document.getElementById("gl"),
  { reducedMotion: rm });
glyph.sheenText(document.getElementById("sh"), { base: "#c9a24b",
  light: "#fff6d8", reducedMotion: rm });
window.arPlan = glyph.glitchText(document.getElementById("ar"));
glyph.sheenText(document.getElementById("ar"), { base: "#c9a24b",
  light: "#fff6d8", reducedMotion: rm, rtl: true });
</script>`;
  return { html, ar: await ensureFont("noto-sans-arabic-bold") };
}

async function main(): Promise<void> {
  const { html, ar } = await page();
  writeFileSync(join(HERE, "index.html"), html);
  const srv = createServer((q, r) => {
    if (q.url === "/ar.ttf") r.writeHead(200, { "content-type": "font/ttf" })
      .end(ar);
    else r.writeHead(200, { "content-type": "text/html" }).end(html);
  });
  await new Promise<void>((r) => srv.listen(0, "127.0.0.1", r));
  const url = `http://127.0.0.1:${(srv.address() as { port: number })
    .port}`;
  const b = await launch();
  const runs: [string, number, boolean][] = [["w1440", 1440, false],
    ["w375", 375, false], ["w1440-reduced", 1440, true]];
  for (const [tag, w, rm] of runs) {
    const pg = await b.newPage({ viewport: { width: w, height: 900 },
      reducedMotion: rm ? "reduce" : "no-preference" });
    await pg.goto(url);
    const snap = async (name: string): Promise<void> => {
      const m = await pg.evaluate(() => {
        const p = document.getElementById("p")!;
        const c = getComputedStyle(p);
        return { off: c.strokeDashoffset, fill: c.fill,
          layers: document.querySelectorAll("#gl .tg-layer").length,
          hidden: [...document.querySelectorAll(".tg-layer")].every((l) =>
            l.getAttribute("aria-hidden") === "true"),
          len: (window as unknown as { drawn: { length: number } })
            .drawn.length };
      });
      say(`${tag} ${name}: dashoffset ${m.off}, fill ${m.fill}, ` +
        `len ${m.len.toFixed(1)}, glitch layers ${m.layers}, ` +
        `aria-hidden ${m.hidden}`);
      await pg.screenshot({ path: join(HERE, `${tag}-${name}.png`) });
    };
    await snap("t0");
    if (!rm) await pg.waitForTimeout(700);
    if (!rm) await snap("mid");
    await pg.evaluate(() => (window as unknown as { drawn:
      { finished: Promise<void> } }).drawn.finished);
    await snap("filled");
    const arr = await pg.evaluate(() => ({
      reason: (window as unknown as { arPlan: { reason?: string } })
        .arPlan.reason ?? "", kids: document.getElementById("ar")!
        .querySelectorAll(".tg-layer").length,
      clip: document.getElementById("ar")!.style.backgroundClip }));
    say(`${tag} arabic: glitch refused "${arr.reason}", layers ` +
      `${arr.kids}, sheen clip ${arr.clip}`);
    await pg.close();
  }
  await b.close(); srv.close();
  mkdirSync(join(HERE, "../../../../docs/verification"), { recursive: true });
  writeFileSync(join(HERE, "run-log.txt"), log.join("\n") + "\n");
}
main().catch((e) => { console.error(e); process.exit(1); });
