import * as THREE from 'three';
import { createStage, loop, makeTriangle, usePoster, FULL_VERT }
  from '../lib/stage.js';
import { colour } from '../lib/palette.js';
import { initChrome, ease } from '../lib/chrome.js';
import noise from '../glsl/noise.glsl?raw';
import finish from '../glsl/finish.glsl?raw';
import frag from '../glsl/01-gradient.frag?raw';

// Demo 1: domain-warped simplex gradient mesh, silk shading, grain,
// dither. One fullscreen triangle, no textures, no assets.
const Q = new URLSearchParams(location.search);
const stage = createStage(document.getElementById('c'));
const st = initChrome();
if (!usePoster(stage)) start();

function start() {
  const { renderer, camera, size, tier } = stage;
  const u = {
    uRes: { value: new THREE.Vector2() }, uTime: { value: 0 },
    uOct: { value: tier.octaves }, uMouse: { value: new THREE.Vector2(.7, .5) },
    uDither: { value: Q.get('dither') === '0' ? 0 : 1 },
    uGrain: { value: Q.get('grain') === '0' ? 0 : 0.05 },
    uPortrait: { value: 0 }, uScroll: { value: 0 },
  };
  for (const k of ['ink', 'deep', 'electric', 'coral', 'rose', 'sand']) {
    u['u' + k[0].toUpperCase() + k.slice(1)] = { value: colour(k) };
  }
  const mat = new THREE.ShaderMaterial({
    uniforms: u, vertexShader: FULL_VERT, depthTest: false,
    fragmentShader: noise + finish + frag,
  });
  const scene = new THREE.Scene();
  const mesh = new THREE.Mesh(makeTriangle(), mat);
  mesh.frustumCulled = false;
  scene.add(mesh);

  const target = new THREE.Vector2(.7, .5);
  addEventListener('pointermove', (e) => {
    target.set(e.clientX / innerWidth, 1 - e.clientY / innerHeight);
  });
  loop(stage, (t, dt) => {
    ease(st, dt);
    u.uScroll.value = st.smooth;
    u.uMouse.value.lerp(target, 0.04);
    u.uTime.value = t + 14.0;
    u.uRes.value.set(size.w, size.h);
    u.uPortrait.value = size.w < size.h ? 1 : 0;
    renderer.render(scene, camera);
  });
}
