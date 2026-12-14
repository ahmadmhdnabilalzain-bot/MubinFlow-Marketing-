// The scene: renderer, camera, light, the dial, the nodes, the dust.
import * as THREE from 'three';
import { RoomEnvironment } from
  'three/examples/jsm/environments/RoomEnvironment.js';
import { makeDial } from './dial.js';
import { makeNodes } from './nodes.js';
import { makeParticles, setTargets } from './particles.js';
import { buildTargets } from './targets.js';
import { makeComposer } from './fx.js';

const ELEV = Math.asin(0.42);
const FOV = 32;
const TANF = Math.tan((FOV * Math.PI) / 360);

export function createScene(canvas, S, opt) {
  const { mode, rtl } = opt;
  const small = innerWidth < 760;
  const renderer = new THREE.WebGLRenderer({
    canvas, antialias: mode === 'lite' && !small,
    powerPreference: 'high-performance',
  });
  renderer.setClearColor(0x10151c, 1);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x10151c);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.9;
  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(-4, 8, 6); scene.add(key);
  const cam = new THREE.PerspectiveCamera(FOV, 1, 0.1, 200);
  const root = new THREE.Group(); scene.add(root);
  const dial = makeDial(), nodes = makeNodes();
  root.add(dial.group, nodes.group);
  const count = mode === 'lite' ? 7000 : small ? 15000 : 28000;
  let isSmall = small;
  const pts = makeParticles(count, buildTargets(count, ELEV, small));
  scene.add(pts);
  const fx = mode === 'live' && !/fx=0/.test(location.search)
    ? makeComposer(renderer, scene, cam) : null;
  const ptr = { x: 0, y: 0, sx: 0, sy: 0 };
  addEventListener('pointermove', (e) => {
    ptr.x = e.clientX / innerWidth - 0.5; ptr.y = e.clientY / innerHeight - 0.5;
  }, { passive: true });

  const fit = { D: 40, oy: -0.2, ox: 0 };
  let w = 1, h = 1, pr = Math.min(devicePixelRatio, mode === 'lite' ? 1 : 2);
  function resize() {
    w = canvas.clientWidth; h = canvas.clientHeight;
    renderer.setPixelRatio(pr); renderer.setSize(w, h, false);
    fx?.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix();
    pts.material.uniforms.uScale.value = (h * pr) / (2 * TANF);
    heroFit();
    const k = w < 760;
    if (k !== isSmall) {
      isSmall = k; setTargets(pts, buildTargets(count, ELEV, k));
    }
  }
  // The dial takes the space the hero text leaves free.
  function textBox() {
    let l = 1e9, r = 0;
    const q = ['.hero h1', '.hero .tagline', '.hero .sub', '.hero .note',
      '.hero .eyebrow'];
    q.forEach((sel) => {
      const e = document.querySelector(sel);
      if (!e || getComputedStyle(e).display === 'none') return;
      const g = document.createRange(); g.selectNodeContents(e);
      const t = g.getBoundingClientRect();
      l = Math.min(l, t.left); r = Math.max(r, t.right);
    });
    const ac = document.querySelector('.hero .actions').getBoundingClientRect();
    return [Math.min(l, ac.left), Math.max(r, ac.right)];
  }
  function heroFit() {
    const n = document.querySelector('.hero .note');
    if (w / h < 0.9) {
      const nb = n ? n.offsetTop + n.offsetHeight + 26 : h * 0.6;
      const room = Math.max(120, h - nb - 10);
      const ppu = Math.min(room / 7.4, (w * 1.12) / 14.4);
      fit.D = h / ppu / (2 * TANF); fit.ox = 0;
      fit.oy = -((nb + room / 2) - h / 2) / h; return;
    }
    const [l, r] = textBox();
    const avail = rtl ? l - 48 : w - r - 48;
    const cx = rtl ? 24 + avail / 2 : r + 24 + avail / 2;
    const ppu = Math.min(Math.max(avail, 220) / 14.4, (h * 0.8) / 6.1);
    fit.D = h / ppu / (2 * TANF); fit.oy = 0; fit.ox = (cx - w / 2) / w;
  }
  // Test hook: the dial's outline on screen, in CSS pixels.
  const pv = new THREE.Vector3();
  function probe() {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    cam.updateMatrixWorld();
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      pv.set(Math.cos(a) * 7.05, 0, Math.sin(a) * 7.05).project(cam);
      const sx = ((pv.x + 1) * w) / 2, sy = ((1 - pv.y) * h) / 2;
      x0 = Math.min(x0, sx); x1 = Math.max(x1, sx);
      y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
    }
    window.__dial = { x0, y0, x1, y1 };
  }
  const dvec = new THREE.Vector3(0, Math.sin(ELEV), Math.cos(ELEV));
  const uvec = new THREE.Vector3(0, Math.cos(ELEV), -Math.sin(ELEV));
  function frame(t, dt) {
    const aspect = w / h, mob = aspect < 0.9;
    const D0 = fit.D;
    const Dz = Math.max((mob ? 8.6 : 5.6) / (0.74 * 2 * TANF),
      (mob ? 5.8 : 13.2) / (0.92 * 2 * TANF * aspect));
    const D = D0 + (Math.min(Dz, D0) - D0) * S.zoom;
    const vw = 2 * D * TANF * aspect, vh = 2 * D * TANF;
    const ox = fit.ox * S.offX * vw;
    const oy = (fit.oy * S.offY +
      S.lift * (mob ? 0.12 : 0.16)) * vh;
    ptr.sx += (ptr.x - ptr.sx) * 0.05; ptr.sy += (ptr.y - ptr.sy) * 0.05;
    cam.position.copy(dvec).multiplyScalar(D)
      .addScaledVector(new THREE.Vector3(1, 0, 0), -ox)
      .addScaledVector(uvec, -oy);
    const look = new THREE.Vector3(-ox, 0, 0).addScaledVector(uvec, -oy);
    cam.lookAt(look);
    root.rotation.y = ptr.sx * 0.12; root.rotation.x = ptr.sy * 0.04;
    pts.rotation.copy(root.rotation);
    const lead = t * 0.9 + 0.7;
    dial.baton.rotation.y = -(lead - 0.7);
    dial.fade(1 - S.conv);
    nodes.update(t * 0.6, S.conv, lead);
    const U = pts.material.uniforms;
    U.uTime.value = t; U.uStage.value = S.stage;
    U.uApprove.value = S.ok; U.uDim.value = S.dim;
    U.uSize.value = (mob ? 0.075 : 0.05) * (D / 14) ** 0.5;
    if (window.__probe) probe();
    if (fx) fx.render(dt); else renderer.render(scene, cam);
  }
  function adapt(ms) {
    if (mode === 'lite') return;
    const next = ms > 26 ? Math.max(1, pr - 0.25) : pr;
    if (next !== pr) { pr = next; resize(); }
  }
  resize();
  return { frame, resize, adapt, renderer, dispose: () => renderer.dispose() };
}
