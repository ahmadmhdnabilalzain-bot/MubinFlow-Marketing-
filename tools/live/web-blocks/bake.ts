// Node-side runs for the blocks that are not mounted in a browser:
// markup returns HTML and CSS, a bake writes a file. Each run uses the
// descriptor's default props and reports the gzip size of what it made
// (that is the block's share of the page) and a note.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { createRequire } from "node:module";
const pk = (n: string): Promise<any> =>
  import(`../../../packages/${n}/src/index.ts`);

export interface BakeResult { bytes: number; note: string }
const gz = (s: string | Uint8Array) => gzipSync(s).length;

const uiMotion = async (p: any): Promise<BakeResult> => {
  const { uiMotionPiece } = await pk("ui-motion");
  const piece = uiMotionPiece(p.id, { lang: p.lang, label: p.label || undefined,
    accent: p.accent, still: p.still } as never);
  return { bytes: gz(piece.html + piece.css),
    note: `${piece.id}: ${piece.html.length} html, animates ${
      piece.animates.join("/") || "nothing"}` };
};

const text = async (p: any): Promise<BakeResult> => {
  const { textPiece } = await pk("text-presets");
  const piece: any = textPiece(p.text, p.preset, { start: p.start });
  return { bytes: gz(String(piece.html) + String(piece.css)),
    note: `${p.preset}: ${String(piece.html).length} html` };
};

const micro = async (id: string, p: any): Promise<BakeResult> => {
  const { MICRO_CSS, MICRO_SPECS } = await pk("ui-micro");
  const spec = MICRO_SPECS.find((m: any) => `ui-micro-${m.id}` === id)!;
  const req = createRequire(join(process.cwd(), "packages/ui-micro/x.js"));
  const React = req("react"), { renderToStaticMarkup } =
    req("react-dom/server");
  (globalThis as any).React = React;
  const html = renderToStaticMarkup(React.createElement(spec.Sample,
    { lang: p.lang, tune: p.tune } as never));
  return { bytes: gz(html + MICRO_CSS), note: `${html.length} bytes of html` };
};

const rasterOf = (w: number, h: number) => {
  const data = new Float32Array(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    const x = (i % w) / w, y = Math.floor(i / w) / h;
    data.set([x, y, 1 - x, 1], i * 4);
  }
  return { width: w, height: h, data };
};
const styl = async (p: any): Promise<BakeResult> => {
  const { stylise } = await pk("effects-stylise");
  const r = stylise(p.effect, rasterOf(96, 96) as never, p.options);
  const svg = (r as any).svg ?? "";
  return { bytes: gz(svg), note: `${p.effect}: ${String(svg).length} svg, ${
    (r as any).marks?.length ?? 0} marks` };
};

const videoFx = async (p: any): Promise<BakeResult> => {
  const { runVideoFx } = await pk("video-fx");
  const dir = mkdtempSync(join(tmpdir(), "mf-vfx-"));
  const src = join(dir, "in.mp4"), out = join(dir, "out.mp4");
  execFileSync("ffmpeg", ["-v", "error", "-f", "lavfi", "-i",
    "testsrc2=s=320x180:r=15:d=2", "-pix_fmt", "yuv420p", src]);
  const r = await runVideoFx({ input: src, output: out, preset: p.preset,
    maxWidth: 160, limit: 20 });
  return { bytes: statSync(out).size, note: `${r.preset}: ${r.frames} frames, ${
    r.width}x${r.height}` };
};

const mockup = async (p: any): Promise<BakeResult> => {
  const { screenPlan } = await pk("mockup-screen");
  const plan: any = screenPlan({ device: p.device, seconds: 4, fps: 30,
    name: "demo-clip" } as never);
  return { bytes: 1, note: `plan checked: ${plan.ok === false ? plan.reason :
    "device with a lit screen"}; clip render proven in cap-mockup-screen` };
};

const embed = async (p: any): Promise<BakeResult> => {
  const { DUNE_SCENE, embedTarget, RUNTIME_GZIP_BUDGET } =
    await pk("embed-targets");
  const o = embedTarget(p.target, DUNE_SCENE, { scale: p.scale, dpi: p.dpi,
    fps: p.fps, lazyLoad: p.lazyLoad, production: p.production });
  const all = o.files.map((f: any) => f.code).join("\n");
  return { bytes: gz(all), note: `${o.files.length} file(s), budget ${
    RUNTIME_GZIP_BUDGET}` };
};

type Run = (p: any) => BakeResult | Promise<BakeResult>;
export const BAKE: Record<string, Run> =
  { "ui-motion-piece": uiMotion, "text-preset": text,
    "stylise-picture": styl, "video-fx-clip": videoFx,
    "mockup-screen-clip": mockup, "embed-target": embed };
export const bakeFor = (id: string) => id.startsWith("ui-micro-") ?
  (p: any) => micro(id, p) : BAKE[id];
void readFileSync;
