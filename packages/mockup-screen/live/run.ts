// The live run: a real site capture (our own sample page, shot by
// tools/capture.mjs) played on a phone, a phone in hand and a laptop,
// posed and lit, written as MP4 and probed with ffprobe. Files go to
// lab/cap-map/web-a/cap-mockup-screen/, the proof to docs/verification.
// No model, picture or voice call: spend is nil.
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, readFileSync, statSync,
  writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { marketingClipProbe } from "@payroll/marketing-mockup-studio";
import { screenClip, screenProbe, type ScreenClipSpec } from "../src/index";
import { bundle, openPage } from "./bundle";
import { pageShoot } from "./driver";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../../..");
const out = path.join(root, "lab/cap-map/web-a/cap-mockup-screen");
const rec = process.argv[2] ?? "/tmp/capw/souq/scroll.webm";
mkdirSync(out, { recursive: true });
copyFileSync(rec, path.join(out, "site-scroll.webm"));

const sha = (f: string) => createHash("sha256").update(readFileSync(f))
  .digest("hex").slice(0, 12);
const lines: string[] = [];
const say = (l: string) => { lines.push(l); console.log(l); };
const kb = (f: string) => `${Math.round(statSync(f).size / 1024)} KB`;

const RUNS: { id: string; spec: ScreenClipSpec }[] = [
  { id: "phone", spec: { device: "device", pose: "hero", motion: "orbit",
    seconds: 5, fps: 30, name: "phone-orbit", fit: "top", end: "hold",
    speed: 0.75, settings: { mood: "studio", lightAngle: -35 } } },
  { id: "hand", spec: { device: "hand", pose: "held", motion: "drift",
    seconds: 5, fps: 30, name: "hand-drift", fit: "top", end: "hold",
    speed: 0.75, longEdge: 960, settings: { mood: "daylight" } } },
  { id: "laptop", spec: { device: "laptop", pose: "hero", motion: "push-in",
    seconds: 5, fps: 30, name: "laptop-push", fit: "contain", end: "loop",
    longEdge: 960, settings: { mood: "night", backdrop: "#10131f",
      backdrop2: "#05060b" } } },
];

/** Three stills of a clip, so the screen can be seen moving. */
function stills(file: string, id: string): string[] {
  return [0.4, 2.5, 4.6].map((t, i) => {
    const f = path.join(out, `${id}-still-${i + 1}.png`);
    const r = spawnSync("ffmpeg", ["-v", "error", "-y", "-ss", String(t),
      "-i", file, "-frames:v", "1", f]);
    if (r.status !== 0) throw new Error(String(r.stderr));
    return f;
  });
}

const { browser, page } = await openPage(await bundle());
say(`cap-mockup-screen: live proof (T11)`);
say(`run ${new Date().toISOString()}`);
say("Tool: packages/mockup-screen (screenClip), headless Chromium with "
  + "software WebGL, real ffmpeg and ffprobe.");
say("Spend: USD 0 (no model, picture or voice call).");
const src = await screenProbe(rec);
say(`Recording: tools/capture.mjs of our own sample page, phone view, ${
  src.width}x${src.height}, ${kb(rec)}, sha256 ${sha(rec)}`);
say(`Files and stills: lab/cap-map/web-a/cap-mockup-screen/`);
for (const r of RUNS) {
  const t0 = Date.now();
  const c = await screenClip(pageShoot(page, r.spec.device, r.spec.fit),
    rec, r.spec, { root: path.join(out, "orders"),
      orderId: "sample-souq-roast-2026-12-20-1a1" });
  const p = await marketingClipProbe(c.file);
  const s = stills(c.file, r.id).map(sha);
  say(`\n## ${r.id}: ${r.spec.device}, pose ${r.spec.pose}, motion ${
    r.spec.motion}, fit ${r.spec.fit}, end ${r.spec.end}`);
  say(`file ${path.relative(root, c.file)} (${kb(c.file)}, sha256 ${
    sha(c.file)})`);
  say(`probe ${p.width}x${p.height}, ${p.fps} fps, ${p.seconds.toFixed(2)} `
    + `s, ${p.codec}, audio ${p.audio}, ${c.frames} frames from ${
    c.sourceFrames} recording frames; made in ${Math.round((Date.now() - t0)
    / 1000)} s`);
  say(`stills at 0.4, 2.5, 4.6 s differ: ${new Set(s).size === 3} (${
    s.join(" ")})`);
}
await browser.close();
writeFileSync(path.join(out, "run.txt"), `${lines.join("\n")}\n`);
