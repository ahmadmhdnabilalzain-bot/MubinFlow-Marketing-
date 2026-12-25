// Checks a composite pass makes on files that carry ids and depth:
// the Cryptomatte id of a name, the size of a half-float step, and how
// wide the bands of an 8-bit ramp are. Spec: Cryptomatte (S10801),
// OpenEXR (S10800). Run: node exr-id.mjs <name> | node exr-id.mjs --half 4096
const M = 0xffffffff;

export function murmur3(bytes, seed = 0) {
  let h = seed >>> 0;
  const n = bytes.length;
  const body = n - (n % 4);
  for (let i = 0; i < body; i += 4) {
    let k = (bytes[i] | (bytes[i + 1] << 8) | (bytes[i + 2] << 16) |
      (bytes[i + 3] << 24)) >>> 0;
    k = Math.imul(k, 0xcc9e2d51) >>> 0;
    k = ((k << 15) | (k >>> 17)) >>> 0;
    k = Math.imul(k, 0x1b873593) >>> 0;
    h = (h ^ k) >>> 0;
    h = ((h << 13) | (h >>> 19)) >>> 0;
    h = (Math.imul(h, 5) + 0xe6546b64) >>> 0;
  }
  let k = 0;
  const t = n % 4;
  if (t >= 3) k ^= bytes[body + 2] << 16;
  if (t >= 2) k ^= bytes[body + 1] << 8;
  if (t >= 1) {
    k ^= bytes[body];
    k = Math.imul(k >>> 0, 0xcc9e2d51) >>> 0;
    k = ((k << 15) | (k >>> 17)) >>> 0;
    k = Math.imul(k, 0x1b873593) >>> 0;
    h = (h ^ k) >>> 0;
  }
  h = (h ^ n) >>> 0;
  h = (h ^ (h >>> 16)) >>> 0;
  h = Math.imul(h, 0x85ebca6b) >>> 0;
  h = (h ^ (h >>> 13)) >>> 0;
  h = Math.imul(h, 0xc2b2ae35) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

// The id stored in the pixels: the hash with its exponent forced into
// 1..254, so it is never NaN, infinity or subnormal.
export function cryptoBits(name) {
  if (typeof name !== 'string') throw new TypeError('name must be a string');
  let h = murmur3(new TextEncoder().encode(name));
  const exp = (h >>> 23) & 255;
  if (exp === 0 || exp === 255) h = (h ^ (1 << 23)) >>> 0;
  return h >>> 0;
}

export function cryptoHex(name) {
  return cryptoBits(name).toString(16).padStart(8, '0');
}

export function cryptoFloat(name) {
  const dv = new DataView(new ArrayBuffer(4));
  dv.setUint32(0, cryptoBits(name), true);
  return dv.getFloat32(0, true);
}

// Spacing between neighbouring half-float values at v (v > 0).
export function halfStep(v) {
  if (!(v > 0) || v > 65504) throw new RangeError('v must be 0 to 65504');
  if (v < 2 ** -14) return 2 ** -24;
  return 2 ** (Math.floor(Math.log2(v)) - 10);
}

// Bands in a straight ramp from a to b (0..1) written at `bits` over
// `width` pixels: how many levels, how wide each band is.
export function bandRun(a, b, width, bits = 8) {
  if (!(width > 0) || bits < 1) throw new RangeError('width and bits');
  const max = 2 ** bits - 1;
  const levels = Math.abs(Math.floor(b * max) - Math.floor(a * max)) + 1;
  return { levels, runPx: width / levels };
}

if (process.argv[1] && process.argv[1].endsWith('exr-id.mjs')) {
  const [a, b] = process.argv.slice(2);
  if (a === '--half') console.log(halfStep(Number(b)));
  else if (a) console.log(cryptoHex(a), cryptoFloat(a));
  else console.log('usage: exr-id.mjs <name> | --half <value>');
}
