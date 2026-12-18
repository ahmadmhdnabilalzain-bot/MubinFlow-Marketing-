// The live run: every cursor through the real runtime with a real mouse
// in headless Chromium, and every cursor's exported HTML on a page of
// its own. Writes pictures and live-run.md to lab/w-gap-cursors/.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { chromium, type Page } from "playwright-core";
import { bundle, chromiumFound } from "./bundle";
import { MARKETING_CURSORS } from "../src/cursors";
import { marketingExportCursor } from "../src/export";
import pairs from "../../../org/cursor-pairs.json" with { type: "json" };

if (!chromiumFound()) throw new Error("no Chromium found");
const out = path.resolve(import.meta.dirname, "../../../lab/w-gap-cursors");
const pics = path.join(out, "live");
fs.mkdirSync(pics, { recursive: true });
const W = 582, H = 770;
const ROUTE = [[0.28, 0.62], [0.4, 0.42], [0.55, 0.6], [0.66, 0.42],
  [0.7, 0.5]] as const;
const CHROME = process.env["CHROMIUM_PATH"] ?? "/opt/pw-browsers/chromium";
const sha = (b: Buffer) => crypto.createHash("sha256").update(b)
  .digest("hex").slice(0, 12);

type Pair = { cursor: string; settings?: object; content?: string[] };
const pairOf = (id: string): Pair => (pairs.pairs as Pair[])
  .find((p) => p.cursor === id) ?? { cursor: id };
const stageHtml = (p: Pair, tail: string) => `<body style="margin:0;`
  + `background:#0b0c0f"><div id=stage style="position:relative;width:${W}`
  + `px;height:${H}px;background:#16181d;color:#f4f6f8;font:600 15px `
  + `system-ui;overflow:hidden">${(p.content ?? []).join("")}</div>`
  + tail;

async function move(page: Page): Promise<void> {
  const p = ROUTE.map(([x, y]) => ({ x: x! * W, y: y! * H }));
  await page.mouse.move(p[0]!.x, p[0]!.y);
  for (const q of p.slice(1)) await page.mouse.move(q.x, q.y, { steps: 18 });
  await page.mouse.down(); await page.waitForTimeout(180);
}

async function ours(page: Page, js: string, id: string) {
  const p = pairOf(id);
  await page.setContent(stageHtml(p, `<script>${js}</script><script>`
    + `window.M=LIVE.marketingMountCursor(document.getElementById("stage"),`
    + `${JSON.stringify(id)},{settings:${JSON.stringify(p.settings ?? {})},`
    + "hints:{hardwareConcurrency:8,reducedMotion:false,"
    + "coarsePointer:false},budget:{frameMs:1e9}})</script>"));
  const clip = { x: 0, y: 0, width: W, height: H };
  const before = sha(await page.screenshot({ clip }));
  await move(page);
  const shot = await page.screenshot({ clip, type: "jpeg", quality: 72 });
  fs.writeFileSync(path.join(pics, `${id}.jpg`), shot);
  const r = await page.evaluate(`({ mode: M.mode, frames: M.frames,
    cursor: document.getElementById("stage").style.cursor })`) as
    { mode: string; frames: number; cursor: string };
  await page.mouse.up();
  await page.evaluate("M.stop()");
  return { ...r, changed: sha(shot) !== before };
}

async function exported(page: Page, id: string) {
  const p = pairOf(id);
  // Software rendering is slow, so the frame budget is off here.
  const e = await marketingExportCursor(id, { settings:
    { ...(p.settings ?? {}), budget: false } });
  await page.setContent(stageHtml(p, e.code.replace("[data-mf-cursor]",
    "#stage")));
  const clip = { x: 0, y: 0, width: W, height: H };
  const before = sha(await page.screenshot({ clip }));
  await move(page);
  const after = sha(await page.screenshot({ clip }));
  await page.mouse.up();
  return { changed: before !== after, bytes: e.bytes };
}

const js = await bundle();
const browser = await chromium.launch({ executablePath: CHROME,
  args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: W, height: H } });
const rows: string[] = [];
let bad = 0;
for (const c of MARKETING_CURSORS) {
  if (process.env["ONLY"] && c.id !== process.env["ONLY"]) continue;
  const a = await ours(page, js, c.id);
  const b = await exported(page, c.id);
  const ok = a.mode === "live" && a.frames > 3 && a.changed && b.changed;
  if (!ok) bad++;
  rows.push(`| ${c.id} | ${c.kind} | ${a.mode} | ${a.frames} | `
    + `${a.cursor || "-"} | ${a.changed ? "yes" : "NO"} | `
    + `${b.changed ? "yes" : "NO"} | ${(b.bytes / 1024).toFixed(1)} |`);
}
await browser.close();
const md = `# Live run: cursor-library

Run ${new Date().toISOString().slice(0, 10)} by \`pnpm --filter
@payroll/marketing-cursor-library live\`: each cursor mounted with the
real runtime on a ${W}x${H} stage in headless Chromium and driven by a
real mouse along one route (the same route the beat check uses); then
its HTML export placed on a page of its own and driven the same way.
"Changed" means the stage picture differs after the mouse moved.
Pictures: \`live/<id>.jpg\`.

| cursor | kind | mode | frames | native | changed | export | KB |
|---|---|---|---|---|---|---|---|
${rows.join("\n")}

${bad === 0 ? "All" : `${MARKETING_CURSORS.length - bad} of`} \
${MARKETING_CURSORS.length} cursors ran live and changed the stage.
`;
fs.writeFileSync(path.join(out, "live-run.md"), md);
console.log(md.split("\n").slice(-3).join("\n"));
if (bad) process.exitCode = 1;
