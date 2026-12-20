// The hero scene: a brass lantern, a copper band and a cream block on a
// teal floor. Built from primitives and a procedural room light, so the
// scene itself downloads no model and no HDR file.
import {
  ACESFilmicToneMapping, AmbientLight, CircleGeometry, Color, DirectionalLight,
  CylinderGeometry, DoubleSide, Fog, Group, LatheGeometry, Mesh,
  MeshStandardMaterial, PCFSoftShadowMap,
  PMREMGenerator, PerspectiveCamera, PointLight, Scene, ShadowMaterial,
  Vector2, WebGLRenderer,
} from 'three';
import { RoomEnvironment } from
  'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from
  'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const BG = '#0f2a31';
const std = (color, metalness, roughness, extra = {}) =>
  new MeshStandardMaterial({ color, metalness, roughness, ...extra });

function lantern() {
  const g = new Group();
  const brass = std('#d6a85a', 1, 0.28);
  const cap = (pts) => new Mesh(new LatheGeometry(
    pts.map(([x, y]) => new Vector2(x, y)), 64), brass);
  const base = cap([[0, 0], [0.64, 0], [0.6, 0.14], [0.46, 0.2], [0, 0.2]]);
  const top = cap([[0.5, 1.3], [0.56, 1.36], [0.4, 1.5], [0.14, 1.66],
    [0.1, 1.82], [0, 1.84]]);
  const glass = new Mesh(new CylinderGeometry(0.46, 0.46, 1.1, 48, 1, true),
    std('#ffd9a0', 0, 0.05, { transparent: true, opacity: 0.3,
      emissive: '#ff9a3c', emissiveIntensity: 0.35, side: DoubleSide }));
  glass.position.y = 0.75;
  const core = new Mesh(new CylinderGeometry(0.15, 0.15, 0.42, 32),
    std('#ffb85c', 0, 0.4, { emissive: '#ff9a3c', emissiveIntensity: 2.4 }));
  core.position.y = 0.75;
  g.add(base, top, glass, core);
  for (let i = 0; i < 4; i += 1) {
    const bar = new Mesh(new CylinderGeometry(0.03, 0.03, 1.12, 12), brass);
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    bar.position.set(Math.cos(a) * 0.47, 0.75, Math.sin(a) * 0.47);
    g.add(bar);
  }
  g.children.forEach((m) => { m.castShadow = true; });
  g.userData.core = core;
  g.scale.setScalar(1.25);
  return g;
}

// A thick band: a lathe over a bevelled rectangle, standing on its edge.
function band(inner, outer, h, b) {
  const p = [[inner, -h + b], [inner + b, -h], [outer - b, -h],
    [outer, -h + b], [outer, h - b], [outer - b, h], [inner + b, h],
    [inner, h - b], [inner, -h + b]];
  const g = new LatheGeometry(p.map(([x, y]) => new Vector2(x, y)), 96);
  g.rotateX(Math.PI / 2);
  return g;
}

export function buildScene() {
  const scene = new Scene();
  scene.background = new Color(BG);
  scene.fog = new Fog(BG, 11, 22);
  const world = new Group();
  const lamp = lantern();
  const ring = new Mesh(band(0.52, 0.86, 0.14, 0.05),
    std('#b8643a', 1, 0.32));
  ring.position.set(1.85, 0.83, 0.6);
  ring.rotation.set(0.1, -0.7, 0);
  const ball = new Mesh(new RoundedBoxGeometry(0.95, 0.95, 0.95, 6, 0.16),
    std('#efe6d2', 0, 0.5));
  ball.position.set(-1.7, 0.475, 0.6);
  ball.rotation.y = 0.5;
  const floor = new Mesh(new CircleGeometry(14, 64),
    std('#123a43', 0, 0.9));
  floor.rotation.x = -Math.PI / 2;
  const shade = new Mesh(new CircleGeometry(9, 48),
    new ShadowMaterial({ opacity: 0.42 }));
  shade.rotation.x = -Math.PI / 2;
  shade.position.y = 0.003;
  shade.receiveShadow = true;
  for (const m of [ring, ball]) m.castShadow = true;
  world.add(lamp, ring, ball);
  scene.add(floor, shade, world);
  const key = new DirectionalLight('#fff1dc', 2.2);
  key.position.set(3, 6, 4);
  key.castShadow = true;
  Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5,
    bottom: -5 });
  key.shadow.radius = 5;
  const glow = new PointLight('#ff9a3c', 6, 9, 2);
  glow.position.set(0, 0.9, 0.4);
  scene.add(key, glow, new AmbientLight('#9fc4cc', 0.25));
  return { scene, world, lamp, ring, key };
}

export function makeCamera(aspect) {
  const cam = new PerspectiveCamera(30, aspect, 0.1, 60);
  cam.position.set(0.2, 3.4, aspect < 1.2 ? 11.5 : 8.6);
  cam.lookAt(0, 0.7, 0);
  return cam;
}

// Wraps setAnimationLoop: no frames while the canvas is off screen or the
// tab is hidden, and under reduced motion three frames, then a still.
function budgetLoop(r, canvas) {
  const set = r.setAnimationLoop.bind(r);
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
    .matches;
  let frame = null, seen = true, shown = !document.hidden, drawn = 0;
  const step = (t) => {
    frame(t);
    drawn += 1;
    if (reducedMotion && drawn >= 3) apply();
  };
  const apply = () => {
    const done = reducedMotion && drawn >= 3;
    set(seen && shown && frame && !done ? step : null);
  };
  r.setAnimationLoop = (fn) => { frame = fn; drawn = 0; apply(); };
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    apply();
  }).observe(canvas);
  document.addEventListener('visibilitychange', () => {
    shown = !document.hidden;
    apply();
  });
}

export function makeRenderer(canvas, { dpr, shadow }) {
  const r = new WebGLRenderer({ canvas, antialias: true,
    powerPreference: 'high-performance' });
  budgetLoop(r, canvas);
  r.toneMapping = ACESFilmicToneMapping;
  r.shadowMap.enabled = shadow > 0;
  r.shadowMap.type = PCFSoftShadowMap;
  r.setPixelRatio(Math.min(dpr, 2));
  return r;
}

export function applyEnv(renderer, scene) {
  const pm = new PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  pm.dispose();
}
