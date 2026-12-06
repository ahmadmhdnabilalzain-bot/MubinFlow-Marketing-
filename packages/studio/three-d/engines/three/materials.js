// Procedural textures and materials for the Three.js engine. No file
// from outside: noise is generated from the shot seed.
import * as THREE from "three";

const col = (hex) => new THREE.Color(hex);
const clamp01 = (v) => Math.min(1, Math.max(0, v));

function rngFrom(seed) {
  let a = seed >>> 0;
  return () => ((a = (Math.imul(a, 1664525) + 1013904223) >>> 0) /
    4294967296);
}

/** Tileable fractal value noise, 0..1, n by n. */
export function fractal(seed, n = 256) {
  const rnd = rngFrom(seed), out = new Float32Array(n * n);
  const s = (t) => t * t * (3 - 2 * t);
  let amp = 1, total = 0;
  for (const cells of [4, 8, 16, 32, 64]) {
    const g = Array.from({ length: cells * cells }, rnd);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const fx = (x / n) * cells, fy = (y / n) * cells;
      const x0 = Math.floor(fx), y0 = Math.floor(fy);
      const tx = s(fx - x0), ty = s(fy - y0);
      const v = (i, j) => g[(j % cells) * cells + (i % cells)];
      out[y * n + x] += amp * (v(x0, y0) * (1 - tx) * (1 - ty)
        + v(x0 + 1, y0) * tx * (1 - ty) + v(x0, y0 + 1) * (1 - tx) * ty
        + v(x0 + 1, y0 + 1) * tx * ty);
    }
    total += amp;
    amp *= 0.55;
  }
  for (let i = 0; i < out.length; i++) out[i] = clamp01((out[i] / total
    - 0.5) * 2.2 + 0.5);
  return out;
}

function greyTexture(values, fn, n = 256) {
  const d = new Uint8Array(n * n * 4);
  for (let i = 0; i < n * n; i++) {
    const c = Math.round(255 * clamp01(fn(values[i])));
    d.set([c, c, c, 255], i * 4);
  }
  const t = new THREE.DataTexture(d, n, n);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}

export function noiseTexture(seed) {
  const v = fractal(seed ^ 0x9e37, 128);
  const t = greyTexture(v, (x) => 0.2 + 0.8 * x, 128);
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = false;
  return t;
}

/** Roughness and colour maps that vary across a surface. */
function variationMaps(m, seed, tile) {
  const out = {};
  const rep = (t) => { t.repeat.set(tile, tile); return t; };
  if (m.roughnessVariation > 0) {
    const k = m.roughnessVariation;
    out.roughnessMap = rep(greyTexture(fractal(seed + 11),
      (x) => 1 - k * (1 - x)));
  }
  if (m.colorVariation > 0) {
    const k = m.colorVariation;
    out.map = rep(greyTexture(fractal(seed + 23), (x) => 1 - k * (1 - x)));
    out.map.colorSpace = THREE.SRGBColorSpace;
  }
  return out;
}

export function material(m, opts = {}) {
  const rv = m.roughnessVariation, cv = m.colorVariation;
  const p = new THREE.MeshPhysicalMaterial({
    color: opts.white ? 0xffffff : col(m.baseColor),
    roughness: Math.min(1, m.roughness / (1 - rv / 2)),
    metalness: m.metallic,
    clearcoat: m.clearcoat,
    // A point light on a perfect coat is a hot dot that turns into a
    // bright disc when out of focus; area lights would not do that.
    clearcoatRoughness: Math.max(0.1, m.clearcoatRoughness),
  });
  if (cv > 0 && !opts.white) p.color.multiplyScalar(1 / (1 - cv / 2));
  if (m.bumpStrength > 0) {
    const t = opts.noise;
    t.repeat.set(opts.repeat ?? 4, opts.repeat ?? 4);
    p.bumpMap = t;
    p.bumpScale = m.bumpStrength * (opts.bumpGain ?? 1);
  }
  if ((rv > 0 || cv > 0) && opts.tile) {
    Object.assign(p, variationMaps(m, opts.seed ?? 1, opts.tile));
  }
  return p;
}

/** The face and rim of a model that brings its own materials. */
export async function partMaterial(part, ctx) {
  const m = part.material;
  const p = material(m, { noise: ctx.noise, repeat: 8, seed: ctx.seed,
    tile: 2 });
  p.userData.flatGlass = m.clearcoat >= 0.9;
  if (part.texture) {
    const t = await ctx.loader.loadAsync(ctx.texBase + part.texture);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    p.map = t;
    if (part.glow > 0) {
      p.emissiveMap = t;
      p.emissive = new THREE.Color(0xffffff);
      p.emissiveIntensity = part.glow;
    }
  }
  return p;
}
