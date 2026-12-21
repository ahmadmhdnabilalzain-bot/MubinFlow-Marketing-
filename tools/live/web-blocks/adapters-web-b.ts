// Live adapters for the web-b blocks: each mounts one block as a page
// would, with the descriptor's default props.
import {
  AmbientLight, BoxGeometry, DataTexture, DirectionalLight, Mesh,
  MeshStandardMaterial, PerspectiveCamera, Scene, WebGLRenderer,
} from "three";
import { mountAlpha } from "@rt/web-b/alpha";
import { detectArEnv, mountAr } from "@rt/web-b/ar";
import { mountAtmos } from "@rt/web-b/atmos";
import { mountAudio } from "@rt/web-b/audio";
import { mountClip } from "@rt/web-b/clip";
import { mountExplode } from "@rt/web-b/explode";
import { mountFluid } from "@rt/web-b/fluid";
import { mountHls } from "@rt/web-b/hls";
import { mountKeys } from "@rt/web-b/keys";
import { loadModel } from "@rt/web-b/ktx2";
import { mountLoader } from "@rt/web-b/loader";
import { mountMsdfText } from "@rt/web-b/msdf";
import { mountPortal } from "@rt/web-b/portal";
import { buildGradedPost } from "@rt/web-b/post";
import { mountScreen } from "@rt/web-b/screen";
import { mountShatter } from "@rt/web-b/shatter";
import { mountStrands } from "@rt/web-b/strands";
import { FX, mark, sleep, type Adapter, type Ctx } from "./ctx";

const section = (c: Ctx, tall = "300vh") => {
  const s = document.createElement("section");
  s.style.cssText = `position:relative;block-size:${tall}`;
  c.host.replaceWith(s);
  s.append(c.host);
  c.host.style.position = "sticky";
  c.host.style.top = "0";
  return s;
};

// A three.js stage the page draws every frame: the block returns
// something with render(dt).
function stage(c: Ctx) {
  const canvas = document.createElement("canvas");
  c.host.append(canvas);
  const renderer = new WebGLRenderer({ canvas });
  renderer.setSize(480, 320, false);
  const scene = new Scene();
  const camera = new PerspectiveCamera(45, 480 / 320, 0.1, 80);
  camera.position.set(2.5, 1.8, 4);
  camera.lookAt(0, 0.4, 0);
  scene.add(new AmbientLight(0xffffff, 1.2), new DirectionalLight(0xffffff, 2));
  const box = new Mesh(new BoxGeometry(1, 1, 1),
    new MeshStandardMaterial({ color: 0xc9a27a }));
  box.position.y = 0.5;
  scene.add(box);
  return { canvas, renderer, scene, camera };
}

