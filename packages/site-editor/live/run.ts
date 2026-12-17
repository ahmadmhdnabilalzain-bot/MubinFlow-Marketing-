// Live run: opens the editor for three presets, changes settings,
// exports, and files pictures at 390 and 1440 plus a log in
// lab/w-editor/. Run: `pnpm --filter @payroll/marketing-site-editor
// exec tsx live/run.ts`
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { AddressInfo } from "node:net";
import { chromiumPath } from "@payroll/marketing-site-shaders";
import { marketingEditorServe } from "../src/server";

const OUT = path.resolve(import.meta.dirname, "../../../lab/w-editor");
const exe = chromiumPath();
if (!exe) throw new Error("no Chromium found");
mkdirSync(OUT, { recursive: true });
const server = await marketingEditorServe(0);
const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
const { chromium } = await import("playwright-core");
const browser = await chromium.launch({ executablePath: exe,
  args: ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader"] });

type Edit = { id: string; value: string | number };
const RUNS: { preset: string; lang: string; edits: Edit[] }[] = [
  { preset: "orb", lang: "en", edits: [{ id: "c-colour1",
    value: "#ff5a1f" }, { id: "c-pointerX", value: 0.9 }] },
  { preset: "beams", lang: "ar", edits: [{ id: "c-colour2",
    value: "#18d4a0" }, { id: "c-scrollRate", value: 1.6 },
  { id: "c-time", value: 40 }] },
  { preset: "gallery", lang: "en", edits: [{ id: "c-colour1",
    value: "#e8452c" }, { id: "c-scrollRate", value: 1.2 }] },
];

const log: unknown[] = [];
for (const r of RUNS) for (const [w, h] of [[390, 844], [1440, 900]]) {
  const page = await browser.newPage({ viewport: { width: w!, height: h! } });
  await page.goto(`${base}/?preset=${r.preset}&lang=${r.lang}`);
  await page.waitForSelector("body[data-ready='1']", { timeout: 30_000 });
  await page.locator("#c-paused").check();
  await page.screenshot({ path: `${OUT}/${r.preset}-${w}-before.png`,
    fullPage: w === 390 });
  for (const e of r.edits) await page.locator(`#${e.id}`).evaluate(
    (el, v) => { (el as HTMLInputElement).value = String(v);
      el.dispatchEvent(new Event("input")); }, e.value);
  await page.screenshot({ path: `${OUT}/${r.preset}-${w}-after.png`,
    fullPage: w === 390 });
  await page.locator("#export").click();
  await page.waitForFunction(() => (document.getElementById("code") as
    HTMLTextAreaElement).value);
  const code = await page.locator("#code").inputValue();
  if (w === 1440) writeFileSync(`${OUT}/${r.preset}-export.html`, code);
  const test = await browser.newPage({ viewport: { width: w!, height: 500 } });
  await test.setContent(`<body style="margin:0;height:500px">`
    + `<div style="height:500px">${code}</div></body>`);
  await test.waitForTimeout(800);
  const fx = await test.locator(".mf-fx").getAttribute("data-fx");
  log.push({ preset: r.preset, lang: r.lang, width: w, edits: r.edits,
    exportBytes: code.length, exportedRuns: fx,
    status: await page.locator("#bytes").innerText() });
  await test.close(); await page.close();
}
writeFileSync(`${OUT}/run-log.json`, JSON.stringify({
  date: new Date().toISOString().slice(0, 10), runs: log }, null, 2));
await browser.close(); server.close();
console.log(JSON.stringify(log, null, 1));
