// Pure measurements for site-bar-check: voids, sizes, ratios.
// Nothing here touches a browser, so every function has a unit test.

export const MAX_EMPTY = 1 / 3;
export const MAX_SIZES = 7;
export const MIN_TYPE_RATIO = 4;

// Runs inside the page (self-contained). A cell is flat when its
// luminance range is within tol: no text edge, no image detail.
export function flatGrid(data, w, h, cell, tol) {
  const cols = Math.ceil(w / cell);
  const rows = Math.ceil(h / cell);
  const lo = new Float32Array(cols * rows).fill(255);
  const hi = new Float32Array(cols * rows).fill(0);
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const i = (y * w + x) * 4;
      const l = 0.3 * data[i] + 0.59 * data[i + 1] + 0.11 * data[i + 2];
      const c = Math.floor(y / cell) * cols + Math.floor(x / cell);
      if (l < lo[c]) lo[c] = l;
      if (l > hi[c]) hi[c] = l;
    }
  }
  const flat = Array.from(lo, (v, c) => (hi[c] - v <= tol ? 1 : 0));
  return { cols, rows, flat };
}

// Largest all-flat rectangle in a cols x rows grid (histogram method).
export function maxEmptyRect(flat, cols, rows) {
  const heights = new Array(cols).fill(0);
  let best = { area: 0, x: 0, y: 0, w: 0, h: 0 };
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      heights[c] = flat[r * cols + c] ? heights[c] + 1 : 0;
    }
    const row = bestInRow(heights, r);
    if (row.area > best.area) best = row;
  }
  return best;
}

function bestInRow(heights, r) {
  const stack = [];
  let best = { area: 0, x: 0, y: 0, w: 0, h: 0 };
  for (let c = 0; c <= heights.length; c += 1) {
    const cur = c === heights.length ? 0 : heights[c];
    let start = c;
    while (stack.length && stack[stack.length - 1].h >= cur) {
      const top = stack.pop();
      const area = top.h * (c - top.x);
      if (area > best.area) {
        best = { area, x: top.x, y: r - top.h + 1, w: c - top.x, h: top.h };
      }
      start = top.x;
    }
    stack.push({ x: start, h: cur });
  }
  return best;
}

export function emptyFraction(rect, cols, rows) {
  return rect.area / (cols * rows);
}

// Distinct sizes after rounding to whole pixels (fluid type adds noise).
export function distinctSizes(sizes) {
  return [...new Set(sizes.map((s) => Math.round(s)))].sort((a, b) => a - b);
}

// The size carrying the most characters is the body size.
export function dominantSize(entries) {
  let best = null;
  for (const e of entries) if (!best || e.chars > best.chars) best = e;
  return best ? best.size : null;
}

export function typeRatio(headline, body) {
  if (!headline || !body) return null;
  return Math.round((headline / body) * 100) / 100;
}

// Which scroll offsets to visit. Even index = full step (screenshot).
export function nextStop(current, viewport, maxScroll) {
  return Math.min(current + viewport / 2, maxScroll);
}

export function percent(fraction) {
  return `${Math.round(fraction * 1000) / 10}%`;
}

// Merge two text readings (top of page and end of tour): a hero that
// fades out on scroll is still seen at the top.
export function mergeText(a, b) {
  const sizes = new Map();
  for (const e of [...a.entries, ...b.entries]) {
    sizes.set(e.size, Math.max(sizes.get(e.size) || 0, e.chars));
  }
  const heads = [a.h1, b.h1].filter((v) => v);
  return {
    entries: [...sizes].map(([size, chars]) => ({ size, chars })),
    h1: heads.length ? Math.max(...heads) : null,
    text: `${a.text}\n${b.text}`,
    dir: a.dir,
  };
}