const loop = (fn: (dt: number) => void) => {
  let live = true, last = performance.now();
  const tick = () => {
    if (!live) return;
    const t = performance.now();
    fn((t - last) / 1000); last = t;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  return () => { live = false; };
};

const alpha: Adapter = (c) => {
  const b = mountAlpha(c.host, c.env, { alt: c.p.alt, section: section(c),
    sources: { poster: FX.poster, webm: FX.webm } });
  return { note: `rung ${b.rung()}`, dispose: b.dispose };
};

const ar: Adapter = async (c) => {
  const h = mountAr({ host: c.host, src: FX.glb, poster: FX.poster,
    alt: c.p.alt, lang: c.p.lang, env: c.env, arEnv: await detectArEnv(),
    scale: c.p.scale, placement: c.p.placement, settleMs: 4000,
    viewerSrc: "/fx/model-viewer.min.js" });
  const s = await h.settled;
  return { note: `state ${s}`, dispose: h.dispose };
};

const atmos: Adapter = (c) => {
  const s = stage(c);
  const a = mountAtmos(s.renderer, s.scene, s.camera, c.env, { fog: c.p.fog,
    rays: c.p.rays, ribbons: c.p.ribbons });
  if (!a) {
    return { note: "no plan: the still stays" };
  }
  s.scene.add(a.group);
  a.setSize(480, 320);
  const stop = a.plan.still ? (a.render(0), () => undefined) :
    loop((dt) => a.render(dt));
  return { note: `tier ${a.plan.tier}, still ${a.plan.still}`,
    dispose: () => { stop(); a.dispose(); } };
};

const audio: Adapter = (c) => {
  const h = mountAudio({ lang: c.p.lang, env: c.env, host: c.host,
    volume: c.p.volume, ...(c.p.bed ? { bed: c.p.bed } : {}),
    items: [{ id: "click", role: "cue",
      tone: { freq: 440, ms: 120, wave: "sine", gain: 0.2 } }] });
  const t = c.host.querySelector("button");
  return { note: `toggle ${t ? "drawn" : "absent"}, form ${h.form}`,
    dispose: h.dispose };
};

const clip: Adapter = (c) => {
  const s = section(c);
  const b = mountClip(c.host, c.env, { glbUrl: FX.clip, trigger: c.p.trigger,
    mode: c.p.mode, maxSeconds: c.p.maxSeconds, section: s,
    ...(c.p.clip ? { clip: c.p.clip } : {}) });
  return { note: `form ${b.form}`, dispose: b.dispose };
};

const explode: Adapter = (c) => {
  const s = section(c);
  const b = mountExplode(c.host, c.env, { glbUrl: FX.explode,
    outline: c.p.outline, spread: c.p.spread, stagger: c.p.stagger,
    mode: c.p.mode, section: s, ...(c.p.prefix ? { prefix: c.p.prefix } :
      {}) });
  return { note: `form ${b.form}`, dispose: b.dispose };
};

const fluid: Adapter = (c) => {
  const h = mountFluid(c.host, c.env, { sim: c.p.sim, dye: c.p.dye,
    ink: c.p.ink, base: c.p.base, force: c.p.force });
  return { note: `mode ${h.plan.mode}`, dispose: h.stop };
};

const hls: Adapter = async (c) => {
  const film = await (await fetch(`${FX.hls}hls.json`)).json();
  const h = mountHls({ host: c.host, base: `${location.origin}${FX.hls}`,
    film, env: c.env, lang: c.p.lang, bufferSeconds: c.p.bufferSeconds });
  await sleep(1500);
  return { note: `form ${h.form}, state ${h.state()}`, dispose: h.dispose };
};

const keys: Adapter = (c) => {
  const s = section(c, "200vh");
  c.host.innerHTML = '<div id="a" style="opacity:0">One</div>'
    + '<div id="b" style="opacity:0">Two</div>';
  const look = (o: number, y: number) => ({ opacity: o,
    transform: `translateY(${y}px)` });
  const stops = (t: string) => ({ target: t, stops: [
    { at: "in", look: look(0, 40) }, { at: "show", look: look(1, 0) },
    { at: "out", look: look(0, -40) }] });
  const k = mountKeys(s, c.env, { anchors: { in: 0, show: 0.5, out: 1 },
    tracks: [stops("#a"), stops("#b")] }, { range: c.p.range,
    force: c.p.force });
  return { note: `mode ${k.mode}${k.reason ? `: ${k.reason}` : ""}`,
    dispose: k.dispose };
};

const ktx2: Adapter = async (c) => {
  const s = stage(c);
  const m = await loadModel(s.renderer, FX.glb, { basisPath: "/basis/",
    fallbackUrl: FX.glb });
  s.scene.add(m.gltf.scene);
  const draw = () => s.renderer.render(s.scene, s.camera);
  const stop = c.reduced ? (draw(), () => undefined) : loop(draw);
  return { note: `via ${m.via}`, dispose: () => { stop(); m.dispose(); } };
};

const loader: Adapter = async (c) => {
  const h = mountLoader({ manifest: [{ url: "/fx/m/a.bin", bytes: 40000 },
    { url: "/fx/m/b.bin", bytes: 40000 }], lang: c.p.lang, env: c.env,
  host: c.host, capMs: c.p.capMs, arabicDigits: c.p.arabicDigits,
  storage: null });
  let seen = "";
  for (let i = 0; i < 40 && !seen; i++) {
    seen = (c.host.textContent ?? document.body.textContent ?? "").trim();
    await sleep(25);
  }
  mark(seen);
  const r = await h.done;
  return { note: `form ${h.form}, ended ${r.reason}`, dispose: h.dispose };
};

const shaper = { shape: (t: string, rtl: boolean) => {
  const g = [...t].map((ch) => ({ gid: ch.codePointAt(0)!, adv: 0.5, dx: 0,
    dy: 0 }));
  return rtl ? g.reverse() : g;
} };
const glyph = { x: 0, y: 0, w: 8, h: 8, l: 0, b: 0, r: 0.2, t: 0.2, adv: 0.5 };
const atlasFor = (text: string) => ({ version: 1, unitsPerEm: 1000, size: 40,
  range: 4, width: 64, height: 64, glyphs: { "32": { ...glyph, w: 0, h: 0 },
    ...Object.fromEntries([...text].map((ch, i) => [String(ch.codePointAt(0)),
      { ...glyph, x: (i % 4) * 8, y: Math.floor(i / 4) * 8 }])) } });

const msdf: Adapter = (c) => {
  const s = stage(c);
  const tex = new DataTexture(new Uint8Array(64 * 64 * 4).fill(200), 64, 64);
  tex.needsUpdate = true;
  const t = mountMsdfText({ atlas: atlasFor(c.p.text) as never, texture: tex,
    shaper: shaper as never, env: c.env, text: c.p.text, size: c.p.size,
    maxWidth: c.p.maxWidth, dir: c.p.dir, align: c.p.align,
    colour: c.p.colour, parent: s.scene });
  s.camera.position.set(0, 0, 8);
  s.camera.lookAt(0, 0, 0);
  const draw = () => s.renderer.render(s.scene, s.camera);
  const stop = c.reduced ? (draw(), () => undefined) : loop(draw);
  return { note: `form ${t.form}`, dispose: () => { stop(); t.dispose(); } };
};

const layerOf = (colour: number) => (T: any) => {
  const scene = new T.Scene();
  scene.add(new T.Mesh(new T.TorusKnotGeometry(2.2, 0.7, 120, 16),
    new T.MeshBasicMaterial({ color: colour })));
  const camera = new T.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 0, 10);
  return { scene, camera, resize: (w: number, h: number) => {
    camera.aspect = w / h; camera.updateProjectionMatrix(); } };
};

