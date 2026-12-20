// Page script for the web-b atmos browser test. Every stage is built
// with the real `mountAtmos`: a flat wall (fog maths against the CPU),
// a sky with a sun (shafts), a dark field (ribbons) and a skyline at
// two tiers (frame time and the pictures). Numbers come back as plain
// objects.
import {
  BoxGeometry, Color, Mesh, MeshBasicMaterial, PerspectiveCamera,
  PlaneGeometry, Scene, Vector3, WebGLRenderer,
} from "three";
import {
  fogAmount, fogOptions, mountAtmos, type Atmos, type AtmosWant,
} from "../src/web-b/atmos";
import type { Env } from "../src/capabilities";

const DESK: Env = { reducedMotion: false, coarsePointer: false,
  saveData: false, webgl: true, lowMemory: false, width: 1024, dpr: 1 };
const PHONE: Env = { ...DESK, coarsePointer: true, width: 390 };
const mat = (c: string) => new MeshBasicMaterial({ color: new Color(c),
  toneMapped: false });

interface Stage {
  atmos: Atmos; renderer: WebGLRenderer; scene: Scene;
  camera: PerspectiveCamera; w: number; h: number;
  sceneRenders: () => number; read: () => Uint8Array;
}

function stage(w: number, h: number, env: Env, want: AtmosWant,
  fill: (s: Scene, cam: PerspectiveCamera) => void,
  light?: Vector3): Stage {
  const canvas = document.createElement("canvas");
  document.body.appendChild(canvas);
  const renderer = new WebGLRenderer({ canvas, preserveDrawingBuffer: true });
  renderer.setSize(w, h, false);
  const scene = new Scene(), camera = new PerspectiveCamera(45, w / h, 0.1, 80);
  fill(scene, camera);
  camera.updateProjectionMatrix();
  const atmos = mountAtmos(renderer, scene, camera, env, want,
    { ...(light ? { light } : {}), syncTiming: true })!;
  scene.add(atmos.group);
  atmos.setSize(w, h);
  let n = 0;
  const draw = renderer.render.bind(renderer);
  renderer.render = (s: Scene, c: PerspectiveCamera) => {
    if (s === scene) n++;
    draw(s, c);
  };
  const read = () => {
    const gl = renderer.getContext(), buf = new Uint8Array(w * h * 4);
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, buf);
    return buf;
  };
  return { atmos, renderer, scene, camera, w, h, read,
    sceneRenders: () => n };
}

const px = (b: Uint8Array, w: number, h: number, x: number, y: number) => {
  const i = ((h - 1 - y) * w + x) * 4;
  return [b[i]!, b[i + 1]!, b[i + 2]!];
};
const mean = (b: Uint8Array, w: number, h: number, x0: number, y0: number,
  x1: number, y1: number) => {
  let s = 0, n = 0;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const p = px(b, w, h, x, y); s += p[0]! + p[1]! + p[2]!; n += 3;
  }
  return s / n;
};
const hash = (b: Uint8Array) => {
  let a = 0;
  for (let i = 0; i < b.length; i++) a = (a * 31 + b[i]!) >>> 0;
  return a;
};
const srgb = (l: number) => Math.round(255 * (l <= 0.0031308 ? l * 12.92 :
  1.055 * Math.pow(l, 1 / 2.4) - 0.055));
const lin = (v: number) => v <= 0.04045 ? v / 12.92 :
  Math.pow((v + 0.055) / 1.055, 2.4);

const wall = (s: Scene, cam: PerspectiveCamera) => {
  cam.position.set(0, 2, 0); cam.lookAt(0, 1, -10);
  const m = new Mesh(new PlaneGeometry(80, 80), mat("#808080"));
  m.position.set(0, 0, -10); s.add(m);
};
const SKY = "#ffd9a0";
const skyAndBlock = (backWall: boolean) =>
  (s: Scene, cam: PerspectiveCamera) => {
    cam.position.set(0, 1, 6); cam.lookAt(0, 2.5, -30);
    s.background = new Color(SKY);
    const b = new Mesh(new BoxGeometry(1.6, 3, 1.6), mat("#101018"));
    b.position.set(0, 1.5, -6); s.add(b);
    if (backWall) {
      const w = new Mesh(new PlaneGeometry(200, 200), mat("#303040"));
      w.position.set(0, 0, -40); s.add(w);
    }
  };
