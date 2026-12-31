// Runs one scene of presets.mjs: renderer, camera path, frame loop.
// `play(canvas, id)` returns { frame(t) } so a still can be taken at an
// exact time; with `live` the loop runs by itself.
import * as THREE from 'three';
import { SCENES } from './presets.mjs';

export function play(canvas, id, live = false) {
  const def = SCENES.find((s) => s.id === id);
  if (!def) throw new Error(`unknown scene: ${id}`);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true,
    preserveDrawingBuffer: true });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = def.exposure;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(def.bg);
  if (def.fog) scene.fog = new THREE.Fog(...def.fog);
  const cam = new THREE.PerspectiveCamera(50, 1, 0.1, 1200);
  def.build(scene);
  const skies = [];
  const lands = [];
  scene.traverse((o) => {
    if (o.userData.isSky) skies.push(o);
    if (o.userData.h) lands.push(o.userData.h);
  });
  if (skies.length) {
    const pm = new THREE.PMREMGenerator(renderer);
    const only = new THREE.Scene();
    for (const k of skies) only.add(k.clone());
    scene.environment = pm.fromScene(only, 0.02, 0.1, 1000).texture;
  }
  const ticks = [];
  scene.traverse((o) => { if (o.userData.tick) ticks.push(o.userData.tick); });
  const [px, py, pz] = def.cam.p;
  const look = new THREE.Vector3(...def.cam.l);
  const frame = (t) => {
    const g = def.cam.g;
    cam.position.set(px + Math.sin(t * g) * 2.4, py + Math.sin(t * g * 0.7)
      * 0.4, pz - Math.cos(t * g) * 0.8);
    const floor = Math.max(...lands.map((h) => h(cam.position.x,
      cam.position.z)), -1e9) + 2;
    if (cam.position.y < floor) cam.position.y = floor;
    cam.lookAt(look);
    ticks.forEach((f) => f(t));
    renderer.setSize(canvas.clientWidth || 960, canvas.clientHeight || 540,
      false);
    cam.aspect = renderer.domElement.width / renderer.domElement.height;
    cam.updateProjectionMatrix();
    renderer.render(scene, cam);
  };
  if (live) {
    const loop = (ms) => { frame(ms / 1000); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
  return { frame, scene, renderer };
}
