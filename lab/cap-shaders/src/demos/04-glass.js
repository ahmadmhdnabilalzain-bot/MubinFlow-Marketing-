import * as THREE from 'three';
import { createStage, loop, makeTriangle, usePoster, FULL_VERT }
  from '../lib/stage.js';
import { colour } from '../lib/palette.js';
import { initChrome, ease } from '../lib/chrome.js';
import finish from '../glsl/finish.glsl?raw';
import frag from '../glsl/04-glass.frag?raw';

// Demo 4: raymarched bevelled glass slab refracting a real screen.
const Q = new URLSearchParams(location.search);
const stage = createStage(document.getElementById('c'), { lowScale: 0.8 });
const st = initChrome();
if (!usePoster(stage)) start();

function start() {
  const { renderer, camera, size, tier } = stage;
  const phone = innerWidth < 700;
  const tex = new THREE.TextureLoader().load(
    `/screens/planner${phone ? '-phone' : ''}.jpg`, () => {
      tex.minFilter = THREE.LinearMipmapLinearFilter;
    });
  tex.generateMipmaps = true;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const V2 = (x = 0, y = 0) => new THREE.Vector2(x, y);
  const u = {
    uTex: { value: tex }, uRes: { value: V2() }, uTilt: { value: V2() },
    uCentre: { value: phone ? V2(0, -0.85) : V2(0.75, -0.05) },
    uTime: { value: 0 }, uGrain: { value: 0.04 }, uScroll: { value: 0 },
    uSteps: { value: tier.steps }, uInk: { value: colour('ink') },
    uSand: { value: colour('sand') }, uCoral: { value: colour('coral') },
  };
  const scene = new THREE.Scene();
  const mesh = new THREE.Mesh(makeTriangle(), new THREE.ShaderMaterial({
    uniforms: u, vertexShader: FULL_VERT, depthTest: false,
    fragmentShader: finish + frag }));
  mesh.frustumCulled = false;
  scene.add(mesh);
  const num = (k, d) => (Q.has(k) ? +Q.get(k) : d);
  const aim = V2(num('mx', 0.35), num('my', 0.1));
  addEventListener('pointermove', (e) => aim.set(
    (e.clientX / innerWidth - 0.5) * 2, -(e.clientY / innerHeight - 0.5) * 2));
  loop(stage, (t, dt) => {
    ease(st, dt);
    const k = stage.still ? 1 : 1 - Math.exp(-dt * 4);
    u.uTilt.value.x += (aim.x + st.smooth * 1.2 - u.uTilt.value.x) * k;
    u.uTilt.value.y += (aim.y - st.smooth * 0.6 - u.uTilt.value.y) * k;
    u.uScroll.value = st.smooth;
    u.uTime.value = t;
    u.uRes.value.set(size.w, size.h);
    renderer.render(scene, camera);
  });
}
