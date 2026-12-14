import {
  CanvasTexture, Group, Mesh, PlaneGeometry, MeshBasicMaterial,
  CircleGeometry, SRGBColorSpace,
} from 'three';
import { ART, LABELS, W, H } from './card-art.js';

const LANES = [0, 0.42, -0.4, 0.24, -0.22];
const sstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function tick(mat) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d');
  x.fillStyle = '#4fbfa3'; x.beginPath(); x.arc(64, 64, 60, 0, 7);
  x.fill(); x.strokeStyle = '#10151c'; x.lineWidth = 12;
  x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath();
  x.moveTo(36, 66); x.lineTo(56, 86); x.lineTo(94, 44); x.stroke();
  mat.map = new CanvasTexture(c); mat.map.colorSpace = SRGBColorSpace;
}

// Lit side top-left, shade side bottom-right, and a thin rim line.
function lit(x, rtl) {
  x.globalCompositeOperation = 'source-atop';
  const g = x.createLinearGradient(rtl ? W : 0, 0, rtl ? 0 : W, H);
  g.addColorStop(0, 'rgba(255,255,255,.3)');
  g.addColorStop(0.45, 'rgba(255,255,255,0)');
  g.addColorStop(1, 'rgba(0,0,0,.3)');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.globalCompositeOperation = 'source-over';
  x.strokeStyle = 'rgba(255,255,255,.6)'; x.lineWidth = 3;
  x.beginPath(); x.roundRect(1.5, 1.5, W - 3, H - 3, 33); x.stroke();
}

function shadowTex() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 8, 64, 64, 62);
  g.addColorStop(0, 'rgba(0,0,0,.75)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  return new CanvasTexture(c);
}

export function makeCards(labels, rtl) {
  const group = new Group();
  const cards = ART.map((fn, i) => {
    const c = document.createElement('canvas');
    c.width = W * 2; c.height = H * 2;
    const x = c.getContext('2d'); x.scale(2, 2);
    fn(x, LABELS[i].map((k) => labels[k]), rtl);
    lit(x, rtl);
    const map = new CanvasTexture(c); map.colorSpace = SRGBColorSpace;
    map.anisotropy = 4;
    const m = new MeshBasicMaterial({ map, transparent: true,
      depthWrite: false, depthTest: false });
    const mesh = new Mesh(new PlaneGeometry(0.46, 0.575), m);
    const sm = new MeshBasicMaterial({ map: shadowTex(), transparent: true,
      depthWrite: false, depthTest: false });
    const shadow = new Mesh(new PlaneGeometry(0.66, 0.78), sm);
    shadow.position.set(0.02, -0.055, -0.004); mesh.add(shadow);
    const bm = new MeshBasicMaterial({ transparent: true,
      depthWrite: false, depthTest: false }); tick(bm);
    const badge = new Mesh(new CircleGeometry(0.06, 24), bm);
    badge.position.set(0.19, 0.25, 0.01); mesh.add(badge);
    group.add(mesh);
    return { mesh, badge, m, a: 0, i, sm };
  });
  return { group, cards, vis: 1 };
}

// Flow-space motion: cards ride the strands, parked card waits.
export function stepCards(set, o) {
  const { dt, t, gate, half, dir, portrait, across, state, span } = o;
  const start = gate - span - 0.2; const end = half * 1.15;
  const L = end - start; const v = 0.17;
  const parkOn = state.beat === 4 && !state.approved;
  set.vis += ((state.beat === 3 ? 0 : 1) - set.vis)
    * (1 - Math.exp(-dt * 5));
  set.cards.forEach((k) => {
    if (k.init === undefined) {
      k.init = 1; k.a = start + (k.i + 0.5) * (L / 5.2);
    }
    if (k.i === 0) {
      if (parkOn) { k.a += (gate - k.a) * (1 - Math.exp(-dt * 2.2)); }
      else if (state.approved && !k.rel) k.a += dt * 0.9;
      else k.a += dt * v;
      if (!state.approved) k.rel = false;
      if (k.a > end) {
        k.a = start; k.rel = state.approved;
      }
    } else {
      k.a += dt * v;
      if (k.a > end) k.a = start;
    }
    if (state.kick > 0.01 && k.i === 0) k.a -= state.kick * dt * 1.6;
    const parked = k.i === 0 && parkOn;
    const w = sstep(gate - 0.22, gate + 0.12, k.a);
    const lane = parked ? 0 : LANES[k.i] * across;
    const x = k.a; const z = parked ? 0.8 : 0.18 + 0.05 * k.i;
    const pk = portrait ? 1.08 : 1.35;
    const sc = (portrait ? 0.78 : 1) * (parked ? pk : 1);
    k.mesh.scale.setScalar(sc);
    if (portrait) k.mesh.position.set(lane, -x, z);
    else k.mesh.position.set(x * dir, lane, z);
    const tilt = (1 - w) * 0.55 * (parked ? 0 : 1);
    k.mesh.rotation.set(portrait ? tilt : 0, portrait ? 0 : -tilt * dir,
      Math.sin(t * 0.6 + k.i) * 0.03);
    const lit = 0.72 + 0.28 * w;
    const vf = sstep(start + 0.1, start + 0.7, k.a);
    const ef = parked ? 1 : 1 - sstep(half - 0.7 * sc, half - 0.34 * sc,
      Math.abs(x));
    k.m.color.setScalar(lit);
    k.m.opacity = parked ? set.vis * vf
      : (0.8 + 0.2 * w) * vf * ef * set.vis;
    k.badge.scale.setScalar(k.i === 0 && !state.approved ? 0.001
      : Math.max(0.001, w));
    k.badge.material.opacity = k.m.opacity;
    k.sm.opacity = k.m.opacity * 0.85;
    k.mesh.visible = k.m.opacity > 0.01;
  });
}
