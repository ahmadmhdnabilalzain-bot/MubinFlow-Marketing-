// Deliberately naive baseline: three.js in the entry chunk, eager
// everything, full device pixel ratio, no poster, canvas sized by JS
// after the model arrives (so the content below shifts).
import { mountModel } from './lib/model-scene.js';

const canvas = document.getElementById('c');
const q = new URLSearchParams(location.search);
const h = await mountModel(canvas, {
  glb: '/models/camera/Camera_01_1k.gltf', budget: false,
  naive: true, loadMs: +(q.get('load') || 0),
});
canvas.style.height = '100vh';
h.fit();
performance.mark('scene-ready');
window.__ready = true;
