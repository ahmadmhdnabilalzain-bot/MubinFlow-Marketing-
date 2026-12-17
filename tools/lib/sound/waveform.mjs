// Cover picture: the clip's own loudness envelope, drawn as mirrored
// bars in the MubinFlow palette (docs/briefs/site-v3-client/
// palette.css). No text, so the file is small and the same in any
// language. PNG is written by hand (zlib + crc).
import { crc32, deflateSync } from "node:zlib";

// OKLCH from palette.css, turned into sRGB.
const OK = { ink: [0.194, 0.016, 256.8], ink2: [0.286, 0.023, 256.4],
  paper: [0.972, 0.003, 247.9], text2: [0.414, 0.025, 257.5],
  mark: [0.854, 0.15, 88.7] };

export function oklchToRgb([l, c, h]) {
  const a = c * Math.cos(h * Math.PI / 180);
  const b = c * Math.sin(h * Math.PI / 180);
  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s_ = (l - 0.0894841775 * a - 1.2914855480 * b) ** 3;
  const lin = [4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.7076147010 * s_];
  return lin.map((v) => {
    const u = Math.min(1, Math.max(0, v));
    return Math.round(255 * (u <= 0.0031308 ? 12.92 * u
      : 1.055 * u ** (1 / 2.4) - 0.055));
  });
}

export const PALETTE = Object.fromEntries(Object.entries(OK)
  .map(([k, v]) => [k, oklchToRgb(v)]));

function png(w, h, rgb) {
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) {
    rgb.copy(raw, y * (w * 3 + 1) + 1, y * w * 3, (y + 1) * w * 3);
  }
  const chunk = (type, data) => {
    const t = Buffer.from(type), len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(Buffer.concat([t, data])));
    return Buffer.concat([len, t, data, crc]);
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(w); head.writeUInt32BE(h, 4);
  head[8] = 8; head[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", head), chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0))]);
}

/** Peak per bar over the clip, 0..1, normalised to the loudest bar. */
export function envelope(x, bars) {
  const o = new Float32Array(bars), step = x.length / bars;
  for (let b = 0; b < bars; b++) {
    let m = 0;
    for (let i = Math.floor(b * step); i < (b + 1) * step; i++) {
      m = Math.max(m, Math.abs(x[i] ?? 0));
    }
    o[b] = m;
  }
  const top = Math.max(...o) || 1;
  return o.map((v) => v / top);
}

export const COVER = { w: 480, h: 160 };

export function cover(x) {
  const { w, h } = COVER, bars = 88, bw = 4, gap = 1;
  const img = Buffer.alloc(w * h * 3);
  const fill = (c, x0, y0, x1, y1) => {
    for (let y = y0; y < y1; y++) for (let xx = x0; xx < x1; xx++) {
      img.set(c, (y * w + xx) * 3);
    }
  };
  fill(PALETTE.ink, 0, 0, w, h);
  fill(PALETTE.ink2, 0, h / 2 - 1, w, h / 2 + 1);
  const env = envelope(x, bars), mid = h / 2;
  env.forEach((v, b) => {
    const half = Math.max(2, Math.round(v * (mid - 14)));
    const x0 = 20 + b * (bw + gap);
    fill(v > 0.7 ? PALETTE.mark : PALETTE.paper,
      x0, mid - half, x0 + bw, mid + half);
    fill(PALETTE.text2, x0, mid + half, x0 + bw,
      Math.min(h - 4, mid + half + Math.round(half * 0.25)));
  });
  return png(w, h, img);
}
