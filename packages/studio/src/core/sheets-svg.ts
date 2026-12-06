// Drawing helpers for the onion-skin sheets: SVG strings, nothing more.
export const COL = {
  bg: '#101418', lane: '#1b222a', plate: '#6cc4ff', end: '#ffd166',
  text: '#d5dde5', dim: '#7d8b99', mark: '#ff8a5c',
};

export const f1 = (n: number): string => n.toFixed(1);

export function text(x: number, y: number, s: string, c = COL.text, z = 13) {
  return `<text x="${f1(x)}" y="${f1(y)}" fill="${c}" font-size="${z}" `
    + `font-family="DejaVu Sans, sans-serif">${s}</text>`;
}

export function plate(
  cx: number, cy: number, r: number, op: number, fill = COL.plate,
  sx = 1, sy = 1,
): string {
  return `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(r * sx)}" `
    + `ry="${f1(r * sy)}" fill="${fill}" fill-opacity="${op}"/>`;
}

export interface Track {
  readonly x: number; readonly y: number; readonly w: number;
  readonly lo: number; readonly hi: number;
}

const at = (t: Track, v: number): number =>
  t.x + ((v - t.lo) / (t.hi - t.lo)) * t.w;

/** One lane: the plate at every frame, laid over each other. */
export function onion(t: Track, values: readonly number[], h = 36): string {
  const out = [`<rect x="${t.x - 20}" y="${t.y}" width="${t.w + 40}" `
    + `height="${h}" rx="6" fill="${COL.lane}"/>`];
  const one = at(t, 1);
  out.push(`<line x1="${f1(one)}" x2="${f1(one)}" y1="${t.y}" `
    + `y2="${t.y + h}" stroke="${COL.mark}" stroke-dasharray="3 3"/>`);
  values.forEach((v, i) => {
    const last = i === values.length - 1;
    out.push(plate(at(t, v), t.y + h / 2, 12, last ? 0.95 : 0.28,
      last ? COL.end : COL.plate));
  });
  return out.join('');
}

/** A strip of small boxes, one per frame, the plate in each. */
export function strip(t: Track, values: readonly number[], h = 26): string {
  const n = values.length;
  const bw = (t.w + 40) / n;
  const out: string[] = [];
  values.forEach((v, i) => {
    const bx = t.x - 20 + i * bw;
    out.push(`<rect x="${f1(bx + 1)}" y="${t.y}" width="${f1(bw - 2)}" `
      + `height="${h}" fill="${COL.lane}"/>`);
    const px = bx + 3 + ((v - t.lo) / (t.hi - t.lo)) * (bw - 6);
    out.push(plate(px, t.y + h / 2, Math.min(7, bw / 4), 0.95));
  });
  return out.join('');
}

export const svg = (w: number, h: number, body: string): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">`
  + `<rect width="${w}" height="${h}" fill="${COL.bg}"/>${body}</svg>`;
