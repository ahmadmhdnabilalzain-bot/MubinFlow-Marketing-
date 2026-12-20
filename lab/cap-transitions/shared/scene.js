import {
  ACESFilmicToneMapping, CatmullRomCurve3, Color, PerspectiveCamera, Scene,
  Vector3, WebGLRenderer,
} from 'three';
import { ROUTES } from './routes.js';
import { dprFor, pickTier, watchVisible } from './tier.js';
import {
  STATIONS, lightRig, loadHdri, loadStations, makeFloor,
} from './world.js';

const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));

// Camera pose per station: where it stands and what it looks at.
const EYE = [new Vector3(2.6, 1.8, 8.4), new Vector3(-2.2, 1.5, 7.4),
  new Vector3(3.2, 1.0, 7.6)];
const AIM = [new Vector3(0, 1.1, 0), new Vector3(0, 1.3, 0),
  new Vector3(0, 1.1, 0)];
const eyes = STATIONS.map((s, i) => s.at.clone().add(EYE[i]));
const aims = STATIONS.map((s, i) => s.at.clone().add(AIM[i]));
const pathEye = new CatmullRomCurve3(eyes, false, 'centripetal');
const pathAim = new CatmullRomCurve3(aims, false, 'centripetal');

/** Persistent world. Create once; call setRoute on every page. */
export function createScene(canvas, opts = {}) {
  const tier = opts.tier ?? pickTier();
  if (tier === 'none') return stub(canvas);
  const r = new WebGLRenderer({ canvas, antialias: tier !== 'lite' });
  const dpr = dprFor(tier);
  r.setPixelRatio(Math.min(dpr, 2));
  // 'still' is the reduced-motion and weak-device tier: one frame per route.
  const reducedMotion = tier === 'still';
  r.toneMapping = ACESFilmicToneMapping;
  const scene = new Scene();
  const cam = new PerspectiveCamera(32, 1, 0.1, 80);
  const sun = lightRig(scene, r);
  const ground = makeFloor(scene);
  const models = [];
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  const aim = { u: 0, bg: new Color(), focus: new Vector3() };
  const state = { u: 0, t: opts.resumeAt ?? 0, raf: 0, ready: false };
  canvas.__dbg = { cam, models, scene };  // for the shoot scripts

  function resize() {
    const w = innerWidth, h = innerHeight;
    r.setSize(w, h, false);
    cam.aspect = w / h;
    cam.fov = w < h ? 46 : 32;
    // Shift the picture so the model sits clear of the headline.
    if (w >= h) cam.setViewOffset(w, h, -w * 0.2, 0, w, h);
    else cam.setViewOffset(w, h, 0, h * 0.2, w, h);
    cam.updateProjectionMatrix();
  }

  function setRoute(route, { instant = reducedMotion } = {}) {
    aim.u = route.station / (STATIONS.length - 1);
    aim.bg.set(route.bg);
    document.body.dataset.route = route.key;
    if (instant) { state.u = aim.u; ground.fogColor.copy(aim.bg); }
    if (reducedMotion) frame(0);
  }

  function frame(dt) {
    state.t += dt;
    state.u = damp(state.u, aim.u, 1.5, dt);
    const u = Math.min(Math.max(state.u, 0), 1);
    pathEye.getPoint(u, cam.position);
    mouse.sx = damp(mouse.sx, mouse.x, 3, dt);
    mouse.sy = damp(mouse.sy, mouse.y, 3, dt);
    cam.position.x += mouse.sx * 0.35;
    cam.position.y += mouse.sy * 0.2;
    pathAim.getPoint(u, aim.focus);
    cam.lookAt(aim.focus);
    ground.fogColor.lerp(aim.bg, 1 - Math.exp(-2 * dt));
    ground.floorColor.copy(ground.fogColor);
    r.setClearColor(ground.fogColor);
    sun.target.position.copy(aim.focus).setY(0);
    sun.position.copy(sun.target.position).add(new Vector3(4, 7, 5));
    models.forEach((m, i) => spin(m, i, state.t, dt));
    canvas.dataset.settled = String(Math.abs(state.u - aim.u) < 0.004);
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
  if (tier === 'full') {
    addEventListener('pointermove', (e) => {
      mouse.x = (e.clientX / innerWidth - 0.5) * 2;
      mouse.y = -(e.clientY / innerHeight - 0.5) * 2;
    });
  }
  setRoute(opts.route ?? ROUTES[0], { instant: true });
  const ready = Promise.all([
    loadHdri(scene, r, '/hdr/studio_small_09_1k.hdr'),
    loadStations(scene, (g) => { g.scale.setScalar(0.001); models.push(g); }),
  ]).then(() => { state.ready = true; if (tier === 'still') frame(0); });
  if (!reducedMotion) {
    // No frames while the canvas is off screen or the tab is hidden.
    let on = !document.hidden;
    if (on) state.raf = requestAnimationFrame(loop);
    watchVisible(canvas, (visible) => {
      if (visible === on) return;
      on = visible;
      cancelAnimationFrame(state.raf);
      state.raf = 0;
      if (on) {
        last = performance.now();
        state.raf = requestAnimationFrame(loop);
      }
    });
  }
  return {
    tier, setRoute, canvas, ready, time: () => state.t,
    dispose() { cancelAnimationFrame(state.raf); r.dispose(); },
  };
}

/** Slow turntable plus a grow-in once the model has loaded. */
function spin(g, i, t, dt) {
  const k = damp(g.scale.x, 1, 2.2, dt);
  g.scale.setScalar(k);
  g.rotation.y = -0.5 + Math.sin(t * 0.25 + i * 2) * 0.5;
}

function stub(canvas) {
  canvas.hidden = true;
  return { tier: 'none', setRoute(r) { document.body.dataset.route = r.key; },
    canvas, ready: Promise.resolve(), time: () => 0, dispose() {} };
}
