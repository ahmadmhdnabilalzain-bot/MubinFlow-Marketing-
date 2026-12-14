// Scene entry: renderer, quality tiers, loop, scroll and weak-GPU exit.
import * as THREE from 'three';
import Lenis from 'lenis';
import { buildWorld, SP } from './world.js';
import { buildPieces, applyPiece, gatherFor } from './pieces.js';
import { buildStamp, buildShock, applyShock, STAMP_SCALE } from
  './stamp.js';
import { poseAt } from './camera.js';
import { introTimeline, masterTimeline } from './choreo.js';
import { setupUI } from '../ui.js';
import { boxes } from './boxes.js';
import { makeComposer } from './post.js';

const DPR = { high: 2, mid: 1.5, low: 1.5 };
// Camera scene offset as a fraction of the viewport, by layout state.
// Positive moves the scene right (desktop) or down (phone).
const SHIFT_DESK = [0.24, 0.08, 0.17];
const DROP_DESK = [0, 0, 0.02];
const SHIFT_PHONE = [0.34, 0.05, 0.3];
const pick = (arr, v) => {
  const i = Math.min(1, Math.floor(v)); const f = Math.min(1, v - i);
  return arr[i] + (arr[i + 1] - arr[i]) * f;
};

async function loadFonts(rtl) {
  const fam = rtl ? 'IBM Plex Sans Arabic' : 'IBM Plex Sans';
  const probe = rtl ? 'مرحبا' : 'Aa';
  await Promise.all([
    document.fonts.load(`600 40px "${fam}"`, probe),
    document.fonts.load(`400 40px "${fam}"`, probe)]);
}

