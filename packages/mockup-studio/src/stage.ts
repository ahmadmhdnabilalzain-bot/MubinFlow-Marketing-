// The studio around a model: backdrop, light, shadow, camera, lens.
// One function turns settings into a picture, so a still, a video
// frame and the HTML embed are the same code.
import * as THREE from "three";
import { RoomEnvironment } from
  "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from
  "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { BokehPass } from "three/examples/jsm/postprocessing/BokehPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { marketingBuild, type Built } from "./build";
import type { MarketingSettings } from "./controls";
import type { MarketingModel, MarketingMood } from "./types";

const MOOD: Record<MarketingMood, { env: number; key: number; tint: string;
  rim: string; exposure: number }> = {
  studio: { env: 0.85, key: 2.6, tint: "#fff7ec", rim: "#dbe6ff",
    exposure: 1 },
  daylight: { env: 1.1, key: 3.4, tint: "#fff0d6", rim: "#cfe3ff",
    exposure: 1.05 },
  night: { env: 0.18, key: 1.1, tint: "#9db4ff", rim: "#5a6dff",
    exposure: 0.9 },
  stage: { env: 0.35, key: 2.2, tint: "#ffe2b0", rim: "#7f8cff",
    exposure: 0.95 },
};

export type Studio = {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  built: Built;
  model: MarketingModel;
  camera: THREE.PerspectiveCamera;
  key: THREE.DirectionalLight;
  rim: THREE.DirectionalLight;
  floor: THREE.Mesh;
  composer: EffectComposer | null;
  bokeh: BokehPass | null;
  env: THREE.Texture;
};

const num = (s: MarketingSettings, k: string) => Number(s[k]);

function gradient(a: string, b: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 4; c.height = 256;
  const x = c.getContext("2d")!;
  const g = x.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, a); g.addColorStop(1, b);
  x.fillStyle = g; x.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function marketingStudio(canvas: HTMLCanvasElement,
  model: MarketingModel, art: THREE.Texture | null): Studio {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true,
    alpha: true, preserveDrawingBuffer: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  const env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  pm.dispose();
  scene.environment = env;
  const built = marketingBuild(model, art);
  scene.add(built.root);
  const key = new THREE.DirectionalLight("#ffffff", 2);
  key.castShadow = true;
  Object.assign(key.shadow.camera, { left: -14, right: 14, top: 14,
    bottom: -14, near: 1, far: 60 });
  key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0005;
  const rim = new THREE.DirectionalLight("#ffffff", 0.8);
  scene.add(key, rim);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200),
    new THREE.ShadowMaterial({ opacity: 0.28 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
  scene.add(floor);
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 400);
  return { renderer, scene, built, model, camera, key, rim, floor,
    composer: null, bokeh: null, env };
}

function pose(st: Studio, s: MarketingSettings, aspect: number) {
  const { built, camera } = st;
  const rad = (k: string) => num(s, k) * Math.PI / 180;
  built.object.rotation.set(rad("tilt"), rad("turn"), rad("lean"), "YXZ");
  built.object.position.set(0, 0, 0);
  const fov = num(s, "perspective");
  camera.fov = fov; camera.aspect = aspect;
  const vf = fov * Math.PI / 180;
  const hf = 2 * Math.atan(Math.tan(vf / 2) * aspect);
  const fit = built.radius * 1.12 / Math.sin(Math.min(vf, hf) / 2);
  const dist = fit / num(s, "zoom");
  camera.position.set(0, 0, dist);
  camera.near = Math.max(0.1, dist - built.radius * 3);
  camera.far = dist + built.radius * 6;
  camera.updateProjectionMatrix();
  const hh = Math.tan(fov * Math.PI / 360) * dist;
  built.root.position.set(num(s, "x") * hh * aspect * 0.5,
    num(s, "y") * hh * 0.5, 0);
  built.root.updateMatrixWorld(true);
  return dist;
}

function light(st: Studio, s: MarketingSettings) {
  const m = MOOD[String(s["mood"]) as MarketingMood];
  const a = num(s, "lightAngle") * Math.PI / 180;
  const r = st.built.radius;
  const p = num(s, "lightPower");
  st.key.color.set(m.tint);
  st.key.intensity = m.key * p;
  st.key.position.set(Math.sin(a) * r * 3, r * 3.2, Math.cos(a) * r * 3);
  st.key.shadow.radius = 2 + num(s, "lightSoftness") * 10;
  st.rim.color.set(m.rim);
  st.rim.intensity = 0.9 * p;
  st.rim.position.set(-Math.sin(a) * r * 3, r * 1.5, -r * 3);
  st.scene.environmentIntensity = m.env * (0.4 + 0.6 * p);
  st.renderer.toneMappingExposure = m.exposure;
  st.floor.visible = s["shadow"] === true;
  const box = new THREE.Box3().setFromObject(st.built.root);
  st.floor.position.y = box.min.y - 0.01;
  (st.floor.material as THREE.ShadowMaterial).opacity = 0.18
    + 0.2 * p * (1 - num(s, "lightSoftness") * 0.5);
}

/** The backdrop for these settings, made again only when its colours
 * change; the one it replaces is freed. */
function backdrop(scene: THREE.Scene, s: MarketingSettings): void {
  const key = s["transparent"] === true ? ""
    : `${String(s["backdrop"])} ${String(s["backdrop2"])}`;
  if (scene.userData["backdrop"] === key) return;
  (scene.background as THREE.Texture | null)?.dispose();
  scene.userData["backdrop"] = key;
  scene.background = key === "" ? null
    : gradient(String(s["backdrop"]), String(s["backdrop2"]));
}

/** Gives back everything a studio holds on the graphics card, the
 * context included. The studio is spent after this. */
export function marketingDispose(st: Studio): void {
  (st.scene.background as THREE.Texture | null)?.dispose();
  st.scene.traverse((o) => {
    const m = o as THREE.Mesh;
    m.geometry?.dispose();
    for (const mat of [m.material].flat()) mat?.dispose();
  });
  st.env.dispose();
  st.composer?.dispose();
  st.renderer.dispose();
  st.renderer.forceContextLoss();
}

export type Paint = { width: number; height: number;
  settings: MarketingSettings };

/** Draws the settings into the canvas at the given pixel size. */
export function marketingPaint(st: Studio, p: Paint) {
  const { renderer, scene, camera } = st;
  const s = p.settings;
  renderer.setPixelRatio(1);
  renderer.setSize(p.width, p.height, false);
  const dist = pose(st, s, p.width / p.height);
  light(st, s);
  backdrop(scene, s);
  renderer.setClearColor(0x000000, 0);
  const blur = num(s, "lensBlur");
  if (blur > 0) return bokeh(st, p, dist, blur);
  renderer.render(scene, camera);
}

function bokeh(st: Studio, p: Paint, dist: number, blur: number) {
  if (!st.composer) {
    st.composer = new EffectComposer(st.renderer);
    st.composer.addPass(new RenderPass(st.scene, st.camera));
    st.bokeh = new BokehPass(st.scene, st.camera, { focus: dist,
      aperture: 0, maxblur: 0 });
    st.composer.addPass(st.bokeh);
    st.composer.addPass(new OutputPass());
  }
  st.composer.setSize(p.width, p.height);
  const u = st.bokeh!.uniforms as Record<string, { value: number }>;
  u["focus"]!.value = dist;
  u["aperture"]!.value = blur / 100 * 0.00035;
  u["maxblur"]!.value = blur / 100 * 0.02;
  st.composer.render();
}
