// The live run (spend about USD 0.06): one UAE souq photo, depth from
// the real fal call (nano_banana_3 metric_depth, through planFalOp and
// runFalOp), then lit at three angles and moved by the pointer in
// headless Chromium (software WebGL2). Writes under lab/cap-map/web-a.
// Run: NODE_USE_ENV_PROXY=1 NODE_EXTRA_CA_CERTS=<bundle> pnpm live
import type { Page } from "playwright-core";
import { runFalOp } from "@payroll/marketing-media-gen";
import { bundle, openPage } from "./bundle";
import { greyOf, greyPng, jpegUri, rasterOf } from "./media";
import { falDepthModel, planDepthOp } from "../src/depth-fal";
import { estimateDepth, standInDepth } from "../src/depth";
import { renderScene } from "../src/scene";
import type { DepthMap, Light, MarketingRaster } from "../src/types";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../../..");
const out = path.join(root, "lab/cap-map/web-a/cap-depth-relight");
const PHOTO = path.join(root, "lab/cap-map/video-a/portrait.png");
const W = 800, H = 450;
const sha = (f: string) => createHash("sha256")
  .update(readFileSync(path.join(out, f))).digest("hex");
const bytes = (url: string) =>
  Buffer.from(url.slice(url.indexOf(",") + 1), "base64");
const call = <T,>(page: Page, fn: string, args: unknown[]) =>
  page.evaluate(([f, a]) => (globalThis as unknown as { LIVE: Record<
    string, (...x: unknown[]) => unknown> }).LIVE[f as string]!(
    ...(a as unknown[])), [fn, args] as const) as Promise<T>;

const http = async (r: any) => {
  const res = await fetch(r.url, { method: r.method, headers: r.headers,
    body: r.bytes ?? r.body } as any);
  const h: Record<string, string> = {};
  res.headers.forEach((v, k) => { h[k.toLowerCase()] = v; });
  return { status: res.status, headers: h,
    body: new Uint8Array(await res.arrayBuffer()) };
};
const ctx: any = { planId: "cap-depth-relight-1", client: "cap-map",
  key: "proxy-injected", http, timeoutMs: 600000, filmDelivery: "uri",
  sleep: (ms: number) => new Promise((r) => setTimeout(r, ms)),
  ceilings: {}, references: [],
  checklist: ["docs/standards/ui-bans.md", "docs/standards/ui-bans-2.md",
    "docs/standards/ui-bans-3.md"] };

const point = (x: number, y: number, z: number): Light => ({ kind: "point",
  x, y, z, colour: [1, 0.93, 0.8], intensity: 1.1, radius: 0.55 });
const window_: Light = { kind: "window", angle: 200, elevation: 32,
  colour: [0.85, 0.92, 1], intensity: 0.9, cols: 3, rows: 2, bar: 0.14 };
const ANGLES = [
  { name: "left", lights: [point(0.08, 0.35, 0.2)] },
  { name: "top", lights: [point(0.5, -0.1, 0.3)] },
  { name: "right", lights: [point(0.92, 0.35, 0.2)] },
  { name: "window", lights: [window_] },
];
const SET = { ambient: 0.22, strength: 0.05, focus: 0.45,
  heightScale: 0.14, bump: 1.6, reach: 0.4 };

async function falDepth(photo: ReturnType<typeof rasterOf>) {
  const imageUrl = jpegUri(PHOTO, 1024);
  const op: any = planDepthOp({ imageUrl });
  if (op.ok === false) throw new Error(op.message);
  let sent: any = null;
  const model = falDepthModel({ imageUrl,
    send: async (o) => (sent = await runFalOp(ctx, o)) as never,
    decode: async (b) => {
      writeFileSync(path.join(out, "fal-depth.png"), b);
      return greyOf(b, photo.width, photo.height);
    } });
  const stand = await estimateDepth(photo, standInDepth);
  if (!stand.ok) throw new Error(stand.message);
  const raw = await estimateDepth(photo, model);
  if (!raw.ok) throw new Error(raw.message);
  // metric depth is far = bright; the stand-in says low is near, so
  // the sign of their correlation decides the flip
  let dot = 0;
  for (let i = 0; i < raw.depth.data.length; i++)
    dot += (raw.depth.data[i]! - 0.5) * (stand.depth.data[i]! - 0.5);
  const flip = dot < 0;
  const real = flip ? (await estimateDepth(photo, model, { invert: true }))
    : raw;
  if (!real.ok) throw new Error(real.message);
  return { depth: real.depth, stand: stand.depth, flip, dot, op, sent };
}

