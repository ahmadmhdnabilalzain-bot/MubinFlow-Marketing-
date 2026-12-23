// Live proof for capc-path-scrub: renders the timeline page in Chromium
// at 1440 and 375 wide, left-to-right and right-to-left, and with
// reduced motion; saves frames and numbers beside this file.
// Run from the repository root: node --import tsx lab/cap-map/web-c/path-scrub/proof.mjs
import fs from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
// esbuild and Playwright live in the site-runtime package.
const need = createRequire(
  new URL("../../../../packages/site-runtime/package.json", import.meta.url));
const { build } = need("esbuild");
const { chromium } = need("playwright-core");
import { findChromium } from "../../../../packages/site-look/src/chromium.ts";

const DIR = "lab/cap-map/web-c/path-scrub";
const r = await build({
  entryPoints: ["packages/site-runtime/src/fx/path-scrub/page-entry.ts"],
  bundle: true, write: false, format: "esm", platform: "browser",
  logLevel: "error" });
const js = r.outputFiles[0].text;
fs.writeFileSync(`${DIR}/beam.js`, js);
const html = fs.readFileSync(`${DIR}/index.html`, "utf8");
const srv = createServer((q, s) => {
  const j = q.url.startsWith("/beam.js");
  s.writeHead(200, { "content-type": j ? "text/javascript" : "text/html" })
    .end(j ? js : html);
});
await new Promise((ok) => srv.listen(0, "127.0.0.1", ok));
const base = `http://127.0.0.1:${srv.address().port}`;
const exe = findChromium();
const br = await chromium.launch({ ...(exe ? { executablePath: exe } : {}),
  args: ["--no-sandbox"] });
const runs = [
  ["1440-ltr", { width: 1440, height: 900 }, "dir=ltr", false],
  ["1440-rtl", { width: 1440, height: 900 }, "dir=rtl", false],
  ["375-ltr", { width: 375, height: 800 }, "dir=ltr", false],
  ["1440-reduced", { width: 1440, height: 900 }, "dir=ltr", true],
];
const log = [];
for (const [name, viewport, q, reduce] of runs) {
  const c = await br.newContext({ viewport,
    reducedMotion: reduce ? "reduce" : "no-preference" });
  const p = await c.newPage();
  await p.goto(`${base}/?${q}`);
  await p.waitForFunction(() => "__beam" in window);
  const mode = await p.evaluate(() => window.__beam.beam.mode);
  for (const f of [0.1, 0.4, 0.7, 0.95]) {
    await p.evaluate((k) => {
      const t = document.getElementById("tl").getBoundingClientRect();
      scrollTo(0, scrollY + t.top - innerHeight + (t.height + innerHeight) * k);
    }, f);
    await p.waitForTimeout(400);
    const shown = await p.evaluate(() => {
      const e = document.querySelector("path");
      return 1 - parseFloat(getComputedStyle(e).strokeDashoffset) /
        e.getTotalLength();
    });
    const file = `${name}-${Math.round(f * 100)}.png`;
    await p.screenshot({ path: `${DIR}/${file}` });
    log.push({ run: name, mode, scroll: f, drawn: +shown.toFixed(3), file });
  }
  await c.close();
}
await br.close(); srv.close();
fs.writeFileSync(`${DIR}/numbers.json`, JSON.stringify(log, null, 1));
console.log(log.map((l) =>
  `${l.run.padEnd(13)} ${l.mode.padEnd(7)} scroll ${l.scroll} drawn ${l.drawn}`
).join("\n"));
