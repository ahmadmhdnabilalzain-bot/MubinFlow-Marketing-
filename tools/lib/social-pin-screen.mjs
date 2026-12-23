// Our own screen on a photographed monitor (LEDGER 4zd): the picture
// model leaves the screen blank and evenly lit; its four corners are found
// (or marked and checked) and the filed screen is laid there in
// perspective, under the photograph's own light, grain and reflections.
import { createRequire } from 'node:module';
import { inventedForm } from './social-monitor-forms.mjs';

const sharp = createRequire(new URL(
  '../../packages/asset-pipe/package.json', import.meta.url))('sharp');

const raw = async (image) => {
  const { data, info } = await sharp(image).removeAlpha().raw()
    .toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height };
};

// a blank lit screen: bright and near grey
function lit({ data }, i) {
  const [r, g, b] = [data[i * 3], data[i * 3 + 1], data[i * 3 + 2]];
  return Math.min(r, g, b) > 165 && Math.max(r, g, b) - Math.min(r, g, b)
    < 40;
}

// one patch of lit pixels, with its outermost point towards each corner
function patch(img, seen, start) {
  const { w, h } = img;
  const stack = [start];
  const best = [[1e9], [-1e9], [-1e9], [1e9]];
  const pixels = [];
  seen[start] = 1;
  while (stack.length) {
    const i = stack.pop();
    const x = i % w, y = (i - x) / w;
    pixels.push([x, y]);
    [x + y, x - y, x + y, x - y].forEach((v, k) => {
      if (k === 0 || k === 3 ? v < best[k][0] : v > best[k][0]) {
        best[k] = [v, x, y];
      }
    });
    for (const j of [x > 0 && i - 1, x < w - 1 && i + 1, y > 0 && i - w,
      y < h - 1 && i + w]) {
      if (j !== false && !seen[j] && lit(img, j)) {
        seen[j] = 1;
        stack.push(j);
      }
    }
  }
  return { pixels, corners: best.map(([, x, y]) => [x, y]) };
}

const area = (q) => Math.abs(q.reduce((s, [x, y], i) => {
  const [u, v] = q[(i + 1) % 4];
  return s + x * v - u * y;
}, 0)) / 2;

// every lit pixel lies within the four corners: something over a corner
// pulls it inwards and leaves lit screen outside, so it is not guessed
function held({ pixels, corners }) {
  const map = toUnit(corners);
  const out = pixels.filter(([x, y]) => map(x + 0.5, y + 0.5)
    .some((v) => v < -0.012 || v > 1.012));
  return out.length < pixels.length * 0.004;
}

// a phone's corners are round: each side is moved out to the lit pixels
// furthest beyond it, and the corners are where the moved sides meet
function squareUp({ pixels, corners }) {
  const lines = corners.map((a, i) => {
    const b = corners[(i + 1) % 4];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = [(b[1] - a[1]) / len, (a[0] - b[0]) / len];
    const far = pixels.map(([x, y]) => n[0] * x + n[1] * y)
      .sort((p, q) => q - p)[Math.floor(pixels.length * 0.001)];
    return [...n, far];
  });
  return lines.map((l, i) => {
    const m = lines[(i + 3) % 4];
    const d = m[0] * l[1] - m[1] * l[0];
    return [Math.round((m[2] * l[1] - m[1] * l[2]) / d),
      Math.round((m[0] * l[2] - m[2] * l[0]) / d)];
  });
}

// a screen seen face on with something over one side or corner: it is
// the upright rectangle round its lit pixels, and what covers it stays
function squared({ pixels }) {
  const at = (k, f) => pixels.reduce((m, p) => f(m, p[k]), pixels[0][k]);
  const [l, r] = [at(0, Math.min), at(0, Math.max)];
  const [t, b] = [at(1, Math.min), at(1, Math.max)];
  return pixels.length > 0.78 * (r - l + 1) * (b - t + 1)
    ? [[[l, t], [r, t], [r, b], [l, b]]] : [];
}

/** The blank screens of a photograph, left to right, each as its corners
 * (top left, top right, bottom right, bottom left). */
export async function findScreens(image, { least = 0.004,
  faceOn = false, round = false } = {}) {
  const img = await raw(image);
  const seen = new Uint8Array(img.w * img.h);
  const out = [];
  for (let i = 0; i < seen.length; i++) {
    if (seen[i] || !lit(img, i)) continue;
    const p = patch(img, seen, i);
    // a screen fills its own four corners; a lamp or a shirt does not
    const n = p.pixels.length;
    const fill = n / Math.max(1, area(p.corners));
    if (n <= least * seen.length) continue;
    if (round) out.push(...fill > 0.88 ? [squareUp(p)] : []);
    else if (fill > 0.9 && fill < 1.1 && held(p)) out.push(p.corners);
    else if (faceOn) out.push(...squared(p));
  }
  return out.sort((a, b) => a[0][0] - b[0][0]);
}

// the map from a point of the quad to (u, v) in the unit square
function toUnit(quad) {
  const unit = [[0, 0], [1, 0], [1, 1], [0, 1]];
  const rows = quad.flatMap(([x, y], i) => {
    const [u, v] = unit[i];
    return [[x, y, 1, 0, 0, 0, -u * x, -u * y, u],
      [0, 0, 0, x, y, 1, -v * x, -v * y, v]];
  });
  for (let c = 0; c < 8; c++) {
    let p = c;
    for (let r = c + 1; r < 8; r++) {
      if (Math.abs(rows[r][c]) > Math.abs(rows[p][c])) p = r;
    }
    [rows[c], rows[p]] = [rows[p], rows[c]];
    for (let r = 0; r < 8; r++) {
      const f = r === c ? 0 : rows[r][c] / rows[c][c];
      for (let k = c; k < 9; k++) rows[r][k] -= f * rows[c][k];
    }
  }
  const m = rows.map((r, i) => r[8] / r[i]);
  return (x, y) => {
    const d = m[6] * x + m[7] * y + 1;
    return [(m[0] * x + m[1] * y + m[2]) / d,
      (m[3] * x + m[4] * y + m[5]) / d];
  };
}