const meanDiff = (a: ArrayLike<number>, b: ArrayLike<number>, k = 1) => {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += Math.abs(a[i]! - b[i]!);
  return s / a.length / k;
};

async function stillsOf(page: Page) {
  const px: Record<string, number[]> = {};
  for (const a of ANGLES) {
    const url = await call<string>(page, "shot",
      [{ x: 0, y: 0 }, a.lights, "image/png"]);
    writeFileSync(path.join(out, `lit-${a.name}.png`), bytes(url));
    px[a.name] = await call<number[]>(page, "pixels", []);
  }
  return px;
}

async function sweep(page: Page): Promise<number[][]> {
  const tmp = path.join(out, ".frames"), N = 48, ends: number[][] = [];
  mkdirSync(tmp, { recursive: true });
  for (let i = 0; i < N; i++) {
    const x = Math.sin((i / N) * Math.PI * 2 - Math.PI / 2);
    writeFileSync(path.join(tmp, `${String(i).padStart(3, "0")}.jpg`),
      bytes(await call<string>(page, "shot",
        [{ x, y: 0.3 * x }, ANGLES[0]!.lights, "image/jpeg"])));
    if (i === 0 || i === N / 2)
      ends.push(await call<number[]>(page, "pixels", []));
  }
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", "24",
    "-i", path.join(tmp, "%03d.jpg"), "-c:v", "libx264", "-pix_fmt",
    "yuv420p", "-crf", "20", "-movflags", "+faststart",
    path.join(out, "parallax-left-light.mp4")]);
  execFileSync("rm", ["-rf", tmp]);
  return ends;
}

/** The shader against the CPU reference, small, on the real photo. */
async function parity(page: Page, photo: MarketingRaster, d: DepthMap) {
  const w = 192, h = 108, p = { x: 0.5, y: -0.3 };
  const small = <T,>(src: { width: number; data: Float32Array },
    ch: number): Float32Array => {
    const o = new Float32Array(w * h * ch);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++)
      for (let c = 0; c < ch; c++)
        o[(y * w + x) * ch + c] = src.data[(Math.floor((y + 0.5) / h
          * (src as any).height) * src.width + Math.floor((x + 0.5) / w
          * src.width)) * ch + c]!;
    return o;
  };
  const sp = { width: w, height: h, data: small(photo, 4) };
  const sd = { width: w, height: h, data: small(d, 1) };
  const lights = ANGLES[0]!.lights;
  const cpu = renderScene(sp, sd, { ...SET, lights, pointer: p });
  const gl = await call<number[]>(page, "frame", [Array.from(sp.data),
    Array.from(sd.data), p, lights, SET, w, h]);
  return meanDiff(gl, Array.from(cpu.data).map((v) => v * 255), 255);
}

async function main() {
  mkdirSync(out, { recursive: true });
  const photo = rasterOf(PHOTO, W, H);
  const fal = await falDepth(photo);
  writeFileSync(path.join(out, "depth-used.png"), greyPng(fal.depth));
  writeFileSync(path.join(out, "depth-stand-in.png"), greyPng(fal.stand));
  const { browser, page } = await openPage(await bundle());
  const mode = await call<string>(page, "open", [Array.from(photo.data),
    Array.from(fal.depth.data), { x: 0, y: 0 }, ANGLES[0]!.lights, SET,
    W, H]);
  const px = await stillsOf(page), ends = await sweep(page);
  const names = ANGLES.map((a) => a.name);
  const pairs = names.flatMap((a, i) => names.slice(i + 1).map((b) =>
    ({ pair: `${a}/${b}`, diff: meanDiff(px[a]!, px[b]!, 255) })));
  const par = await parity(page, photo, fal.depth);
  await browser.close();
  const files = ["lit-left.png", "lit-top.png", "lit-right.png",
    "lit-window.png", "parallax-left-light.mp4", "fal-depth.png",
    "depth-used.png", "depth-stand-in.png"];
  const row = { stamp: new Date().toISOString(), mode, size: [W, H],
    depth: { flippedToNearBright: fal.flip, correlation: fal.dot },
    fal: { endpoint: fal.op.endpoint, task: fal.op.body.task,
      usdMillionths: fal.op.cost, id: fal.sent?.id },
    litPairDiffs: pairs, parallaxEndsDiff: meanDiff(ends[0]!, ends[1]!, 255),
    shaderVsCpuMeanDiff: par,
    files: files.map((f) => ({ f, sha256: sha(f) })) };
  writeFileSync(path.join(out, "run.json"), JSON.stringify(row, null, 1)
    + "\n");
  console.log(JSON.stringify(row, null, 1));
}
main().catch((e) => { console.error(e); process.exit(1); });
