// Light field on canvas; frosted panel stack in CSS (the Umbrel pattern).
import {
  AdditiveBlending, CanvasTexture, Color, Mesh, MeshBasicMaterial,
  OrthographicCamera, PlaneGeometry, Scene, WebGLRenderer, SRGBColorSpace,
} from 'three';
import { detectTier, pickDpr, watchVisible } from '../lib/tier.js';
import { note } from '../lib/run.js';

const tier = detectTier();
const canvas = document.getElementById('c');
const r = new WebGLRenderer({ canvas });
r.outputColorSpace = SRGBColorSpace;
const dpr = pickDpr(tier, innerWidth, innerHeight);
r.setPixelRatio(Math.min(dpr, 1.25));
r.setSize(innerWidth, innerHeight, false);
const scene = new Scene();
scene.background = new Color('#08080a');
const aspect = innerWidth / innerHeight;
const cam = new OrthographicCamera(-5 * aspect, 5 * aspect, 5, -5, 0, 10);
cam.position.z = 5;
const cols = ['#2438ff', '#ff4fa3', '#31d6b0', '#ffb347'];
// Soft radial glows: a gradient texture on additive planes, not discs.
const glow = (c) => {
  const k = document.createElement('canvas');
  k.width = k.height = 256;
  const g = k.getContext('2d'), grd = g.createRadialGradient(128, 128, 0,
    128, 128, 128);
  grd.addColorStop(0, c); grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
  const t = new CanvasTexture(k); t.colorSpace = SRGBColorSpace;
  return t;
};
const orbs = cols.map((c, i) => {
  const m = new Mesh(new PlaneGeometry(6 + i, 6 + i),
    new MeshBasicMaterial({ map: glow(c), blending: AdditiveBlending,
      transparent: true, depthWrite: false, opacity: 0.55 }));
  scene.add(m);
  return m;
});
let n = 0;
// Off screen or in a hidden tab nothing is drawn; reduced motion draws a
// few still frames and stops.
const reducedMotion = tier.reduce;
let on = !document.hidden;
watchVisible(canvas, (visible) => { on = visible; });
r.setAnimationLoop((now) => {
  if (!on) return;
  const t = reducedMotion ? 0 : now / 1000;
  orbs.forEach((o, i) => o.position.set(
    Math.sin(t * 0.3 + i * 1.7) * 4 * aspect * 0.5,
    Math.cos(t * 0.25 + i * 2.3) * 2.8, -i));
  r.render(scene, cam);
  if (++n === 3) window.__ready = true;
  if (reducedMotion && n >= 3) r.setAnimationLoop(null);
  note(`light field | ${tier.name}`);
});
