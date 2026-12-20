// Browser side of the scene-variables proof: the real runtime mounts a
// shader; named variables and variants drive it; a clock and a level
// reader (a stand-in analyser) move it. Nothing here draws by itself.
import { marketingMountShader } from "../src/runtime";
import { createSceneVariables } from "../src/variables";
import { bindSceneToShader, bindClock, bindAudio }
  from "../src/variables-bind";

const ID = "curtain-aurora";
const vars = createSceneVariables([
  { name: "glow", kind: "number", min: 0, max: 1.5, default: 1 },
  { name: "tint", kind: "colour", default: "#1f6f5c" },
  { name: "drift", kind: "number", min: 0, max: 2, default: 1 },
], {
  dawn: { glow: 0.6, tint: "#e8a35c", drift: 0.5 },
  dusk: { glow: 1.1, tint: "#7a3f9e", drift: 1 },
  night: { glow: 1.5, tint: "#1c8f7a", drift: 1.75 },
});

const grab = (c: HTMLCanvasElement) => {
  const k = document.createElement("canvas");
  k.width = c.width; k.height = c.height;
  k.getContext("2d")!.drawImage(c, 0, 0);
  return k.toDataURL("image/png");
};
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const mean = (c: HTMLCanvasElement) => {
  const k = document.createElement("canvas");
  k.width = c.width; k.height = c.height;
  const x = k.getContext("2d")!; x.drawImage(c, 0, 0);
  const d = x.getImageData(0, 0, k.width, k.height).data;
  let r = 0, g = 0, b = 0;
  for (let i = 0; i < d.length; i += 4) { r += d[i]!; g += d[i + 1]!;
    b += d[i + 2]!; }
  const n = d.length / 4;
  return [r / n, g / n, b / n].map((v) => Math.round(v * 10) / 10);
};

async function run() {
  const c = document.createElement("canvas");
  c.style.width = "640px"; c.style.height = "360px";
  document.body.appendChild(c);
  const m = marketingMountShader(c, ID, { settings:
    { budget: false, paused: true, time: 4 } });
  const map = { glow: "intensity", tint: "colour2", drift: "speed" };
  const base = { budget: false, paused: true, time: 4 };
  const off = bindSceneToShader(vars, { update: (s) =>
    m.update({ ...base, ...(s as object) }) }, map);
  const out: Record<string, unknown> = { manifest: vars.manifest() };
  const shots: Record<string, string> = {};
  const means: Record<string, number[]> = {};
  for (const v of ["dawn", "dusk", "night"]) {
    vars.setVariant(v); await wait(250);
    shots[v] = grab(c); means[v] = mean(c);
  }
  out["means"] = means; out["mode"] = m.mode;
  const changes: string[] = [];
  vars.onChange("*", (ch) => changes.push(`${ch.name}=${ch.value}`));
  let tick: (now: number) => void = () => undefined;
  const sched = (f: (n: number) => void) => { tick = f; return () => {}; };
  bindClock(vars, "glow", (s) => 0.75 + 0.75 * Math.sin(s), sched);
  const clock: number[] = [];
  for (let i = 0; i < 6; i++) { tick(i * 500); await wait(60);
    clock.push(Math.round(Number(vars.get("glow")) * 1000) / 1000); }
  out["clock"] = clock;
  const level = { frequencyBinCount: 8, getByteFrequencyData:
    (b: Uint8Array) => b.fill(128) };
  bindAudio(vars, "drift", level, sched); tick(0);
  out["audioDrift"] = vars.get("drift"); out["changes"] = changes;
  off(); m.stop();
  return { out, shots };
}
Object.assign(globalThis, { VARS_PROOF: run });
