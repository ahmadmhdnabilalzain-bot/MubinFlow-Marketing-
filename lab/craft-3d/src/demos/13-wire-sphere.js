// Wireframe sphere (the Fabric pattern): latitude-longitude wire, even
// 1 px lines, displaced in the vertex shader, faded with depth.
import {
  BufferAttribute, BufferGeometry, Color, LineSegments, PerspectiveCamera,
  Scene, ShaderMaterial, WebGLRenderer, SRGBColorSpace,
} from 'three';
import { detectTier, pickDpr, watchVisible } from '../lib/tier.js';
import { note } from '../lib/run.js';

const tier = detectTier();
const low = tier.name === 'low';
const canvas = document.getElementById('c');
const renderer = new WebGLRenderer({ canvas, antialias: true });
renderer.outputColorSpace = SRGBColorSpace;
const scene = new Scene();
const BG = '#f2efe8';
scene.background = new Color(BG);
const camera = new PerspectiveCamera(32, 1, 0.1, 50);

// Meridians and parallels as short segments on a unit sphere.
const MER = low ? 28 : 40, PAR = low ? 18 : 26, STEP = low ? 64 : 128;
const pts = [];
const at = (lat, lon) => [Math.cos(lat) * Math.cos(lon), Math.sin(lat),
  Math.cos(lat) * Math.sin(lon)];
for (let m = 0; m < MER; m++) {
  const lon = (m / MER) * Math.PI * 2;
  for (let i = 0; i < STEP / 2; i++) {
    const a = -Math.PI / 2 + (i / (STEP / 2)) * Math.PI;
    const b = -Math.PI / 2 + ((i + 1) / (STEP / 2)) * Math.PI;
    pts.push(...at(a, lon), ...at(b, lon));
  }
}
for (let p = 1; p < PAR; p++) {
  const lat = -Math.PI / 2 + (p / PAR) * Math.PI;
  for (let i = 0; i < STEP; i++) {
    pts.push(...at(lat, (i / STEP) * Math.PI * 2),
      ...at(lat, ((i + 1) / STEP) * Math.PI * 2));
  }
}
const geo = new BufferGeometry();
geo.setAttribute('position', new BufferAttribute(new Float32Array(pts), 3));
const mat = new ShaderMaterial({
  transparent: true, depthWrite: false,
  uniforms: { t: { value: 0 }, ink: { value: new Color('#e8431a') },
    near: { value: 8 }, far: { value: 11 } },
  vertexShader: /* glsl */`
    uniform float t; uniform float near, far; varying float vFade;
    void main() {
      vec3 p = position;
      // Smooth low-frequency swell: radius moves a few percent only.
      float k = 1.0 + 0.05 * sin(p.x * 2.0 + t) * cos(p.y * 1.7 - t * 0.8)
        + 0.03 * sin(p.z * 2.6 + t * 0.6);
      vec4 mv = modelViewMatrix * vec4(p * k * 1.6, 1.0);
      // Depth fade: the far side of the wire dims to a quiet ghost.
      vFade = mix(0.16, 1.0, smoothstep(far, near, -mv.z));
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: /* glsl */`
    uniform vec3 ink; varying float vFade;
    void main() { gl_FragColor = vec4(ink, vFade); }`,
});
const line = new LineSegments(geo, mat);
line.rotation.z = 0.35;
scene.add(line);

function fit() {
  const dpr = Math.max(pickDpr(tier, innerWidth, innerHeight),
    Math.min(2, devicePixelRatio));
  renderer.setPixelRatio(Math.min(dpr, 2));
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  const wide = camera.aspect > 1.1;
  camera.position.set(0, 0, wide ? 9 : 14.5);
  // Wide: copy sits left, sphere right. Narrow: copy on top, sphere low.
  line.position.set(wide ? 2.1 : 0, wide ? 0 : -1.5, 0);
  mat.uniforms.near.value = camera.position.z - 1.8;
  mat.uniforms.far.value = camera.position.z + 1.8;
  camera.updateProjectionMatrix();
}
addEventListener('resize', fit);
fit();
let n = 0;
// Off screen or in a hidden tab nothing is drawn; reduced motion draws a
// few still frames and stops.
const reducedMotion = tier.reduce;
let on = !document.hidden;
watchVisible(canvas, (visible) => { on = visible; });
renderer.setAnimationLoop((now) => {
  if (!on) return;
  const t = reducedMotion ? 0 : now / 1000;
  mat.uniforms.t.value = t;
  line.rotation.y = t * 0.12;
  renderer.render(scene, camera);
  if (++n === 3) window.__ready = true;
  if (reducedMotion && n >= 3) renderer.setAnimationLoop(null);
  note(`${pts.length / 6} edges | ${tier.name}`);
});
