// A 3D colour lookup table from a `.cube` file (the Adobe/Resolve text
// format). The reference sampler here is plain trilinear maths, so a
// test can check a grade without a GPU; `lutTexture` and `LUT_FRAG`
// run the same grade in a pass.
import { Data3DTexture, DataUtils, LinearFilter, ClampToEdgeWrapping,
  HalfFloatType, RGBAFormat } from "three";

export type Rgb = [number, number, number];
export interface Lut3D {
  title: string;
  size: number;
  // size^3 triples, red varying fastest, then green, then blue.
  data: Float32Array;
  min: Rgb;
  max: Rgb;
}

export const LUT_MIN = 2;
export const LUT_MAX = 65;

const NUM = /^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/;

function triple(words: string[], what: string): Rgb {
  if (words.length < 3 || !words.slice(0, 3).every((w) => NUM.test(w)))
    throw new Error(`cube: ${what} needs three numbers`);
  return [Number(words[0]), Number(words[1]), Number(words[2])];
}

export function parseCube(text: string): Lut3D {
  let size = 0, title = "", min: Rgb = [0, 0, 0], max: Rgb = [1, 1, 1];
  const rows: Rgb[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const [key = "", ...rest] = line.split(/\s+/);
    if (key === "TITLE") title = line.slice(5).trim().replace(/^"|"$/g, "");
    else if (key === "LUT_1D_SIZE")
      throw new Error("cube: 1D tables are not read");
    else if (key === "LUT_3D_SIZE") size = Number(rest[0]);
    else if (key === "DOMAIN_MIN") min = triple(rest, key);
    else if (key === "DOMAIN_MAX") max = triple(rest, key);
    else if (/^[A-Z_]+\d*$/.test(key) && !NUM.test(key)) continue;
    else rows.push(triple([key, ...rest], "a table entry"));
  }
  if (!min.every((lo, k) => max[k]! > lo))
    throw new Error("cube: DOMAIN_MAX must be above DOMAIN_MIN");
  if (!Number.isInteger(size) || size < LUT_MIN || size > LUT_MAX)
    throw new Error(`cube: table size (LUT_3D_SIZE) must be ` +
      `${LUT_MIN} to ${LUT_MAX}`);
  const want = size ** 3;
  if (rows.length !== want)
    throw new Error(`cube: expected ${want} entries, found ${rows.length}`);
  const data = new Float32Array(want * 3);
  rows.forEach((r, i) => data.set(r, i * 3));
  return { title, size, data, min, max };
}

export function identityLut(size: number): Lut3D {
  const data = new Float32Array(size ** 3 * 3);
  let i = 0;
  for (let b = 0; b < size; b++) for (let g = 0; g < size; g++)
    for (let r = 0; r < size; r++) {
      data[i++] = r / (size - 1); data[i++] = g / (size - 1);
      data[i++] = b / (size - 1);
    }
  return { title: "identity", size, data, min: [0, 0, 0], max: [1, 1, 1] };
}

const unit = (v: number, lo: number, hi: number): number =>
  Math.min(1, Math.max(0, (v - lo) / (hi - lo || 1)));

// Trilinear: the same blend the GPU does between table nodes.
export function sampleLut(l: Lut3D, r: number, g: number, b: number): Rgb {
  const n = l.size - 1;
  const p = [unit(r, l.min[0], l.max[0]), unit(g, l.min[1], l.max[1]),
    unit(b, l.min[2], l.max[2])].map((v) => v * n) as Rgb;
  const i0 = p.map((v) => Math.min(n - 1, Math.floor(v)));
  const f = p.map((v, k) => v - i0[k]!);
  const out: Rgb = [0, 0, 0];
  for (let c = 0; c < 8; c++) {
    const dx = c & 1, dy = (c >> 1) & 1, dz = (c >> 2) & 1;
    const w = (dx ? f[0]! : 1 - f[0]!) * (dy ? f[1]! : 1 - f[1]!) *
      (dz ? f[2]! : 1 - f[2]!);
    const at = ((i0[2]! + dz) * l.size * l.size + (i0[1]! + dy) * l.size +
      i0[0]! + dx) * 3;
    for (let k = 0; k < 3; k++) out[k] = out[k]! + w * l.data[at + k]!;
  }
  return out;
}

// A smaller table of the same grade, for a phone. A table already at
// or under the cap comes back as it is. The domain stays: the shader
// scales a colour into it before the lookup.
export function capLut(l: Lut3D, cap: number): Lut3D {
  if (l.size <= cap) return l;
  const out = identityLut(cap);
  let i = 0;
  const at = (k: number, t: number) => l.min[k]! + t * (l.max[k]! - l.min[k]!);
  for (let b = 0; b < cap; b++) for (let g = 0; g < cap; g++)
    for (let r = 0; r < cap; r++) {
      const v = sampleLut(l, at(0, r / (cap - 1)), at(1, g / (cap - 1)),
        at(2, b / (cap - 1)));
      out.data.set(v, i); i += 3;
    }
  return { ...out, title: l.title, min: [...l.min], max: [...l.max] };
}

// Half-float RGBA keeps linear filtering working without extensions.
export function lutTexture(l: Lut3D): Data3DTexture {
  const px = l.size ** 3, half = new Uint16Array(px * 4);
  for (let i = 0; i < px; i++) {
    for (let k = 0; k < 3; k++)
      half[i * 4 + k] = DataUtils.toHalfFloat(l.data[i * 3 + k]!);
    half[i * 4 + 3] = DataUtils.toHalfFloat(1);
  }
  const t = new Data3DTexture(half, l.size, l.size, l.size);
  t.format = RGBAFormat; t.type = HalfFloatType;
  t.minFilter = t.magFilter = LinearFilter;
  t.wrapS = t.wrapT = t.wrapR = ClampToEdgeWrapping;
  t.unpackAlignment = 1; t.needsUpdate = true;
  return t;
}

export const LUT_VERT = `varying vec2 vUv;
void main(){vUv=uv;
gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;

// Half a node of inset keeps the edge colours exact.
export const LUT_FRAG = `uniform sampler2D tDiffuse;
uniform highp sampler3D tLut;
uniform float uSize,uAmount;uniform vec3 uMin,uMax;
varying vec2 vUv;
void main(){vec4 c=texture2D(tDiffuse,vUv);
vec3 t=clamp((c.rgb-uMin)/(uMax-uMin),0.,1.);
t=t*((uSize-1.)/uSize)+.5/uSize;
gl_FragColor=vec4(mix(c.rgb,texture(tLut,t).rgb,uAmount),c.a);}`;
