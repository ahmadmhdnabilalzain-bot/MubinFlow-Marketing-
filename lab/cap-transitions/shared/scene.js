import {
  AmbientLight, CapsuleGeometry, Color, DirectionalLight, InstancedMesh,
  MeshPhysicalMaterial, Object3D, PMREMGenerator, PerspectiveCamera,
  Scene, Vector3, WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ROUTES } from './routes.js';
import { pickTier } from './tier.js';

const COUNT = { full: 40, lite: 22, still: 30, none: 0 };
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));

/** Persistent scene. Create it once; call setRoute on every page. */
export function createScene(canvas, opts = {}) {
  const tier = opts.tier ?? pickTier();
  if (tier === 'none') return stub(canvas);
  const r = new WebGLRenderer({ canvas, antialias: tier === 'full' });
  r.setPixelRatio(Math.min(devicePixelRatio, tier === 'full' ? 2 : 1.5));
  const scene = new Scene();
  const cam = new PerspectiveCamera(38, 1, 0.1, 60);
  const env = new PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04);
  scene.environment = env.texture;
  scene.add(new AmbientLight('#ffffff', 0.35));
  const key = new DirectionalLight('#ffffff', 2.2);
  key.position.set(4, 6, 5);
  scene.add(key);
  const { mesh, seeds } = makeField(tier, scene);
  const look = { bg: new Color(), cols: [new Color(), new Color()] };
  const aim = { cam: new Vector3(0, 0.4, 9), bg: new Color(), c0: new Color(),
    c1: new Color() };
  const state = { route: ROUTES[0], t: opts.resumeAt ?? 0, raf: 0 };
  const tmp = new Object3D();

  function resize() {
    const w = innerWidth, h = innerHeight;
    r.setSize(w, h, false);
    cam.aspect = w / h;
    cam.fov = w < h ? 52 : 38;
    cam.updateProjectionMatrix();
  }

  function setRoute(route, { instant = tier === 'still' } = {}) {
    state.route = route;
    aim.cam.set(...route.cam);
    aim.c0.set(route.palette[0]);
    aim.c1.set(route.palette[1]);
    aim.bg.set(route.palette[2]);
    if (instant) { cam.position.copy(aim.cam); snapColours(); }
    if (tier === 'still') frame(0);
  }

  function snapColours() {
    look.bg.copy(aim.bg);
    look.cols[0].copy(aim.c0);
    look.cols[1].copy(aim.c1);
  }

  function frame(dt) {
    state.t += dt;
    const k = 2.4;
    cam.position.set(damp(cam.position.x, aim.cam.x, k, dt),
      damp(cam.position.y, aim.cam.y, k, dt),
      damp(cam.position.z, aim.cam.z, k, dt));
    cam.lookAt(0, 0, 0);
    for (const [i, c] of [look.bg, ...look.cols].entries()) {
      const to = [aim.bg, aim.c0, aim.c1][i];
      c.r = damp(c.r, to.r, k, dt); c.g = damp(c.g, to.g, k, dt);
      c.b = damp(c.b, to.b, k, dt);
    }
    r.setClearColor(look.bg);
    place(mesh, seeds, state.t, tmp, look.cols, cam.aspect > 1 ? 2.6 : 0);
    r.render(scene, cam);
  }

  let last = performance.now();
  function loop(now) {
    frame(Math.max(0, Math.min((now - last) / 1000, 0.05)));
    last = now;
    state.raf = requestAnimationFrame(loop);
  }

  resize();
  addEventListener('resize', () => {
    resize();
    if (tier === 'still') frame(0);
  });
  setRoute(opts.route ?? ROUTES[0], { instant: true });
  if (tier === 'still') frame(0); else state.raf = requestAnimationFrame(loop);
  return {
    tier, setRoute, canvas,
    time: () => state.t,
    dispose() { cancelAnimationFrame(state.raf); r.dispose(); },
  };
}

function makeField(tier, scene) {
  const n = COUNT[tier];
  const geo = new CapsuleGeometry(0.2, 0.6, 10, 24);
  const mat = new MeshPhysicalMaterial({
    roughness: 0.28, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.12,
  });
  const mesh = new InstancedMesh(geo, mat, n);
  const seeds = Array.from({ length: n }, (_, i) => ({
    a: (i * 2.399) % (Math.PI * 2), rad: 1.2 + ((i * 0.618) % 1) * 3.6,
    y: (((i * 0.37) % 1) - 0.5) * 4.4, s: 0.6 + ((i * 0.29) % 1) * 0.9,
    sp: 0.08 + ((i * 0.13) % 1) * 0.16, tint: i % 4 === 0 ? 1 : 0,
  }));
  scene.add(mesh);
  return { mesh, seeds };
}

function place(mesh, seeds, t, tmp, cols, dx) {
  const c = new Color();
  seeds.forEach((s, i) => {
    const a = s.a + t * s.sp;
    const bob = Math.sin(t * s.sp * 3 + i) * 0.3;
    tmp.position.set(Math.cos(a) * s.rad + dx, s.y + bob,
      Math.sin(a) * s.rad - 1);
    tmp.rotation.set(t * s.sp * 2 + i, t * s.sp + s.a, i * 0.5);
    tmp.scale.setScalar(s.s);
    tmp.updateMatrix();
    mesh.setMatrixAt(i, tmp.matrix);
    mesh.setColorAt(i, c.copy(cols[s.tint]));
  });
  mesh.instanceMatrix.needsUpdate = true;
  mesh.instanceColor.needsUpdate = true;
}

function stub(canvas) {
  canvas.hidden = true;
  return { tier: 'none', setRoute() {}, canvas, time: () => 0, dispose() {} };
}
