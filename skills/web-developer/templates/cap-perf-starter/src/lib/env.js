// Baked environment: the prefiltered room lighting from tools/bake-env,
// uploaded as data. Generating it at runtime compiles the PMREM shaders,
// one blocking task of seconds on a phone or software GL.
import { CubeTexture, DataTexture, HalfFloatType, LinearFilter,
  LinearMipmapLinearFilter, LinearSRGBColorSpace, RGBAFormat }
  from 'three';

const BASE = 256;   // PMREM size; the file holds levels 128 down to 8
const idle = () => new Promise((r) => setTimeout(r));
const face = (data, size) => new DataTexture(data, size, size,
  RGBAFormat, HalfFloatType);

// Level 0: each pixel of level 1 repeated 2 x 2 (a pixel is two u32).
function widen(src, size) {
  const [from, to] = [new Uint32Array(src.buffer, src.byteOffset,
    src.length / 2), new Uint32Array(src.length * 2)];
  const row = size * 2;
  for (let y = 0; y < size * 2; y += 1) {
    for (let x = 0; x < size * 2; x += 1) {
      const a = ((y >> 1) * size + (x >> 1)) * 2;
      const b = (y * row + x) * 2;
      to[b] = from[a];
      to[b + 1] = from[a + 1];
    }
  }
  return new Uint16Array(to.buffer);
}

export async function loadBakedEnv(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`environment ${url}: ${res.status}`);
  const data = new Uint16Array(await res.arrayBuffer());
  const mips = [];
  let offset = 0;
  for (let s = BASE >> 1; s >= 8; s >>= 1) {
    const faces = [];
    for (let f = 0; f < 6; f += 1) {
      const len = s * s * 4;
      faces.push(face(data.subarray(offset, offset + len), s));
      offset += len;
    }
    mips.push({ image: faces });
  }
  const base = [];
  for (let f = 0; f < 6; f += 1) {
    base.push(face(widen(mips[0].image[f].image.data, BASE >> 1), BASE));
    await idle();                    // one face per task
  }
  const tex = new CubeTexture(base);
  tex.mipmaps = mips;
  Object.assign(tex, { type: HalfFloatType, format: RGBAFormat,
    colorSpace: LinearSRGBColorSpace, generateMipmaps: false,
    magFilter: LinearFilter, minFilter: LinearMipmapLinearFilter,
    flipY: false, isPMREMTexture: true, needsUpdate: true });
  return tex;
}
