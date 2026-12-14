// The live scene: loaded by dynamic import after first paint.
import {
  ACESFilmicToneMapping, NeutralToneMapping, PerspectiveCamera,
  PMREMGenerator, WebGLRenderer, SRGBColorSpace, Vector2,
} from "three";
import { RoomEnvironment }
  from "three/examples/jsm/environments/RoomEnvironment.js";
import { palette } from "./palette.js";
import { loadScreen, namePlate } from "./faces.js";
import { panel, shadow, pool, dust, stage } from "./hall.js";
import { createRig } from "./rig.js";
import { PRODUCTS } from "../../content/products.js";
import { en } from "../../content/en.js";
import { ar } from "../../content/ar.js";

const LIVE_SIZE = { marketing: [4.8, 3.2], insurance: [6.4, 2.222] };
const SOON = { w: 3.6, h: 2.5 };

export async function mountScene({ canvas, tier, rtl, getProgress }) {
  const t = rtl ? ar : en;
  const pal = palette();
  const renderer = new WebGLRenderer({ canvas, antialias: tier === "high",
    powerPreference: "high-performance" });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NeutralToneMapping;
  const dpr = Math.min(devicePixelRatio, tier === "high" ? 2 : 1.25);
  renderer.setPixelRatio(dpr);
  const scene = stage(pal);
  const pm = new PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.32;
  await document.fonts.load(rtl ? '600 64px "IBM Plex Sans Arabic"'
    : '800 64px "Montserrat Variable"');
  const made = await place(scene, renderer, { t, rtl, pal });
  const motes = dust(pal, tier === "high" ? 420 : 160);
  scene.add(motes);
  const camera = new PerspectiveCamera(38, 1, 0.1, 160);
  const rig = createRig(camera, { rtl });
  const state = await loop({ renderer, scene, camera, rig, motes, getProgress,
    size: new Vector2(), canvas });
  const free = () => dispose(renderer, scene, made, pm);
  return { setActive: state.setActive, dispose: free };
}

async function place(scene, renderer, { t, rtl, pal }) {
  const made = [];
  let k = 0;
  for (const p of PRODUCTS) {
    const live = p.live;
    const [w, h] = live ? LIVE_SIZE[p.id] : [SOON.w, SOON.h];
    const tex = live ? await loadScreen(p.screen, renderer)
      : namePlate({ name: t.sectors[p.id].name, mark: t.ui.soon, rtl, pal });
    const g = panel({ w, h, tex, live, pal });
    const at = spot(p, k);
    g.position.x = at.x; g.position.z = at.z; g.rotation.y = at.ry;
    const sh = shadow(w);
    sh.position.set(at.x, 0.01, at.z);
    scene.add(g, sh);
    if (live) {
      const pl = pool(w, pal.mark);
      pl.position.set(at.x, 0.012, at.z + 3);
      scene.add(pl);
    }
    if (!live) k++;
    made.push(g, tex);
  }
  return made;
}

function spot(p, k) {
  if (p.id === "marketing") return { x: -1.4, z: 0, ry: 0.22 };
  if (p.id === "insurance") return { x: 3.4, z: -16, ry: -0.39 };
  const side = k % 2 === 0 ? -1 : 1;
  return { x: side * 4, z: -30 - k * 7, ry: -side * 0.3 };
}

async function loop(ctx) {
  const { renderer, scene, camera, rig, motes, getProgress, canvas } = ctx;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (fine) {
    addEventListener("pointermove", (e) => {
      pointer.tx = e.clientX / innerWidth - 0.5;
      pointer.ty = 0.5 - e.clientY / innerHeight;
    }, { passive: true });
  }
  const fit = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    rig.resize(w, h);
  };
  new ResizeObserver(fit).observe(canvas);
  fit();
  let shown = getProgress() * 3;
  let last = performance.now();
  let active = true;
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const k = 1 - Math.exp(-7 * dt);
    shown += (getProgress() * 3 - shown) * k;
    pointer.x += (pointer.tx - pointer.x) * k;
    pointer.y += (pointer.ty - pointer.y) * k;
    motes.position.y = Math.sin(now / 4000) * 0.12;
    rig.update(shown, pointer);
    renderer.render(scene, camera);
  };
  const run = () => renderer.setAnimationLoop(active && !document.hidden
    ? frame : null);
  document.addEventListener("visibilitychange", () => {
    last = performance.now(); run();
  });
  run();
  frame(performance.now());
  return { setActive(on) { active = on; last = performance.now(); run(); } };
}

function dispose(renderer, scene, made, pm) {
  scene.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) [].concat(o.material).forEach((m) => m.dispose());
  });
  made.forEach((m) => m.dispose && m.dispose());
  pm.dispose();
  renderer.dispose();
}
