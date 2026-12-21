// Live adapters for the web-a blocks that mount on a page.
import * as THREE from "three";
import { mountStack, ensureBuiltins } from "@pk/layer-stack";
import { marketingMountShader } from "@src/shader-library/src/runtime";
import { createSceneVariables }
  from "@src/shader-library/src/variables";
import { bindSceneToShader }
  from "@src/shader-library/src/variables-bind";
import { extraMountShader } from "@src/shader-extra/src/mount";
import { registerBlurLens } from "@pk/fx-blur-lens";
import { registerDistort, mountFeedback } from "@pk/fx-distort";
import { mountRelight } from "@src/depth-relight/src/mount";
import { mountParticleForm } from "@src/particle-form/src/mount";
import { solidRenderer, solidNormalise } from "@pk/sdf-solids";
import { envRenderer } from "@pk/env-scenes";
import { mountCloth } from "@pk/cloth-layer";
import { mountEvents } from "@pk/scene-events";
import { sleep, type Adapter, type Ctx } from "./ctx";

const canvasIn = (c: Ctx, w = 480, h = 320) => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  cv.style.cssText = "width:100%;height:100%";
  c.host.append(cv);
  return cv;
};

// A picture to feed a layer: a gradient with a bright disc.
const picture = (w = 320, h = 200) => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const g = cv.getContext("2d")!;
  const gr = g.createLinearGradient(0, 0, w, h);
  gr.addColorStop(0, "#2b3fff"); gr.addColorStop(1, "#f7c948");
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = "#fff"; g.beginPath(); g.arc(w / 2, h / 2, h / 4, 0, 7);
  g.fill();
  return cv;
};
const raster = (w = 160, h = 100) => {
  const g = picture(w, h).getContext("2d")!.getImageData(0, 0, w, h).data;
  const data = new Float32Array(w * h * 4);
  for (let i = 0; i < data.length; i++) data[i] = g[i]! / 255;
  return { width: w, height: h, data };
};

const layerStack: Adapter = (c) => {
  const cv = canvasIn(c);
  const layers = c.p.layers.map((l: any) => ({ id: l.id, blend: l.blend,
    opacity: l.opacity, source: l.kind === "solid" ?
      { kind: "solid", colour: l.colour } :
      { kind: "image", image: picture() } }));
  ensureBuiltins();
  const m = mountStack(cv, { width: c.p.width, height: c.p.height, layers },
    { forceStill: c.reduced });
  m.draw(0);
  if (!c.reduced) m.play();
  return { note: `mode ${m.mode}`, dispose: m.dispose };
};

const shader = (mount: any): Adapter => (c) => {
  const cv = canvasIn(c);
  const { shader: id, ...settings } = c.p;
  const m = mount(cv, id, { settings, reducedMotion: c.reduced });
  return { note: `${id}: ${m.mode ?? "mounted"}`, dispose: m.dispose };
};

const effectOnStack = (reg: () => void): Adapter => (c) => {
  const cv = canvasIn(c);
  ensureBuiltins(); reg();
  const m = mountStack(cv, { width: 480, height: 320, layers: [
    { id: "photo", source: { kind: "image", image: picture(480, 320) },
      effects: [{ id: c.p.effect, params: c.p.params }] }] },
  { forceStill: c.reduced });
  m.draw(0);
  if (!c.reduced) m.play();
  return { note: `${c.p.effect}: ${m.mode}${m.reason ? ` ${m.reason}` : ""}`,
    dispose: m.dispose };
};

const feedback: Adapter = (c) => {
  const cv = canvasIn(c, 240, 160);
  const f = mountFeedback(cv, { width: 240, height: 160,
    source: picture(240, 160), params: { decay: c.p.decay,
      zoom: c.p.zoom, rotate: c.p.rotate, inject: c.p.inject,
      colour: c.p.colour, radius: c.p.radius } });
  let live = !c.reduced, x = 0;
  const tick = () => {
    if (!live) return;
    x = (x + 4) % 240;
    f.step([{ x0: x, y0: 60, x1: x + 4, y1: 70, ...{} } as never]);
    requestAnimationFrame(tick);
  };
  if (live) requestAnimationFrame(tick); else f.step();
  return { note: `mode ${f.mode}${f.reason ? ` ${f.reason}` : ""}`,
    dispose: () => { live = false; } };
};

