import {
  WebGLRenderer, Scene, PerspectiveCamera, OrthographicCamera, Mesh,
  ShaderMaterial, WebGLRenderTarget, PlaneGeometry, AdditiveBlending,
  LinearMipmapLinearFilter, LinearFilter, RGBAFormat, Vector2, DoubleSide,
} from 'three';
import { state } from './state.js';
import { buildStrands } from './strand-geo.js';
import { strandVert, strandFrag, quadVert } from './shaders.js';
import { gateFrag } from './gate.glsl.js';
import { makeCards, stepCards } from './cards.js';
import { makeDust } from './dust.js';

// Gate position along the flow per beat, and how hard the strands work.
const KEY = [
  { f: 0, e: 0.7, g: 0.0 },
  { f: -0.005, e: 0.9, g: 0.2 },
  { f: -0.01, e: 1.2, g: 0.5 },
  { f: -0.01, e: 1.0, g: 0.4 },
  { f: -0.02, e: 0.95, g: 1.0 },
  { f: -0.02, e: 0.8, g: 1.0 },
];
const lerp = (a, b, t) => a + (b - a) * t;

export function createScene(canvas, gl, opts) {
  const { dir, onFail, keep, labels } = opts;
  const coarse = matchMedia('(pointer: coarse)').matches;
  let dpr = Math.min(devicePixelRatio || 1, coarse ? 1.5 : 1.75);
  const renderer = new WebGLRenderer({
    canvas, context: gl, antialias: false, alpha: false,
    powerPreference: 'high-performance',
  });
  renderer.autoClear = true;
  const cam = new PerspectiveCamera(28.07, 1, 0.1, 20);
  cam.position.set(0, 0, 4);
  const scene = new Scene();
  const rt = new WebGLRenderTarget(4, 4, {
    format: RGBAFormat, minFilter: LinearMipmapLinearFilter,
    magFilter: LinearFilter, generateMipmaps: true, depthBuffer: false,
  });
  const U = {
    uTime: { value: 0 }, uGate: { value: 0 }, uEnergy: { value: 0.7 },
    uHalf: { value: 1.6 }, uAcross: { value: 1 }, uDir: { value: dir },
    uPortrait: { value: 0 }, uWidth: { value: 2 },
    uPtr: { value: new Vector2(9, 9) }, uRes: { value: new Vector2(1, 1) },
    uPulse: { value: 0 }, uIntro: { value: 0 },
    uSnap: { value: 0 }, uSpan: { value: 1 },
  };
  const strands = new Mesh(buildStrands(), new ShaderMaterial({
    uniforms: U, vertexShader: strandVert, fragmentShader: strandFrag,
    transparent: true, depthTest: false, depthWrite: false, side: DoubleSide,
    blending: AdditiveBlending,
  }));
  strands.frustumCulled = false;
  scene.add(strands);
  strands.renderOrder = 0;
  const set = makeCards(labels, dir < 0);
  const cardScene = new Scene();
  cardScene.add(set.group);
  const dust = makeDust(520, 1.6);
  dust.renderOrder = 1;
  scene.add(dust);

  const G = {
    tScene: { value: rt.texture }, uRes: U.uRes, uAsp: { value: 1.6 },
    uGate: U.uGate, uDir: U.uDir, uPortrait: U.uPortrait,
    uTime: U.uTime, uPulse: U.uPulse, uGlow: { value: 0 },
    uStamp: { value: 0 }, uScroll: { value: 0 }, uIntro: U.uIntro,
    uFlare: { value: 0 }, uSlab: { value: 0.8 },
  };
  const quad = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({
    uniforms: G, vertexShader: quadVert, fragmentShader: gateFrag,
    depthTest: false, depthWrite: false,
  }));
  const qScene = new Scene();
  qScene.add(quad);
  const qCam = new OrthographicCamera(-1, 1, 1, -1, 0, 1);

  let w = 1; let h = 1; let base = 0.66;
  function resize() {
    w = canvas.clientWidth || innerWidth;
    h = canvas.clientHeight || innerHeight;
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    const bw = renderer.domElement.width;
    const bh = renderer.domElement.height;
    rt.setSize(bw, bh);
    const asp = w / h;
    const portrait = asp < 1 ? 1 : 0;
    cam.aspect = asp; cam.updateProjectionMatrix();
    U.uRes.value.set(bw, bh);
    U.uPortrait.value = portrait;
    U.uHalf.value = portrait ? 1 : asp;
    U.uAcross.value = portrait ? Math.min(1, asp * 1.35) : 1;
    U.uWidth.value = Math.max(1.6, 1.5 * dpr) * (portrait ? 1 : 1.05);
    G.uAsp.value = asp;
    base = 0.7;
    const c = document.querySelector('.copy').getBoundingClientRect();
    let edge;
    if (portrait) {
      base = Math.min(0.88, Math.max(0.6, (c.bottom + 70) / h));
      edge = c.bottom / h;
    } else {
      edge = dir > 0 ? c.right / w : 1 - c.left / w;
    }
    U.uSpan.value = Math.max(0.5, (base - edge) * 2 * U.uHalf.value);
    G.uSlab.value = portrait ? Math.min(0.8, asp * 0.86) : 0.8;
    dust.material.uniforms.uPx.value = 5 * dpr * (h / 900 + 0.4);
  }

  const cur = { f: 0, e: 0.7, g: 0, s: 0 };
  let tgt = KEY[0];
  function ease(dt) {
    const i = Math.min(5, state.beat);
    tgt = KEY[i];
    const k = 1 - Math.exp(-dt * 2.6);
    for (const n of ['f', 'e', 'g']) cur[n] = lerp(cur[n], tgt[n], k);
    const half = U.uHalf.value;
    const ptrX = state.ptr.on ? state.ptr.x : 0;
    const sc = U.uPortrait.value ? 0.5 : 1;
    const f = base + cur.f * sc + ptrX * 0.012;
    U.uGate.value = (f * 2 - 1) * half;
    U.uEnergy.value = cur.e;
    G.uGlow.value = cur.g;
    cur.s = lerp(cur.s, state.approved ? 1 : 0, 1 - Math.exp(-dt * 5));
    G.uStamp.value = cur.s;
    G.uScroll.value = state.p;
  }

  function pointer(t) {
    const p = state.ptr;
    const px = p.on ? p.x : 0; const py = p.on ? p.y : 0;
    if (p.on) {
      const asp = w / h; const port = U.uPortrait.value;
      const wx = p.x * asp;
      const along = port ? -p.y : wx * dir;
      const across = port ? wx : p.y;
      U.uPtr.value.set(along, across / Math.max(0.5, U.uAcross.value));
    } else U.uPtr.value.set(9, 9);
    // Idle drift plus pointer parallax.
    const tx = Math.sin(t * 0.21) * 0.07 + px * 0.1;
    const ty = Math.cos(t * 0.17) * 0.045 + py * 0.06;
    cam.position.x = lerp(cam.position.x, tx, 0.04);
    cam.position.y = lerp(cam.position.y, ty, 0.04);
    cam.lookAt(0, 0, 0);
    dust.material.uniforms.uTime.value = t;
  }

  let raf = 0; let last = 0; let visible = true; let t = 0;
  let t0 = 0; let acc = 0; let frames = 0; let lows = 0; let dead = false;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (!visible || document.hidden) { last = now; return; }
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    const ms = now - last; last = now;
    t += dt; U.uTime.value = t;
    if (!t0) t0 = now;
    const k = Math.min(1, (now - t0) / 2800);
    U.uIntro.value = (1 - Math.pow(1 - k, 3)) * 1.2;
    state.pulse *= Math.exp(-dt * 1.8);
    U.uPulse.value = state.pulse;
    state.flare *= Math.exp(-dt * 0.9);
    state.snap *= Math.exp(-dt * 1.3);
    state.kick *= Math.exp(-dt * 3);
    G.uFlare.value = state.flare;
    U.uSnap.value = Math.min(1, state.snap * 1.4);
    ease(dt); pointer(t);
    stepCards(set, { dt, t, gate: U.uGate.value, half: U.uHalf.value,
      dir, portrait: U.uPortrait.value > 0.5, across: U.uAcross.value,
      state, span: U.uSpan.value });
    renderer.setRenderTarget(rt);
    renderer.render(scene, cam);
    renderer.setRenderTarget(null);
    renderer.render(qScene, qCam);
    renderer.autoClear = false;
    renderer.render(cardScene, cam);
    renderer.autoClear = true;
    adapt(ms);
  }
  // Frame-time guard: drop the pixel ratio, then give up to the poster.
  function adapt(ms) {
    acc += ms; frames++;
    if (frames < 45) return;
    const avg = acc / frames; acc = 0; frames = 0;
    if (avg > 34) {
      lows++;
      if (dpr > 0.8) { dpr = Math.max(0.75, dpr - 0.375); resize(); }
      else if (lows > 5 && !keep) fail('slow');
    }
  }
  function fail(why) {
    if (dead) return; dead = true; dispose(); onFail(why);
  }
  const io = new IntersectionObserver((e) => {
    visible = e[0].isIntersecting;
  });
  io.observe(canvas);
  canvas.addEventListener('webglcontextlost', (ev) => {
    ev.preventDefault(); fail('lost');
  });
  addEventListener('resize', resize);
  resize();
  raf = requestAnimationFrame((n) => { last = n; frame(n); });

  function dispose() {
    cancelAnimationFrame(raf); io.disconnect();
    removeEventListener('resize', resize);
    rt.dispose(); renderer.dispose();
  }
  return { dispose };
}
