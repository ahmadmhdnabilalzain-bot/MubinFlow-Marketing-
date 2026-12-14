import * as THREE from 'three';
import { createStage, loop, makeTriangle, usePoster, FULL_VERT }
  from '../lib/stage.js';
import { colour } from '../lib/palette.js';
import { initChrome, ease } from '../lib/chrome.js';
import noise from '../glsl/noise.glsl?raw';
import finish from '../glsl/finish.glsl?raw';
import frag from '../glsl/02-liquid.frag?raw';

// Demo 2: hover lens + liquid transition between two real screens.
const Q = new URLSearchParams(location.search);
const stage = createStage(document.getElementById('c'));
const st = initChrome();
const phone = innerWidth < 700;
const names = ['overview', 'planner'].map(
  (n) => `/screens/${n}${phone ? '-phone' : ''}.jpg`);
const btn = document.getElementById('swap');
if (usePoster(stage)) posterSwap(); else start();

function posterSwap() {
  const img = document.querySelector('.poster img');
  const sources = document.querySelectorAll('.poster source');
  let i = 0;
  btn.addEventListener('click', () => {
    i ^= 1;
    sources.forEach((s) => s.remove());
    img.src = names[i];
    btn.setAttribute('aria-pressed', String(i === 1));
  });
}

function loadTex(url, aniso) {
  return new THREE.TextureLoader().loadAsync(url).then((t) => {
    t.anisotropy = aniso;
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    return t;
  });
}

function cardSize(w, h) {
  const asp = phone ? 390 / 844 : 1280 / 800;
  const maxW = w * (phone ? 0.9 : 0.62), maxH = h * (phone ? 0.62 : 0.56);
  const cw = Math.min(maxW, maxH * asp);
  return [cw, cw / asp];
}

async function start() {
  const { renderer, camera, size, tier } = stage;
  const aniso = renderer.capabilities.getMaxAnisotropy();
  const [ta, tb] = await Promise.all(names.map((n) => loadTex(n, aniso)));
  const V2 = (x = 0, y = 0) => new THREE.Vector2(x, y);
  const u = {
    uA: { value: ta }, uB: { value: tb }, uRes: { value: V2() },
    uCard: { value: V2() }, uMouse: { value: V2(0.5, 0.5) },
    uVel: { value: V2() }, uTime: { value: 0 }, uP: { value: 0 },
    uHover: { value: 0 }, uOct: { value: Math.min(tier.octaves, 3) },
    uGrain: { value: 0.035 }, uShift: { value: 0.1 },
    uInk: { value: colour('ink') }, uDeep: { value: colour('deep') },
  };
  const scene = new THREE.Scene();
  const mesh = new THREE.Mesh(makeTriangle(), new THREE.ShaderMaterial({
    uniforms: u, vertexShader: FULL_VERT, depthTest: false,
    fragmentShader: noise + finish + frag }));
  mesh.frustumCulled = false;
  scene.add(mesh);
  const input = pointerState(u);
  loop(stage, (t, dt) => {
    ease(st, dt);
    input.update(dt);
    u.uTime.value = t;
    u.uRes.value.set(size.w, size.h);
    const [cw, ch] = cardSize(size.css[0], size.css[1]);
    u.uCard.value.set(cw * size.k, ch * size.k);
    renderer.render(scene, camera);
  }, 4);
}

// Pointer, hover and the click toggle; update() eases every uniform.
function pointerState(u) {
  const aim = new THREE.Vector2(0.5, 0.5), prev = aim.clone();
  const forced = Q.has('hover');
  let target = Q.has('p') ? parseFloat(Q.get('p')) : 0, hover = 0;
  if (Q.has('mx')) aim.set(+Q.get('mx'), +Q.get('my'));
  u.uMouse.value.copy(aim);
  addEventListener('pointermove', (e) => {
    aim.set(e.clientX / innerWidth, 1 - e.clientY / innerHeight);
    hover = 1;
  });
  document.addEventListener('pointerleave', () => { hover = 0; });
  const flip = () => {
    target = target > 0.5 ? 0 : 1;
    btn.setAttribute('aria-pressed', String(target === 1));
  };
  btn.addEventListener('click', flip);
  stage.renderer.domElement.addEventListener('click', flip);
  let manual = target;
  const eased = (dt, k) => 1 - Math.exp(-dt * k);
  return { update(dt) {
    u.uMouse.value.lerp(aim, eased(dt, 9));
    const v = u.uMouse.value.clone().sub(prev)
      .multiplyScalar(0.25 / Math.max(dt, 1e-3));
    prev.copy(u.uMouse.value);
    const vel = forced ? new THREE.Vector2(+Q.get('vx') || 0.12, 0) : v;
    u.uVel.value.lerp(vel, eased(dt, 10));
    u.uHover.value += ((forced ? 1 : hover) - u.uHover.value) * eased(dt, 6);
    manual += (target - manual) * eased(dt, 2.6);
    const sc = Math.min(1, st.smooth * 1.7);
    u.uP.value = stage.still ? target : Math.min(1, manual + sc);
  } };
}
