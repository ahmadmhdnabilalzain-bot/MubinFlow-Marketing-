// Generative wireframe sphere (the Fabric pattern): CPU-displaced edges.
import {
  Color, IcosahedronGeometry, LineBasicMaterial, LineSegments, Scene,
  PerspectiveCamera, WebGLRenderer, WireframeGeometry, SRGBColorSpace,
} from 'three';
import { detectTier, pickDpr } from '../lib/tier.js';
import { note } from '../lib/run.js';

const tier = detectTier();
const canvas = document.getElementById('c');
const renderer = new WebGLRenderer({ canvas, antialias: tier.msaa > 0 });
renderer.outputColorSpace = SRGBColorSpace;
renderer.setPixelRatio(pickDpr(tier, innerWidth, innerHeight));
renderer.setSize(innerWidth, innerHeight, false);
const scene = new Scene();
scene.background = new Color('#f2efe8');
const camera = new PerspectiveCamera(32, innerWidth / innerHeight, 0.1, 50);
camera.position.set(0, 0, innerWidth < 700 ? 13 : 8.5);
// Detail 6 on phones, 12 on desktop: segment count is the budget.
const base = new IcosahedronGeometry(1.6, tier.name === 'low' ? 6 : 12);
const geo = new WireframeGeometry(base);
const rest = geo.attributes.position.array.slice();
const line = new LineSegments(geo, new LineBasicMaterial({
  color: '#ff5a1f', transparent: true, opacity: 0.85 }));
scene.add(line);
const pos = geo.attributes.position;
const noise = (x, y, z, t) =>
  Math.sin(x * 2.1 + t) * Math.cos(y * 1.7 - t * 0.8)
  + Math.sin(z * 2.6 + t * 0.6) * 0.6;
let n = 0;
renderer.setAnimationLoop((now) => {
  const t = now / 1000;
  for (let i = 0; i < pos.count; i++) {
    const x = rest[i * 3], y = rest[i * 3 + 1], z = rest[i * 3 + 2];
    const k = 1 + 0.12 * noise(x, y, z, t);
    pos.setXYZ(i, x * k, y * k, z * k);
  }
  pos.needsUpdate = true;
  line.rotation.y = t * 0.12;
  renderer.render(scene, camera);
  if (++n === 3) window.__ready = true;
  note(`${pos.count / 2} edges | ${tier.name}`);
});
