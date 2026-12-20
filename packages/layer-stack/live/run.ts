// The live proof: three layers over a photograph-like scene, rendered
// by the real stack in headless Chromium at 1280 x 720; the frame
// must differ from the source, and the same stack with WebGL off must
// still give a picture. Writes the frames and docs/verification text.
// Run: pnpm --filter @payroll/marketing-layer-stack live
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bundle, openPage } from "./bundle";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  "../../..");
const out = path.join(root, "lab/cap-map/web-a/cap-layer-stack");
mkdirSync(out, { recursive: true });

const photo = { id: "photo", source: { kind: "image", name: "dusk" } };
const glow = { id: "glow", source: { kind: "solid", colour: "#ff7a1a" },
  blend: "screen", opacity: 0.85,
  mask: { source: { kind: "image", name: "spot" },
    sizing: { fit: "none", scale: 2.6, offset: [0.18, -0.12] } } };
const headline = (id: string, extra: object) => ({ id,
  source: { kind: "text", text: "DUBAI\nدبي", size: 150, weight: 800 },
  sizing: { fit: "none", offset: [0, 0.1] }, ...extra });
const haze = headline("haze", { blend: "screen", opacity: 0.9,
  effects: [{ id: "blur", params: { radius: 28 } }] });
const crisp = headline("crisp", { opacity: 0.95 });

const frame = (layers: object[]) => ({ width: 1280, height: 720, layers });
const stack = frame([photo, glow, haze, crisp]);

async function main(): Promise<void> {
  const { browser, page } = await openPage(await bundle());
  const live = <T,>(fn: string, ...a: unknown[]) => page.evaluate(
    ([f, args]) => (globalThis as unknown as { LIVE: Record<string,
      (...x: unknown[]) => unknown> }).LIVE[f as string]!(
      ...(args as unknown[])), [fn, a] as const) as Promise<T>;
  type R = { mode: string; reason: string | null; passes: number;
    png: string };
  const save = (name: string, r: R) => {
    const buf = Buffer.from(r.png.split(",")[1]!, "base64");
    writeFileSync(path.join(out, name), buf);
    return buf.length;
  };
  const t0 = Date.now();
  const src = await live<R>("mountPng", frame([photo]));
  const gl = await live<R>("mountPng", stack);
  const ms = Date.now() - t0;
  const still = await live<R>("mountPng", stack, {}, true);
  const sizes = [save("source.png", src), save("stack.png", gl),
    save("stack-still.png", still)];
  const dGl = await live<number>("meanDiff", src.png, gl.png);
  const dSt = await live<number>("meanDiff", src.png, still.png);
  await browser.close();
  const lines = [
    "cap-layer-stack live proof, 20 December 2026 (LEDGER 4vy)",
    "Real stack, headless Chromium, software WebGL2. No fal, no model "
      + "call, no spend. Nothing judged (4tr).",
    "The base is a dusk street scene drawn in the page (a stand-in for "
      + "a photograph; fal was not used: its pre-make gate, 4tn, asks "
      + "for answers to the UI guideline files, which a layer proof "
      + "does not need).",
    "",
    "The photo with three layers over it, bottom to top, 1280 x 720:",
    "  photo   image, cover (the base)",
    "  glow    solid #ff7a1a, screen, 0.85, masked by a soft spot",
    "  haze    text DUBAI / دبي, screen, two-pass blur radius 28",
    "  crisp   text DUBAI / دبي, normal, 0.95",
    "The blur is the built-in two-pass effect (ping-pong buffers).",
    "",
    `source (photo alone):   source.png        ${sizes[0]} bytes`,
    `stack on WebGL2:        stack.png         ${sizes[1]} bytes, `
      + `mode ${gl.mode}, ${gl.passes} passes, ${ms} ms for two frames`,
    `stack without WebGL:    stack-still.png   ${sizes[2]} bytes, `
      + `mode ${still.mode}`,
    `  reason: ${still.reason}`,
    "",
    `mean channel difference from the source: WebGL2 ${dGl.toFixed(2)}`
      + ` of 255, still ${dSt.toFixed(2)} of 255`,
    `frame differs from the source: ${dGl > 3 ? "yes" : "NO"}`,
    `still fallback differs from the source: ${dSt > 1 ? "yes" : "NO"}`,
  ];
  writeFileSync(path.join(out, "run.txt"), lines.join("\n") + "\n");
  console.log(lines.join("\n"));
  if (dGl <= 3 || dSt <= 1 || gl.mode !== "webgl"
    || still.mode !== "still") process.exit(1);
}
main().catch((e) => { console.error(e); process.exit(1); });
