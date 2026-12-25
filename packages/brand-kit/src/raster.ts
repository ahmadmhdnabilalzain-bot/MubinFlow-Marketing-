// A small anti-aliased rasteriser (non-zero fill, exact horizontal
// coverage, SUB sub-rows) and a PNG writer and reader. No dependency.
import { crc32, deflateSync, inflateSync } from "node:zlib";
import { type Cmd, flatten, type Poly } from "./geometry";
import { hexToRgb } from "./colour";

export type Layer = { cmds: Cmd[]; hex: string };
export type Image = { w: number; h: number; data: Uint8Array }; // RGBA

const SUB = 5;

type Edge = { x0: number; y0: number; x1: number; y1: number; dir: 1 | -1 };

function edgesOf(polys: Poly[], sx: number, sy: number): Edge[] {
  const out: Edge[] = [];
  for (const p of polys) {
    const n = p.pts.length;
    for (let i = 0; i < n; i++) {
      const a = p.pts[i]!, b = p.pts[(i + 1) % n]!;
      if (a[1] === b[1]) continue;
      const up = a[1] < b[1];
      out.push(up ? { x0: a[0] * sx, y0: a[1] * sy, x1: b[0] * sx,
        y1: b[1] * sy, dir: 1 }
        : { x0: b[0] * sx, y0: b[1] * sy, x1: a[0] * sx,
          y1: a[1] * sy, dir: -1 });
    }
  }
  return out;
}

function addSpan(row: Float32Array, xa: number, xb: number, w: number) {
  const a = Math.max(0, xa), b = Math.min(w, xb);
  if (b <= a) return;
  const i0 = Math.floor(a), i1 = Math.min(w - 1, Math.floor(b));
  for (let i = i0; i <= i1; i++) {
    row[i]! += Math.min(b, i + 1) - Math.max(a, i);
  }
}

type Box = { x0: number; x1: number; y0: number; y1: number };

// The pixels the edges can touch: nothing outside it is worked on.
function boxOf(edges: Edge[], w: number, h: number): Box {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const e of edges) {
    x0 = Math.min(x0, e.x0, e.x1); x1 = Math.max(x1, e.x0, e.x1);
    y0 = Math.min(y0, e.y0); y1 = Math.max(y1, e.y1);
  }
  return { x0: Math.max(0, Math.floor(x0)), x1: Math.min(w, Math.ceil(x1)),
    y0: Math.max(0, Math.floor(y0)), y1: Math.min(h, Math.ceil(y1)) };
}

function sweep(row: Float32Array, live: Edge[], sy: number, w: number) {
  const xs: [number, number][] = [];
  for (const e of live) {
    if (sy >= e.y0 && sy < e.y1) {
      xs.push([e.x0 + ((sy - e.y0) / (e.y1 - e.y0)) * (e.x1 - e.x0),
        e.dir]);
    }
  }
  xs.sort((p, q) => p[0] - q[0]);
  let wind = 0;
  for (let i = 0; i < xs.length - 1; i++) {
    wind += xs[i]![1];
    if (wind !== 0) addSpan(row, xs[i]![0], xs[i + 1]![0], w);
  }
}

// Writes one layer's coverage into `cov` (all zero) and returns the box
// written. Only the edges that reach a row are looked at for it.
function fill(cov: Float32Array, cmds: Cmd[], vw: number, vh: number,
  w: number, h: number): Box {
  const edges = edgesOf(flatten(cmds, 16), w / vw, h / vh)
    .sort((p, q) => p.y0 - q.y0);
  const box = boxOf(edges, w, h);
  const row = new Float32Array(w);
  let live: Edge[] = [], next = 0;
  for (let y = box.y0; y < box.y1; y++) {
    row.fill(0);
    while (next < edges.length && edges[next]!.y0 < y + 1) {
      live.push(edges[next++]!);
    }
    live = live.filter((e) => e.y1 > y);
    for (let s = 0; s < SUB; s++) sweep(row, live, y + (s + 0.5) / SUB, w);
    for (let x = box.x0; x < box.x1; x++) cov[y * w + x] = row[x]! / SUB;
  }
  return box;
}

