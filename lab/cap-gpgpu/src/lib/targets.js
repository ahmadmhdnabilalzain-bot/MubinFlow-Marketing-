// Target generators. Every one returns a Float32Array of n * 4 floats:
// x, y, z in world units and a tone 0..1 (colour ramp). n = size * size.
import { Box3, Matrix4, Vector3, Euler } from 'three';
import { GLTFLoader } from '@add/loaders/GLTFLoader.js';
import { MeshSurfaceSampler } from '@add/math/MeshSurfaceSampler.js';

// Seeded RNG: the same shape on every load, so stills are repeatable.
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function sphere(n, radius, seed = 1) {
  const r = rng(seed);
  const out = new Float32Array(n * 4);
  for (let i = 0; i < n; i += 1) {
    const y = 1 - 2 * ((i + 0.5) / n);                 // fibonacci lattice
    const ring = Math.sqrt(1 - y * y);
    const a = i * 2.399963229728653;
    const shell = radius * (1 + (r() - 0.5) * 0.06);
    out.set([Math.cos(a) * ring * shell, y * shell,
      Math.sin(a) * ring * shell, 0.4 + y * 0.12], i * 4);
  }
  return out;
}

// Loose cloud in a box: the "before" state of an assembly.
export function cloud(n, w, h, d, seed = 2) {
  const r = rng(seed);
  const out = new Float32Array(n * 4);
  for (let i = 0; i < n; i += 1) {
    out.set([(r() - 0.5) * w, (r() - 0.5) * h, (r() - 0.5) * d, r()], i * 4);
  }
  return out;
}

// Pick n of the lit pixels of a canvas, mapped to a plane `width` wide.
function fromMask(ctx, w, h, n, width, seed) {
  const px = ctx.getImageData(0, 0, w, h).data;
  const lit = [];
  for (let i = 0; i < w * h; i += 1) if (px[i * 4 + 3] > 128) lit.push(i);
  const r = rng(seed);
  const k = width / w;
  const out = new Float32Array(n * 4);
  for (let i = 0; i < n; i += 1) {
    const at = lit[Math.floor(r() * lit.length)];
    const x = (at % w) + r() - 0.5;
    const y = Math.floor(at / w) + r() - 0.5;
    out.set([(x - w / 2) * k, -(y - h / 2) * k, (r() - 0.5) * 0.12,
      0.55 + r() * 0.3], i * 4);
  }
  return out;
}

export async function text(n, lines, width, seed = 3) {
  await document.fonts.ready;
  const size = 360;
  const cv = document.createElement('canvas');
  cv.width = 1400;
  cv.height = Math.round(size * 1.05 * lines.length) + 40;
  const ctx = cv.getContext('2d');
  ctx.font = `800 ${size}px system-ui, "Helvetica Neue", Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f4efe6';
  lines.forEach((ln, i) => ctx.fillText(ln, 700, 20 + size * 0.55
    + i * size * 1.05));
  const widest = Math.max(...lines.map((l) => ctx.measureText(l).width));
  return { data: fromMask(ctx, cv.width, cv.height, n, width * cv.width
    / widest, seed), height: width * cv.height / widest };
}

const area = (g) => {
  const p = g.attributes.position;
  const ix = g.index;
  const a = new Vector3(), b = new Vector3(), c = new Vector3();
  let sum = 0;
  const tri = ix ? ix.count / 3 : p.count / 3;
  for (let t = 0; t < tri; t += 1) {
    const f = (k) => (ix ? ix.getX(t * 3 + k) : t * 3 + k);
    a.fromBufferAttribute(p, f(0));
    b.fromBufferAttribute(p, f(1));
    c.fromBufferAttribute(p, f(2));
    sum += b.sub(a).cross(c.sub(a)).length() / 2;
  }
  return sum;
};

// Sample the surface of every mesh in a glTF, area weighted, fitted to
// a {w, h} box of world units. The mesh index becomes the tone, so parts
// (body, lens, strap) keep their own colour.
export async function mesh(n, url, box, turn = -0.55, seed = 4) {
  const gltf = await new GLTFLoader().loadAsync(url);
  gltf.scene.updateMatrixWorld(true);
  const parts = [];
  gltf.scene.traverse((o) => {
    if (!o.isMesh) return;
    const g = o.geometry.clone().applyMatrix4(o.matrixWorld);
    const strap = /strap/i.test(o.material.name);
    parts.push({ g, area: area(g), tone: parts.length,
      weight: strap ? 0.3 : 1 });
  });
  const total = parts.reduce((s, p) => s + p.area * p.weight, 0);
  const r = rng(seed);
  const out = new Float32Array(n * 4);
  const v = new Vector3();
  let at = 0;
  parts.forEach((p, k) => {
    const share = k === parts.length - 1 ? n - at
      : Math.round((n * p.area * p.weight) / total);
    const s = new MeshSurfaceSampler({ geometry: p.g }).build();
    s.setRandomGenerator(r);
    for (let i = 0; i < share && at < n; i += 1, at += 1) {
      s.sample(v);
      out.set([v.x, v.y, v.z, p.tone / Math.max(1, parts.length - 1)], at * 4);
    }
  });
  return fit(out, box, turn);
}

function fit(out, box_, turn) {
  const rot = new Matrix4().makeRotationFromEuler(new Euler(0.12, turn, 0));
  const v = new Vector3();
  const box = new Box3();
  for (let i = 0; i < out.length; i += 4) {
    v.set(out[i], out[i + 1], out[i + 2]).applyMatrix4(rot);
    out.set([v.x, v.y, v.z], i);
    if (out[i + 3] > 0.01) box.expandByPoint(v);
  }
  const c = box.getCenter(new Vector3());
  const k = Math.min(box_.h / (box.max.y - box.min.y),
    box_.w / (box.max.x - box.min.x));
  for (let i = 0; i < out.length; i += 4) {
    out[i] = (out[i] - c.x) * k;
    out[i + 1] = (out[i + 1] - c.y) * k;
    out[i + 2] = (out[i + 2] - c.z) * k;
  }
  return out;
}

// A picture as a plane of points. Particle i takes pixel i of the image
// resampled to w x h cells (w * h <= n; spares repeat random pixels).
// Positions fill a unit square: scale it with uScale to any screen size.
// Returns positions, 8-bit colours and a stagger that sweeps left to
// right with some randomness, so the picture assembles as a wave.
export function image(img, n, seed = 6) {
  const aspect = img.naturalWidth / img.naturalHeight;
  const w = Math.floor(Math.sqrt(n * aspect));
  const h = Math.floor(n / w);
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, w, h);
  const px = ctx.getImageData(0, 0, w, h).data;
  const r = rng(seed);
  const pos = new Float32Array(n * 4);
  const col = new Uint8Array(n * 4);
  const sweep = new Float32Array(n * 4);
  for (let i = 0; i < n; i += 1) {
    const k = i < w * h ? i : Math.floor(r() * w * h);
    const x = k % w;
    const y = Math.floor(k / w);
    pos.set([(x + 0.5) / w - 0.5, 0.5 - (y + 0.5) / h, 0, 0.5], i * 4);
    col.set([px[k * 4], px[k * 4 + 1], px[k * 4 + 2], 255], i * 4);
    sweep[i * 4] = 0.55 * r() + 0.45 * (x / w);
  }
  return { pos, col, sweep, w, h };
}