const field = (s: Scene, cam: PerspectiveCamera) => {
  cam.position.set(0, 1.6, 9); cam.lookAt(0, 1.8, 0);
  s.background = new Color("#10141c");
};
const skyline = (s: Scene, cam: PerspectiveCamera) => {
  cam.position.set(0, 1.4, 12); cam.lookAt(0, 3, -20);
  s.background = new Color("#f2c58a");
  const g = new Mesh(new PlaneGeometry(200, 200), mat("#b8935f"));
  g.rotation.x = -Math.PI / 2; s.add(g);
  const tower = (x: number, z: number, h: number, c: string) => {
    const m = new Mesh(new BoxGeometry(2.2, h, 2.2), mat(c));
    m.position.set(x, h / 2, z); s.add(m);
  };
  [[-7, -14, 9], [-3, -26, 14], [2, -18, 7], [6, -30, 18], [9, -12, 5],
    [-10, -34, 11]].forEach(([x, z, h], i) =>
    tower(x!, z!, h!, i % 2 ? "#3b3f4c" : "#2c303b"));
};

const FOG = fogOptions({ density: 0.08, falloff: 0.35, base: 0,
  colour: [0.62, 0.5, 0.38] });
const NOFOG = { density: 0 };
const SUN = new Vector3(0, 9, -60);

const API = {
  async fogFlat(on: boolean) {
    const s = stage(64, 64, DESK, { fog: on ? FOG : NOFOG }, wall);
    s.atmos.render();
    const out = px(s.read(), 64, 64, 32, 32);
    const dir = new Vector3(0, -1, -10).normalize();
    const dist = 10 / Math.abs(dir.z);
    const f = on ? fogAmount(2, dir.y, dist, FOG) : 0;
    const base = lin(128 / 255);
    const cpu = [0, 1, 2].map((k) => srgb(base * (1 - f) + FOG.colour[k]! * f));
    s.renderer.dispose();
    return { out, cpu, f };
  },
  async shafts(env: "desk" | "phone", rays: boolean, wallBehind: boolean) {
    const W = 256, H = 160, e = env === "phone" ? PHONE : DESK;
    const s = stage(W, H, e, { fog: NOFOG, ...(rays ? { rays: true } : {}) },
      skyAndBlock(wallBehind), SUN);
    s.atmos.render();
    const b = s.read();
    const out = { plan: { rays: s.atmos.plan.rays !== null,
      dropped: s.atmos.plan.dropped },
    all: mean(b, W, H, 0, 0, W, H),
    nearSun: mean(b, W, H, 96, 0, 160, 50),
    corner: mean(b, W, H, 0, 110, 50, H) };
    s.renderer.dispose();
    return out;
  },
  async ribbons(still: boolean, tier: "desk" | "phone") {
    const W = 320, H = 200;
    const e = { ...(tier === "phone" ? PHONE : DESK), reducedMotion: still };
    const s = stage(W, H, e, { ribbons: { count: 5, opacity: 0.7 } }, field);
    const bg = [0x10, 0x14, 0x1c];
    const covered = (b: Uint8Array) => {
      let n = 0;
      for (let i = 0; i < b.length; i += 4) {
        const d = Math.abs(b[i]! - bg[0]!) + Math.abs(b[i + 1]! - bg[1]!) +
          Math.abs(b[i + 2]! - bg[2]!);
        if (d > 24) n++;
      }
      return n;
    };
    s.atmos.render(0);
    const a = s.read(), t0 = s.atmos.time();
    s.atmos.render(2); s.atmos.render(1);
    const b = s.read(), t1 = s.atmos.time();
    const out = { coverageA: covered(a), coverageB: covered(b),
      hashA: hash(a), hashB: hash(b), t0, t1,
      count: s.atmos.plan.ribbons!.count };
    s.renderer.dispose();
    return out;
  },
  async renders(want: AtmosWant) {
    const s = stage(96, 64, DESK, want, skyline, SUN);
    s.atmos.render(); s.atmos.render();
    const n = s.sceneRenders();
    s.renderer.dispose();
    return n;
  },
  async tier(tier: "desk" | "phone", frames: number) {
    const W = 480, H = 300, e = tier === "phone" ? PHONE : DESK;
    const s = stage(W, H, e, { fog: FOG, rays: true,
      ribbons: true }, skyline, SUN);
    for (let i = 0; i < 3; i++) s.atmos.render();
    s.atmos.meter.reset();
    for (let i = 0; i < frames; i++) s.atmos.render(1 / 60);
    const p = s.atmos.plan;
    const out = { report: s.atmos.meter.report(),
      plan: { tier: p.tier, rays: p.rays?.samples ?? null,
        ribbons: p.ribbons!.count, segments: p.ribbons!.segments,
        dropped: p.dropped },
      png: s.renderer.domElement.toDataURL("image/png") };
    s.renderer.dispose();
    return out;
  },
  async png(want: AtmosWant, env: "desk" | "phone") {
    const e = env === "phone" ? PHONE : DESK;
    const s = stage(480, 300, e, want, skyline, SUN);
    s.atmos.setTime(4); s.atmos.render(0);
    const out = s.renderer.domElement.toDataURL("image/png");
    s.renderer.dispose();
    return out;
  },
};
(window as unknown as { __wa: typeof API }).__wa = API;
