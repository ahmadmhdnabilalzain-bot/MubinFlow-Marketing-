// The live proof (LEDGER 4vy): the real effects and the real feedback
// engine in headless Chromium, on a dusk street scene drawn in the
// page. A shatter still, one still for each other distortion, a
// feedback clip of 3 s (90 frames at 30 fps, a pointer drawing in it)
// encoded to MP4 and probed, and a light trail. No fal, no spend.
// Run: pnpm --filter @payroll/marketing-fx-distort live
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync }
  from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bundle, openPage } from "./bundle";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  "../../..");
const out = path.join(root, "lab/cap-map/web-a/cap-fx-distort");
mkdirSync(out, { recursive: true });
const W = 960, H = 540, FPS = 30, SECS = 3;
const lines: string[] = [];
const say = (s = "") => { lines.push(s); console.log(s); };
let failed = false;
const must = (ok: boolean, what: string) => {
  say(`  ${ok ? "ok  " : "FAIL"} ${what}`);
  if (!ok) failed = true;
};
const save = (name: string, url: string) => {
  const b = Buffer.from(url.split(",")[1]!, "base64");
  writeFileSync(path.join(out, name), b);
  return b.length;
};

/** The pointer: a looping figure over the sun and the towers. */
const at = (t: number): [number, number] => [
  0.5 + 0.34 * Math.sin(t * 2.0 * Math.PI * 1.5),
  0.5 + 0.28 * Math.sin(t * 2.0 * Math.PI * 2.0 + 0.6)];
function segsAt(f: number, n: number) {
  return Array.from({ length: 2 }, (_, k) => {
    const a = at((f * 2 + k) / (n * 2)), b = at((f * 2 + k + 1) / (n * 2));
    return { x0: a[0], y0: a[1], x1: b[0], y1: b[1] };
  });
}