const relight: Adapter = (c) => {
  const cv = canvasIn(c, 320, 200);
  const img = raster(320, 200);
  const depth = { width: 320, height: 200, data: new Float32Array(320 * 200)
    .map((_, i) => ((i % 320) / 320)) };
  const m = mountRelight(cv, img, depth, { lights: [{ kind: "point",
    x: 0.5, y: 0.3, z: 0.4, colour: [1, 0.9, 0.7], intensity: 1,
    radius: 0.8 }], heightScale: c.p.heightScale, strength: c.p.strength,
  focus: c.p.focus, bump: c.p.bump, reach: c.p.reach, soft: c.p.soft } as any);
  return { note: "mounted", dispose: (m as any).dispose };
};

const particles: Adapter = async (c) => {
  const cv = canvasIn(c, 480, 200);
  const j = await (await fetch("/fx/shape.json")).json();
  const shape = { ...j, home: new Float32Array(j.home) };
  const h = mountParticleForm(cv, shape, { colour: c.p.colour, size: c.p.size,
    radius: c.p.radius, push: c.p.push, start: c.p.start, seed: c.p.seed,
    label: c.p.label, reducedMotion: c.reduced });
  return { note: "formed", dispose: (h as any).dispose };
};

const solid: Adapter = (c) => {
  const cv = canvasIn(c, 320, 320);
  const gl = cv.getContext("webgl2")!;
  const r = solidRenderer(gl);
  r.setBackdrop(picture(320, 320));
  const s = solidNormalise(c.p);
  let live = !c.reduced;
  const tick = (t: number) => {
    r.draw(c.reduced ? 0 : t / 1000, s);
    if (live) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  return { note: `${s.shape}/${s.material}`, dispose: () => { live = false; } };
};

const env: Adapter = (c) => {
  const cv = canvasIn(c, 480, 320);
  const r = envRenderer(THREE as never, cv, c.p.family, { time: c.p.time,
    accent: c.p.accent, seed: c.p.seed, rig: c.p.rig,
    finish: c.p.finish, form: c.reduced ? "still" : "desktop" });
  r.resize(480, 320, 1);
  let live = !c.reduced;
  const tick = (t: number) => {
    r.frame(t / 1000, 0.3);
    if (live) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  return { note: `${c.p.family} at ${c.p.time}`, dispose: () => {
    live = false; (r as any).dispose?.(); } };
};

const cloth: Adapter = (c) => {
  const cv = canvasIn(c, 400, 260);
  const l = mountCloth(cv, raster(160, 100), { look: "solid",
    reducedMotion: c.reduced, cloth: { cols: c.p.cols, rows: c.p.rows,
      width: 320, height: 200, pins: c.p.pins, gravity: c.p.gravity,
      slack: c.p.slack, damping: c.p.damping } });
  return { note: "mounted", dispose: (l as any).dispose };
};

const events: Adapter = async (c) => {
  const seen: Record<string, number> = {};
  const target = { setParam: (n: string, v: number) => { seen[n] = v; } };
  c.host.innerHTML = '<div id="t" style="padding:40px">Appears</div>';
  const specs = c.p.specs.map((s: any) => ({ kind: s.kind,
    duration: s.duration, threshold: 0.1,
    params: [{ param: s.param, from: s.from, to: s.to }] }));
  const m = mountEvents(c.host.firstElementChild as HTMLElement, target,
    specs, {});
  await sleep(900);
  return { note: `amount ${JSON.stringify(seen)}`, dispose: m.dispose };
};

const sceneVars: Adapter = (c) => {
  const v = createSceneVariables(c.p.variables.map((d: any) => ({
    name: d.name, kind: d.kind, min: d.min, max: d.max,
    default: d.default })));
  const cv = canvasIn(c);
  const m = marketingMountShader(cv, "curtain-aurora",
    { reducedMotion: c.reduced } as never);
  const names = c.p.variables.map((d: any) => d.name);
  const off = bindSceneToShader(v, m as never, { [names[0]]: "intensity" });
  v.set(names[0], c.p.variables[0].max);
  return { note: `values ${JSON.stringify(v.values())}`,
    dispose: () => { off(); (m as any).dispose?.(); } };
};

const FAMS = ["sky", "aurora", "water", "fabric", "vortex", "light",
  "pattern", "solid"];
export const WEB_A: Record<string, Adapter> = {
  "layer-stack": layerStack,
  ...Object.fromEntries(FAMS.map((f) => [`shader-${f}`,
    shader(marketingMountShader)])),
  "shader-extra": shader(extraMountShader),
  "blur-lens-effects": effectOnStack(registerBlurLens),
  "distort-effects": effectOnStack(registerDistort),
  "distort-feedback": feedback, "depth-relight": relight,
  "particle-form": particles, "sdf-solid": solid, "env-scene": env,
  "cloth-layer": cloth, "scene-events": events,
  "scene-variables": sceneVars,
};