export async function start(o) {
  const { cfg, tier, force, canvas, track, onWeak } = o;
  const rtl = cfg.dir === 'rtl';
  const dir = rtl ? -1 : 1;
  await loadFonts(rtl);
  const renderer = new THREE.WebGLRenderer({ canvas, powerPreference:
    'high-performance', antialias: tier !== 'high', alpha: false,
    stencil: false });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const world = buildWorld(renderer, tier, dir);
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const pieces = buildPieces(world, cfg, tier, dir, rtl, aniso);
  const stamp = buildStamp(world.scene);
  const shockMesh = buildShock(world.scene);
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 90);
  const S = { cam: { u: 0 }, L: { v: 0 }, shake: { v: 0 }, stamp,
    shock: { t: 0, flash: 0 }, shockPos: { x: 0, z: 0 }, dirty() {} };
  const ui = setupUI(cfg);
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const cx = dir * SP * 2;
  let gather = gatherFor(1.6);
  let w = 1; let h = 1; let dpr = Math.min(devicePixelRatio, DPR[tier]);
  let post = null; let visible = true; let live = true;

  const resize = () => {
    w = canvas.clientWidth || innerWidth;
    h = canvas.clientHeight || innerHeight;
    renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
    gather = gatherFor(w / h);
    stamp.scale.setScalar(STAMP_SCALE * (w / h < 0.9 ? 0.7 : 1));
    camera.aspect = w / h; camera.fov = w / h < 0.8 ? 50 : 36;
    post?.setSize(w, h, dpr);
  };
  const offset = () => {
    const phone = w / h < 0.9;
    const v = S.L.v;
    if (phone) {
      camera.setViewOffset(w, h, 0, -pick(SHIFT_PHONE, v) * h, w, h);
    } else {
      const nar = Math.max(0, Math.min(1, (1300 - w) / 500)) * 0.12;
      camera.setViewOffset(w, h,
        -(pick(SHIFT_DESK, v) + nar * (v < 1 ? 1 : 0.3)) * w * dir,
        -pick(DROP_DESK, v) * h, w, h);
    }
  };
  resize();
  if (tier === 'high') post = await makeComposer(renderer, world.scene, camera);
  resize();
  addEventListener('resize', resize);
  if (matchMedia('(pointer: fine)').matches) {
    addEventListener('pointermove', (e) => {
      pointer.tx = e.clientX / innerWidth - 0.5;
      pointer.ty = e.clientY / innerHeight - 0.5;
    });
  }

  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; },
    { rootMargin: '10% 0px 10% 0px' });
  io.observe(track);
  const lenis = new Lenis({ duration: 1.1, smoothWheel: true });
  const clock = { sp: 0, force: null, intro: -0.25 };
  let span = 1;

  pieces.forEach((p) => {
    if (p.imprint) p.imprint.material.opacity = 0.55;
  });
  const frame = { n: 0, acc: 0, last: performance.now(), slow: 0, cool: 0 };
  const adapt = (ms) => {
    frame.acc += ms; frame.n += 1;
    if (frame.n < 45) return;
    const avg = frame.acc / frame.n; frame.n = 0; frame.acc = 0;
    if (avg > 26 && dpr > 0.6) { dpr = Math.max(0.6, dpr - 0.25); resize();
      frame.cool = 10; }
    else if (avg > 40 && dpr <= 0.6) { frame.slow += 1; }
    else if (avg < 12 && dpr < DPR[tier] && frame.cool-- < 0) {
      dpr = Math.min(DPR[tier], dpr + 0.25); resize(); }
    if (frame.slow >= 3 && !force) { live = false; onWeak(); }
  };

  const look = new THREE.Vector3();
  const chipState = ui.chips.map(() => ({ v: 0.25 }));
  const intro = introTimeline(S, pieces);
  const master = masterTimeline(S, pieces, dir, chipState);
  const tick = () => {
    const now = performance.now();
    const ms = now - frame.last; frame.last = now;
    if (!live || !visible || document.hidden) return;
    const dt = Math.min(ms, 100) / 1000;
    adapt(Math.min(ms, 200));
    span = Math.max(1, track.offsetHeight - innerHeight);
    const target = clock.force ?? Math.min(1, Math.max(0, scrollY / span));
    clock.sp += (target - clock.sp) * (1 - Math.exp(-dt * 7));
    master.seek(clock.sp * 50);
    clock.intro += dt;
    if (clock.intro < intro.dur || clock.sp * 50 < 3.5) {
      intro.seek(Math.max(0, clock.intro));
    }
    ui.update(clock.sp, scrollY, chipState);
    pointer.x += (pointer.tx - pointer.x) * 0.05;
    pointer.y += (pointer.ty - pointer.y) * 0.05;
    poseAt(S.cam.u, dir, w / h, camera);
    look.copy(camera.userData.look);
    const sh = S.shake.v * S.shake.v;
    camera.position.x += pointer.x * 1.2 + (Math.random() - 0.5) * 0.12 * sh;
    camera.position.y += -pointer.y * 0.7 + (Math.random() - 0.5) * 0.12 * sh;
    camera.lookAt(look);
    const L = world.lights;
    L.key.position.x = look.x + dir * -3; L.key.target.position.copy(look);
    L.rim.position.x = look.x + dir * 4;
    L.flash.position.set(S.shockPos.x, 1.6, S.shockPos.z + 0.4);
    shockMesh.position.set(S.shockPos.x, 0.02, S.shockPos.z);
    applyShock(shockMesh, { t: S.shock.t, flash: S.shock.flash }, L.flash);
    pieces.forEach((p) => applyPiece(p, dir, gather, cx));
    world.dust.rotation.y += 0.0003; world.dust.position.y =
      Math.sin(now * 0.0003) * 0.15;
    offset(); camera.updateProjectionMatrix();
    post ? post.render() : renderer.render(world.scene, camera);
  };
  try { await renderer.compileAsync(world.scene, camera); } catch (e) {
    /* compile warm-up is optional */
  }
  const loop = (ts) => { lenis.raf(ts); tick(); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  tick();
  const raf = () => new Promise((r) => requestAnimationFrame(r));
  await raf(); await raf();
  const api = { renderer, S, pieces, intro, master, lenis, clock,
    screenBoxes: () => boxes(pieces, stamp, camera, w, h),
    stats: () => ({ dpr, tier, calls: renderer.info.render.calls,
      tris: renderer.info.render.triangles }) };
  return api;
}