async function main(): Promise<void> {
  const { browser, page } = await openPage(await bundle());
  const live = <T,>(fn: string, ...a: unknown[]) => page.evaluate(
    ([f, args]) => (globalThis as unknown as { LIVE: Record<string,
      (...x: unknown[]) => unknown> }).LIVE[f as string]!(
      ...(args as unknown[])), [fn, a] as const) as Promise<T>;
  const png = (e: object[], t = 0) => live<{ mode: string; png: string }>(
    "warpPng", e, t, W, H, "dusk");
  say("cap-fx-distort live proof, 20 December 2026 (LEDGER 4vy)");
  say("Real effects through the real layer stack and the real feedback "
    + "engine, headless Chromium, software WebGL2. No fal, no model call, "
    + "no spend. Nothing judged (4tr).");
  say("The base is a dusk street scene drawn in the page (a stand-in for "
    + "a photograph, as in the layer-stack proof).");
  say();
  const src = await png([]);
  say(`source.png  ${save("source.png", src.png)} bytes`);

  say("\nStills, 960 x 540, each against the source:");
  const stills: [string, object][] = [
    ["shatter", { id: "distort-shatter", params: { centre: [0.69, 0.5],
      cells: 11, amount: 0.75, spin: 0.7, shade: 0.5 } }],
    ["swirl", { id: "distort-swirl", params: { centre: [0.69, 0.5],
      radius: 0.55, strength: 7 } }],
    ["liquify", { id: "distort-liquify", params: { amount: 0.03,
      scale: 4, speed: 1 } }],
    ["stretch", { id: "distort-stretch", params: { centre: [0.5, 0.55],
      angle: 90, amount: 3, width: 0.12 } }],
    ["polar", { id: "distort-polar", params: { amount: 1 } }],
    ["flow", { id: "distort-flow", params: { amount: 0.08, scale: 2.5,
      smear: 0.9 } }],
  ];
  for (const [name, e] of stills) {
    const r = await png([e], 1.2);
    const d = await live<number>("meanDiff", src.png, r.png);
    const bytes = save(`${name}.png`, r.png);
    must(r.mode === "webgl" && d > 3, `${name}.png ${bytes} bytes, mode `
      + `${r.mode}, differs from the source by ${d.toFixed(1)} of 255`);
    if (name === "shatter") {
      const dark = await live<number>("darkShare", r.png);
      must(dark > 0.01, `shatter cracks (clear to the black below): `
        + `${(dark * 100).toFixed(1)} percent of the frame`);
    }
  }

  say("\nFeedback clip: 3 s, 90 frames at 30 fps, 960 x 540, the dusk "
    + "scene in the loop, a pointer drawing a figure through it:");
  const tmp = mkdtempSync(path.join(tmpdir(), "fxd-"));
  const n = FPS * SECS;
  const start = await live<{ mode: string }>("start", { w: W, h: H,
    frames: n, name: "dusk", segs: [], params: { decay: 0.93, zoom: 1.015,
      rotate: 1.2, shift: 5, inject: 0.3, colour: "#ffd27a",
      radius: 0.03 } });
  must(start.mode === "webgl", `engine mode ${start.mode}`);
  const t0 = Date.now();
  let first = "", last = "", prev = "", steps = 0, moving = 0;
  for (let f = 0; f < n; f++) {
    const url = await live<string>("nextPng", segsAt(f, n));
    writeFileSync(path.join(tmp, `f${String(f).padStart(3, "0")}.png`),
      Buffer.from(url.split(",")[1]!, "base64"));
    if (f === 0) first = url;
    if (f === n - 1) last = url;
    if (prev && f % 10 === 0) {
      steps++;
      if (await live<number>("meanDiff", prev, url) > 0.2) moving++;
    }
    if (f % 10 === 0) prev = url;
  }
  const ms = Date.now() - t0;
  save("feedback-first.png", first); save("feedback-last.png", last);
  const mp4 = path.join(out, "feedback.mp4");
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate",
    String(FPS), "-i", path.join(tmp, "f%03d.png"), "-c:v", "libx264",
    "-pix_fmt", "yuv420p", "-crf", "20", mp4]);
  rmSync(tmp, { recursive: true, force: true });
  const probe = JSON.parse(execFileSync("ffprobe", ["-v", "error",
    "-count_frames", "-select_streams", "v:0", "-show_entries",
    "stream=nb_read_frames,width,height,duration", "-of", "json", mp4])
    .toString()).streams[0];
  say(`  feedback.mp4  ${probe.width} x ${probe.height}, `
    + `${probe.nb_read_frames} frames, ${probe.duration} s `
    + `(${ms} ms to render 90 frames)`);
  must(Number(probe.nb_read_frames) === n
    && Math.abs(Number(probe.duration) - SECS) < 0.05,
    "the clip is 90 frames, 3 s");
  must(await live<number>("meanDiff", first, last) > 3,
    "the last frame is not the first (the loop builds)");
  must(moving === steps, `the clip moves: ${moving} of ${steps} sampled `
    + "steps differ from the one before");
  const stab = await live<{ means: number[] }>("feedbackRun", { w: 160,
    h: 90, frames: 60, name: "dusk", segs: Array.from({ length: 60 },
      (_, f) => segsAt(f, 60)), params: { decay: 0.995, zoom: 1.1,
      rotate: 10, shift: 30, inject: 1, driftX: 0.05 } });
  const lo = Math.min(...stab.means), hi = Math.max(...stab.means);
  must(stab.means.length === 60 && lo >= 0 && hi <= 1,
    `60 frames at the harshest settings stay in 0 to 1 `
    + `(mean brightness ${lo.toFixed(3)} to ${hi.toFixed(3)})`);

  say("\nLight trail, 960 x 540, 45 frames of the pointer over the scene:");
  await live("start", { w: W, h: H, frames: 45, name: "dusk", segs: [],
    preset: "trail" });
  let trail = "";
  for (let f = 0; f < 45; f++) trail = await live<string>("nextPng",
    segsAt(f, 45));
  const d = await live<number>("meanDiff", src.png, trail);
  must(d > 1, `light-trail.png ${save("light-trail.png", trail)} bytes, `
    + `differs from the source by ${d.toFixed(1)} of 255`);
  await browser.close();
  say(`\nspend: USD 0.00 (no fal call, no model call)`);
  say(failed ? "RESULT: FAIL" : "RESULT: every check passed");
  writeFileSync(path.join(out, "run.txt"), lines.join("\n") + "\n");
  if (failed) process.exit(1);
}
main().catch((e) => { console.error(e); process.exit(1); });