// Coverage 0..1 of one layer per pixel.
export function coverage(cmds: Cmd[], vw: number, vh: number, w: number,
  h: number): Float32Array {
  const cov = new Float32Array(w * h);
  fill(cov, cmds, vw, vh, w, h);
  return cov;
}

// Lays one colour over `acc` where `cov` reaches, and empties `cov`.
function paint(acc: Float32Array, cov: Float32Array, box: Box, w: number,
  hex: string) {
  const [r, g, b] = hexToRgb(hex);
  for (let y = box.y0; y < box.y1; y++) {
    for (let i = y * w + box.x0; i < y * w + box.x1; i++) {
      const c = cov[i]!;
      if (c <= 0) continue;
      cov[i] = 0;
      const o = i * 4, k = 1 - c;
      acc[o] = acc[o]! * k + r * c; acc[o + 1] = acc[o + 1]! * k + g * c;
      acc[o + 2] = acc[o + 2]! * k + b * c;
      acc[o + 3] = acc[o + 3]! * k + c;
    }
  }
}

export function render(layers: Layer[], vw: number, vh: number, w: number,
  h: number, bg?: string): Image {
  const acc = new Float32Array(w * h * 4); // premultiplied
  if (bg) {
    const [r, g, b] = hexToRgb(bg);
    for (let i = 0; i < w * h; i++) {
      acc[i * 4] = r; acc[i * 4 + 1] = g; acc[i * 4 + 2] = b;
      acc[i * 4 + 3] = 1;
    }
  }
  const cov = new Float32Array(w * h);
  for (const l of layers) {
    paint(acc, cov, fill(cov, l.cmds, vw, vh, w, h), w, l.hex);
  }
  const data = new Uint8Array(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    const a = acc[i * 4 + 3]!;
    if (a <= 0) continue;
    for (let c = 0; c < 3; c++) {
      data[i * 4 + c] = Math.round(acc[i * 4 + c]! / a);
    }
    data[i * 4 + 3] = Math.round(a * 255);
  }
  return { w, h, data };
}

function chunk(type: string, body: Buffer): Buffer {
  const t = Buffer.from(type, "latin1");
  const len = Buffer.alloc(4); len.writeUInt32BE(body.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([t, body])) >>> 0);
  return Buffer.concat([len, t, body, crc]);
}

export function encodePng(img: Image): Buffer {
  const { w, h, data } = img;
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (w * 4 + 1)] = 0;
    Buffer.from(data.buffer, data.byteOffset + y * w * 4, w * 4)
      .copy(raw, y * (w * 4 + 1) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr), chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0))]);
}

// Reads back only what encodePng writes (8-bit RGBA, no filter).
export function decodePng(buf: Buffer): Image {
  if (buf.subarray(1, 4).toString("latin1") !== "PNG") {
    throw new Error("not a PNG");
  }
  let p = 8, w = 0, h = 0;
  const idat: Buffer[] = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p), type = buf.toString("latin1", p + 4,
      p + 8);
    const body = buf.subarray(p + 8, p + 8 + len);
    if (type === "IHDR") {
      w = body.readUInt32BE(0); h = body.readUInt32BE(4);
      if (body[8] !== 8 || body[9] !== 6) throw new Error("not RGBA8");
    }
    if (type === "IDAT") idat.push(body);
    p += 12 + len;
  }
  const raw = inflateSync(Buffer.concat(idat));
  const data = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    if (raw[y * (w * 4 + 1)] !== 0) throw new Error("filtered PNG");
    data.set(raw.subarray(y * (w * 4 + 1) + 1, (y + 1) * (w * 4 + 1)),
      y * w * 4);
  }
  return { w, h, data };
}
