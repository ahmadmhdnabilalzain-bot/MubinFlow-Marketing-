// Live proof: serve the lab page, run every effect in Chromium at two
// widths and under reduced motion, save frames and a run log.
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { findChromium } from "../../../../packages/site-look/src/chromium";

const pkg = createRequire(
  new URL("../../../../packages/site-runtime/package.json", import.meta.url));
const { build } = pkg("esbuild") as typeof import("esbuild");
const { chromium } = pkg("playwright-core") as
  typeof import("playwright-core");
type Page = import("playwright-core").Page;
const here = new URL(".", import.meta.url).pathname;
const out = `${here}out/`;
mkdirSync(out, { recursive: true });
const js = (await build({ entryPoints: [`${here}entry.ts`], bundle: true,
  write: false, format: "esm", platform: "browser", minify: true }))
  .outputFiles[0]!.text;
const html = readFileSync(`${here}index.html`, "utf8");
const srv = createServer((q, r) => {
  const isJs = q.url === "/bundle.js";
  r.writeHead(200, { "content-type": isJs ? "text/javascript"
    : "text/html" }).end(isJs ? js : html);
}).listen(0, "127.0.0.1");
await new Promise((ok) => srv.once("listening", ok));
const base = `http://127.0.0.1:${(srv.address() as { port: number }).port}`;
const exe = findChromium();
const br = await chromium.launch({
  ...(exe ? { executablePath: exe } : {}), args: ["--no-sandbox"] });
const IDS = ["en-scr", "ar-scr", "en-typ", "ar-typ"];
const log: string[] = [`run ${new Date().toISOString()}`];
let bad = 0;
const check = (ok: boolean, what: string): void => {
  log.push(`${ok ? "PASS" : "FAIL"}  ${what}`);
  if (!ok) bad++;
};
const texts = (p: Page) => p.evaluate((ids) =>
  ids.map((i) => document.getElementById(i)!.textContent), IDS);

// Mid-run: scrambled English, some Arabic words hidden whole, the
// English line only partly typed.
async function midRun(p: Page, name: string): Promise<void> {
  const m = await p.evaluate(() => ({
    en: document.getElementById("en-scr")!.textContent,
    hid: document.querySelectorAll("#ar-scr span[style*=hidden]").length,
    typed: document.querySelector("#en-typ .tc-typed")?.textContent ?? "",
  }));
  check(m.en !== "Book your dental check-up in Dubai Marina today",
    `${name}: English scrambles while running`);
  check(m.hid > 0, `${name}: Arabic words hidden whole (${m.hid})`);
  check(m.typed.length > 0 && m.typed.length < 40,
    `${name}: English typed partly (${m.typed.length} glyphs)`);
}

for (const [name, w, h, red] of [["w1440", 1440, 900, false],
  ["w375", 375, 800, false], ["reduced", 1440, 900, true]] as const) {
  const c = await br.newContext({ viewport: { width: w, height: h },
    reducedMotion: red ? "reduce" : "no-preference" });
  const p = await c.newPage();
  await p.goto(base);
  await p.waitForFunction(() => (window as never as
    { __ready?: boolean }).__ready === true);
  const before = await texts(p);
  const done = p.evaluate(() => (window as never as
    { __go: () => Promise<void> }).__go());
  const early = await texts(p);
  log.push(`-- ${name} ${w}x${h} reduced=${red}`);
  for (const ms of red ? [] : [350, 800]) {
    await p.waitForTimeout(ms === 350 ? 350 : 450);
    await p.screenshot({ path: `${out}${name}-${ms}ms.png` });
    log.push(`t~${ms}ms ${JSON.stringify(await texts(p))}`);
    if (ms === 350) await midRun(p, name);
  }
  await done;
  const after = await texts(p);
  await p.screenshot({ path: `${out}${name}-final.png` });
  log.push(`final ${JSON.stringify(after)}`);
  check(after.every((t, i) => t === before[i]), `${name}: final = source`);
  const arOk = await p.evaluate(() => !document.querySelector(
    "#ar-scr span, #ar-typ .tc-typed"));
  check(arOk, `${name}: no leftover effect nodes in Arabic lines`);
  const label = await p.evaluate(() =>
    document.getElementById("en-scr")!.hasAttribute("aria-label"));
  check(!label, `${name}: aria-label removed after settle`);
  const caret = await p.evaluate(() =>
    document.querySelectorAll(".tc-caret").length);
  check(caret === 2, `${name}: held caret on both typed lines (${caret})`);
  if (red) {
    check(early.every((t, i) => t === before[i]),
      `${name}: final text shown at once, before any frame`);
  }
  await c.close();
}
await br.close();
srv.close();
log.push(bad === 0 ? "RESULT all checks passed" : `RESULT ${bad} failed`);
writeFileSync(`${out}run.log`, log.join("\n") + "\n");
console.log(log.join("\n"));
process.exit(bad === 0 ? 0 : 1);
