// Live proof for capc-text-swap. From the repository root:
//   node lab/cap-map/web-c/text-swap/proof.mjs
// Bundles the real module, serves the lab page, and drives it in
// Chromium at 1440 and 375 wide, in a mirrored page and with reduced
// motion. Files frames to lab/cap-map/web-c/text-swap/out and the run
// log to docs/verification/capc-text-swap.txt. No fal, no model call.
import { createRequire } from "node:module";
import { createServer } from "node:http";
import { mkdirSync, readFileSync, writeFileSync, statSync } from "node:fs";

const req = createRequire(
  new URL("../../../../packages/site-runtime/package.json", import.meta.url));
const { build } = req("esbuild");
const { chromium } = req("playwright-core");
const DIR = "lab/cap-map/web-c/text-swap", OUT = DIR + "/out";
mkdirSync(OUT, { recursive: true });
const log = []; let failed = 0;
const say = (s) => { log.push(s); console.log(s); };
const check = (ok, s) => { if (!ok) failed++; say((ok ? "  ok   " : "  FAIL ") + s); };

const bundle = await build({
  entryPoints: ["packages/site-runtime/src/fx/text-swap/browser-entry.ts"],
  bundle: true, format: "esm", write: false, target: "es2022",
  platform: "browser", logLevel: "error" });
const js = bundle.outputFiles[0].text;
const html = readFileSync(DIR + "/index.html");
const server = createServer((r, res) => {
  if (r.url.startsWith("/main.js")) {
    res.writeHead(200, { "content-type": "text/javascript" }).end(js);
  } else res.writeHead(200, { "content-type": "text/html" }).end(html);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch();

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const state = (p) => p.evaluate(() => ({
  face: document.querySelector(".mf-rot-face").textContent,
  live: document.querySelector("#hero [aria-live]").textContent,
  cells: window.board.cells(),
  xform: document.querySelector(".mf-rot-face").style.transform,
}));

async function scene(name, vp, q, opts = {}) {
  say(`\n${name}: ${vp.width} x ${vp.height}${q ? " " + q : ""}` +
    `${opts.reduced ? ", reduced motion" : ""}`);
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1,
    reducedMotion: opts.reduced ? "reduce" : "no-preference" });
  const page = await ctx.newPage();
  const errors = []; page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(base + (q || ""));
  await page.waitForFunction(() => window.ready === true);
  const seen = [await state(page)];
  const snap = async (tag) => {
    const file = `${OUT}/${name}-${tag}.png`;
    await page.screenshot({ path: file });
    say(`  ${name}-${tag}.png ${statSync(file).size} bytes`);
  };
  await snap("a-start");
  // Mid flip: the hero turns edge on about 0.9 s + 0.25 s in.
  await sleep(1000);
  const mid = await state(page);
  await snap("b-mid");
  await sleep(1700);
  seen.push(await state(page));
  await snap("c-next");
  await sleep(2300);
  seen.push(await state(page));
  await snap("d-later");
  await ctx.close();
  return { seen, mid, errors };
}

const vps = [{ width: 1440, height: 800 }, { width: 375, height: 700 }];
for (const vp of vps) {
  const r = await scene(`en-${vp.width}`, vp, "");
  check(r.errors.length === 0, "no page errors");
  check(r.seen[0].face === "Dubai dental clinics" &&
    r.seen[0].live === "Dubai dental clinics", "starts on phrase one");
  const faces = [...new Set(r.seen.map((s) => s.face))];
  check(faces.length >= 2, `the hero rotated: ${faces.join(" | ")}`);
  const EN = ["Dubai dental clinics", "Abu Dhabi cafes", "Sharjah studios"];
  check(r.seen.every((s) => EN.includes(s.live)),
    "live region always holds one whole phrase");
  check(r.seen[2].cells.join("") !== r.seen[0].cells.join(""),
    `board moved: ${r.seen[0].cells.join("")} -> ` +
    `${r.seen[2].cells.join("")}`);
}
const rtl = await scene("ar-1440", vps[0], "?dir=rtl");
check(rtl.errors.length === 0, "mirrored page: no page errors");
check(new Set(rtl.seen.map((s) => s.face)).size >= 2,
  "mirrored page rotates Arabic phrases whole");
const red = await scene("reduced-1440", vps[0], "", { reduced: true });
check(red.errors.length === 0, "reduced motion: no page errors");
check(red.seen.every((s) => s.xform === ""),
  "reduced motion: the hero never turned (no transform)");
check(new Set(red.seen.map((s) => s.face)).size >= 2,
  "reduced motion: phrases still change");

await browser.close(); server.close();
say(`\nspend: USD 0.00 (no fal call, no model call)`);
say(failed ? `RESULT: ${failed} check(s) failed` :
  "RESULT: every check passed");
const head = "capc-text-swap live proof, 21 December 2026 (LEDGER 4kg)\n" +
  "The real module bundled and driven in headless Chromium through the lab " +
  "page. Nothing judged (4tr).\n";
writeFileSync("docs/verification/capc-text-swap.txt",
  head + log.join("\n") + "\n");
process.exit(failed ? 1 : 0);
