// Live run: a real page written by the kit, opened as a phone, then the
// address bar moves (a height-only resize). Counts canvas resizes with
// the script before the change (read from git) and after it.
// Run: node --import tsx packages/scroll-kit/live/address-bar.ts <out dir>
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { extractFrames, simpleTimeline, writeSite } from "../src";

const { chromium } = createRequire(import.meta.url)("playwright");
const out = path.resolve(process.argv[2] ?? "address-bar-run");
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
const film = path.join(out, "film.mp4");
execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i",
  "testsrc2=duration=4:size=640x360:rate=25", "-pix_fmt", "yuv420p",
  film]);
const frames = await extractFrames({ source: film,
  outDir: path.join(out, "frames-src"), fps: 12 });
if (!frames.ok) throw new Error(frames.message);
const tl = simpleTimeline(frames.value.frames.count,
  { copy: ["The film turns as you scroll", "Then it stops"] });
if (!tl.ok) throw new Error(tl.message);
const site = writeSite({ outDir: path.join(out, "site"),
  title: "Address bar run", posterAlt: "A test film frame",
  legs: [{ id: "one", frameDir: path.join(out, "frames-src"),
    manifest: frames.value, timeline: tl.value }] });
if (!site.ok) throw new Error(site.message);
const dir = path.join(out, "site");
const frameJs = fs.readFileSync(new URL("../src/runtime/frames.cjs",
  import.meta.url), "utf8");
const was = execFileSync("git", ["show",
  "HEAD:packages/scroll-kit/src/runtime/scrub.cjs"], { encoding: "utf8" });
const now = fs.readFileSync(new URL("../src/runtime/scrub.cjs",
  import.meta.url), "utf8");

const count = `(() => { const d = Object.getOwnPropertyDescriptor(
  HTMLCanvasElement.prototype, "width"); window.__w = 0;
  Object.defineProperty(HTMLCanvasElement.prototype, "width", {
    get() { return d.get.call(this); },
    set(v) { window.__w++; d.set.call(this, v); } }); })()`;

async function run(label: string, script: string) {
  fs.writeFileSync(path.join(dir, "scroll-kit.js"), script);
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 700 },
    deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  await p.addInitScript(count);
  await p.goto("file://" + path.join(dir, "index.html"));
  await p.waitForTimeout(500);
  const touch = await p.evaluate(
    () => matchMedia("(hover: none)").matches);
  await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 3));
  await p.waitForTimeout(400);
  const before = await p.evaluate(() => (window as any).__w);
  await p.screenshot({ path: path.join(out, `${label}-before.png`) });
  await p.setViewportSize({ width: 390, height: 760 });
  await p.waitForTimeout(400);
  const after = await p.evaluate(() => (window as any).__w);
  await p.screenshot({ path: path.join(out, `${label}-after.png`) });
  await p.setViewportSize({ width: 760, height: 390 });
  await p.waitForTimeout(400);
  const turned = await p.evaluate(() => (window as any).__w);
  await b.close();
  console.log(`${label}: touch=${touch} canvas resizes: after load `
    + `${before}, after address bar moves ${after}, after turning ${turned}`);
}
await run("before", `${frameJs}\n${was}`);
await run("after", `${frameJs}\n${now}`);
