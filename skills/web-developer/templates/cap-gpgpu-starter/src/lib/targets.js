// Target shapes: each returns n * 4 floats (x, y, z, tone).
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

