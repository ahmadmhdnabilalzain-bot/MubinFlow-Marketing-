import * as THREE from 'three';
import { createStage, loop, makeTriangle, usePoster, FULL_VERT }
  from '../lib/stage.js';
import { colour } from '../lib/palette.js';
import { makeMatcap } from '../lib/matcap.js';
import finish from '../glsl/finish.glsl?raw';
import frag from '../glsl/04-blob.frag?raw';

// Demo 4: raymarched smooth-union blob, matcap + iridescent fresnel.
const Q = new URLSearchParams(location.search);
const stage = createStage(document.getElementById('c'), { lowScale: 0.7 });
if (!usePoster(stage)) start();

function start() {
  const { renderer, camera, size, tier } = stage;
  const u = {
    uMat: { value: makeMatcap() }, uRes: { value: new THREE.Vector2() },
    uMouse: { value: new THREE.Vector2(0.4, 0.1) }, uTime: { value: 0 },
    uGrain: { value: 0.04 }, uSteps: { value: tier.steps },
  };
  for (const k of ['ink', 'deep', 'coral', 'rose', 'sand']) {
    u['u' + k[0].toUpperCase() + k.slice(1)] = { value: colour(k) };
  }
  const scene = new THREE.Scene();
  const mesh = new THREE.Mesh(makeTriangle(), new THREE.ShaderMaterial({
    uniforms: u, vertexShader: FULL_VERT, depthTest: false,
    fragmentShader: finish + frag }));
  mesh.frustumCulled = false;
  scene.add(mesh);
  const aim = new THREE.Vector2(0.4, 0.1);
  if (Q.has('mx')) aim.set(+Q.get('mx'), +Q.get('my'));
  addEventListener('pointermove', (e) => {
    aim.set((e.clientX / innerWidth - 0.5) * 2,
      -(e.clientY / innerHeight - 0.5) * 2);
  });
  loop(stage, (t, dt) => {
    u.uMouse.value.lerp(aim, stage.still ? 1 : 1 - Math.exp(-dt * 5));
    u.uTime.value = t + 2;
    u.uRes.value.set(size.w, size.h);
    renderer.render(scene, camera);
  });
}