function checked(q, { w, h }) {
  const inside = q?.length === 4 && q.every(([x, y]) => x >= 0 && y >= 0
    && x < w && y < h);
  const turns = inside && q.map(([x, y], i) => {
    const [a, b] = q[(i + 1) % 4], [c, d] = q[(i + 2) % 4];
    return Math.sign((a - x) * (d - b) - (b - y) * (c - a));
  });
  if (!inside || !turns.every((t) => t > 0) || area(q) < 100) {
    throw new Error(`no screen has these corners: ${JSON.stringify(q)}; `
      + 'mark top left, top right, bottom right, bottom left');
  }
}

// the photograph's usual colour on the blank screen: what white maps to
function white(img, inside) {
  const list = [[], [], []];
  for (const i of inside) {
    for (let c = 0; c < 3; c++) list[c].push(img.data[i * 3 + c]);
  }
  return list.map((v) => v.sort((a, b) => a - b)[Math.floor(v.length * 0.9)]);
}

// a blank screen is near grey: a face in front of it is not, however
// bright, and is left as photographed
const grey = (rgb) => Math.min(1, Math.max(0,
  (42 - (Math.max(...rgb) - Math.min(...rgb))) / 20));

const SUB = [0.25, 0.75];

// the pixels a quad touches, each with its share and screen colour
function samples(img, quad, shot) {
  const map = toUnit(quad);
  const xs = quad.map((p) => p[0]), ys = quad.map((p) => p[1]);
  const out = [];
  for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
    for (let x = Math.floor(Math.min(...xs)); x <= Math.max(...xs); x++) {
      const sum = [0, 0, 0];
      let hit = 0;
      for (const dy of SUB) {
        for (const dx of SUB) {
          const [u, v] = map(x + dx, y + dy);
          if (u < 0 || v < 0 || u > 1 || v > 1) continue;
          const i = (Math.min(shot.h - 1, Math.floor(v * shot.h)) * shot.w
            + Math.min(shot.w - 1, Math.floor(u * shot.w))) * 3;
          for (let c = 0; c < 3; c++) sum[c] += shot.data[i + c];
          hit++;
        }
      }
      if (hit) out.push([y * img.w + x, hit / 4, sum.map((s) => s / hit)]);
    }
  }
  return out;
}

// the top of the screen in the monitor's shape, scaled to the size it is
// seen at so small type does not shimmer
async function fitted(screen, q) {
  const side = (a, b) => Math.hypot(q[a][0] - q[b][0], q[a][1] - q[b][1]);
  const wide = Math.max(side(0, 1), side(3, 2));
  const tall = Math.max(side(0, 3), side(1, 2));
  const { width, height } = await sharp(screen).metadata();
  const w = Math.min(width, Math.round(height * wide / tall));
  const h = Math.min(height, Math.round(w * tall / wide));
  const cut = await sharp(screen).extract({ left: 0, top: 0, width: w,
    height: h }).png().toBuffer();
  return w > wide * 1.5 ? sharp(cut).resize(Math.round(wide * 1.5)).png()
    .toBuffer() : cut;
}

/** The photograph with each screen laid on its corners. Where something
 * darker than the blank screen lies over it (a hand, a cup), it stays. */
export async function pinScreens(photo, pins) {
  const img = await raw(photo);
  const out = Buffer.from(img.data);
  for (const { corners, screen } of pins) {
    checked(corners, img);
    const shot = await raw(await fitted(screen, corners));
    const all = samples(img, corners, shot);
    const top = white(img, all.filter((s) => s[1] === 1).map((s) => s[0]));
    for (const [i, share, rgb] of all) {
      const under = [0, 1, 2].map((c) => img.data[i * 3 + c]);
      const clear = Math.min(1, Math.max(0,
        (Math.min(...under) / Math.max(1, Math.min(...top)) - 0.45) / 0.25))
        * grey(under);
      for (let c = 0; c < 3; c++) {
        // white maps to the photograph's own pixel; glare stays on top
        const made = rgb[c] * under[c] / 255
          + Math.max(0, under[c] - top[c]) * (1 - rgb[c] / 255);
        out[i * 3 + c] = Math.round(under[c]
          + (Math.min(255, made) - under[c]) * share * clear);
      }
    }
  }
  return sharp(out, { raw: { width: img.w, height: img.h, channels: 3 } })
    .png().toBuffer();
}

/** `monitors`, left to right, each `{ screen }` or `{ form }`, with its
 * marked `corners` where they cannot be found. */
export async function pinMonitors(photo, monitors) {
  const need = monitors.filter((m) => !m.corners).length;
  const found = need ? await findScreens(photo) : [];
  if (need && (need !== monitors.length || found.length !== need)) {
    throw new Error(`${monitors.length} monitors and ${found.length} blank `
      + 'screens found: mark the corners of every one');
  }
  return pinScreens(photo, await Promise.all(monitors.map(
    async (m, i) => ({ corners: m.corners ?? found[i],
      screen: m.screen ?? await inventedForm(m.form) }))));
}

export { inventedForm };