const portal: Adapter = (c) => {
  const s = section(c);
  const p = mountPortal(c.host, c.env, { outer: layerOf(0xff8a1f) as never,
    inner: layerOf(0xff2fb3) as never, innerColour: c.p.innerColour,
    mode: c.p.mode, width: c.p.width, height: c.p.height,
    radius: c.p.radius, section: s });
  return { note: `form ${p.form}`, dispose: p.dispose };
};

const post: Adapter = async (c) => {
  const s = stage(c);
  const g = await buildGradedPost(s.renderer, s.scene, s.camera, c.env,
    { lut: false, dither: c.p.dither, reflect: c.p.reflect, bloom: c.p.bloom,
      dof: c.p.dof }, {});
  if (!g) return { note: "no plan: the still stays" };
  g.setSize(480, 320);
  const stop = c.reduced ? (g.render(0), () => undefined) :
    loop((dt) => g.render(dt));
  return { note: `tier ${g.plan.tier}`,
    dispose: () => { stop(); g.dispose(); } };
};

const screen: Adapter = (c) => {
  const b = mountScreen(c.host, c.env, { glbUrl: FX.phone, screen: "Screen",
    video: FX.mp4, videoPhone: FX.mp4, poster: FX.poster, sway: c.p.sway });
  return { note: `form ${b.form}`, dispose: b.dispose };
};

const shatter: Adapter = (c) => {
  const s = section(c);
  const b = mountShatter(c.host, c.env, { glbUrl: FX.shatter,
    shards: c.p.shards, mode: c.p.mode, section: s });
  return { note: `form ${b.form}`, dispose: b.dispose };
};

const strands: Adapter = (c) => {
  const h = mountStrands(c.host, c.env, { count: c.p.count,
    points: c.p.points, length: c.p.length, width: c.p.width,
    root: c.p.root, tip: c.p.tip, seed: c.p.seed });
  if (!h) return { note: "no plan: the still stays" };
  return { note: `form ${h.form}, ${h.plan.count} strands`,
    dispose: h.dispose };
};

export const WEB_B: Record<string, Adapter> = {
  "alpha-loop": alpha, "ar-viewer": ar, "atmos-hero": atmos,
  "audio-bed": audio, "clip-scrub": clip, "explode-product": explode,
  "fluid-ink": fluid, "hls-film": hls, "keys-scroll": keys,
  "ktx2-model": ktx2, "loader-intro": loader, "msdf-text": msdf,
  "portal-scene": portal, "post-grade": post, "screen-device": screen,
  "shatter-shards": shatter, "strands-hair": strands,
};
