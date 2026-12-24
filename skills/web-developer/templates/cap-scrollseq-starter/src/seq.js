// Frame-sequence loader: keyframes first, bounded decoded memory.
export const SETS = {
  'desk-l': { n: 150, w: 1920, h: 1080 },
  'desk-s': { n: 150, w: 720, h: 405 },
  phone: { n: 60, w: 450, h: 900 },
};

// The frame set says how many frames each set has (120 to 150 desk).
export async function readCounts(base = `${import.meta.env.BASE_URL}seq`) {
  const at = `${base}/set.json`;
  const res = await fetch(at);
  if (!res.ok) throw new Error(`${at}: ${res.status}`);
  const { desk, phone } = await res.json();
  SETS['desk-l'].n = SETS['desk-s'].n = desk;
  SETS.phone.n = phone;
}
// A 16x16 AVIF made by ffmpeg: decodes only where AVIF is supported.
const AVIF_PROBE = 'data:image/avif;base64,' + [
  'AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAAD5bWV0YQAAAAAA',
  'AAAvaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAFBpY3R1cmVIYW5kbGVy',
  'AAAAAA5waXRtAAAAAAABAAAAHmlsb2MAAAAARAAAAQABAAAAAQAAASEAAAAU',
  'AAAAKGlpbmYAAAAAAAEAAAAaaW5mZQIAAAAAAQAAYXYwMUNvbG9yAAAAAGpp',
  'cHJwAAAAS2lwY28AAAAUaXNwZQAAAAAAAAAQAAAAEAAAABBwaXhpAAAAAAMI',
  'CAgAAAAMYXYxQ4EADAAAAAATY29scm5jbHgAAgACAAIAAAAAF2lwbWEAAAAA',
  'AAAAAQABBAECgwQAAAAcbWRhdAoGGAz/2wCAMgoYAAAAUAAAAACc',
].join('');
const KEY_STEP = 15;

export function supportsAvif() {
  return new Promise((res) => {
    const img = new Image();
    img.onload = () => res(img.width === 16);
    img.onerror = () => res(false);
    img.src = AVIF_PROBE;
  });
}

// Which set to ship: phone art for narrow or portrait screens, else by
// the pixels the canvas needs.
export function pickSet(width, height, dpr) {
  if (width < 700 || height > width) return 'phone';
  return width * Math.min(dpr, 2) > 900 ? 'desk-l' : 'desk-s';
}

// Load order: ends, then every 15th, then every 3rd, then the rest.
export function loadOrder(n) {
  const seen = new Set();
  const out = [];
  const add = (i) => {
    if (seen.has(i) || i >= n) return;
    seen.add(i);
    out.push(i);
  };
  add(0); add(n - 1);
  for (const step of [KEY_STEP, 3, 1]) {
    for (let i = 0; i < n; i += step) add(i);
  }
  return out;
}

export class Sequence {
  constructor({ set, ext, base = `${import.meta.env.BASE_URL}seq`,
    maxPixels = 40e6 }) {
    Object.assign(this, SETS[set], { set, ext, base, maxPixels });
    this.blobs = new Map();
    this.bitmaps = new Map();
    this.bytes = 0;
    this.decodeMs = [];
    this.pending = new Set();
  }

  url(i) {
    const id = String(i).padStart(3, '0');
    return `${this.base}/${this.set}/f${id}.${this.ext}`;
  }

  async fetchAll(onTick, concurrency = 6) {
    const queue = loadOrder(this.n);
    const worker = async () => {
      while (queue.length) {
        const i = queue.shift();
        const blob = await (await fetch(this.url(i))).blob();
        this.blobs.set(i, blob);
        this.bytes += blob.size;
        if (i % KEY_STEP === 0 || i === this.n - 1) await this.decode(i);
        onTick?.(this);
      }
    };
    await Promise.all(Array.from({ length: concurrency }, worker));
  }

  async decode(i) {
    const blob = this.blobs.get(i);
    if (this.bitmaps.has(i) || this.pending.has(i) || !blob) return;
    this.pending.add(i);
    const t0 = performance.now();
    this.bitmaps.set(i, await createImageBitmap(blob));
    this.decodeMs.push(performance.now() - t0);
    this.pending.delete(i);
  }

  // Index of the decoded frame nearest to i: never a blank canvas.
  nearestIndex(i) {
    for (let d = 0; d < this.n; d++) {
      if (this.bitmaps.has(i - d)) return i - d;
      if (this.bitmaps.has(i + d)) return i + d;
    }
    return -1;
  }

  nearest(i) {
    return this.bitmaps.get(this.nearestIndex(i)) || null;
  }

  // Decode a window around the playhead, then trim memory.
  focus(i, radius = 6) {
    for (let d = 0; d <= radius; d++) {
      this.decode(i + d);
      this.decode(i - d);
    }
    this.trim(i);
  }

  trim(i) {
    const cap = Math.floor(this.maxPixels / (this.w * this.h));
    if (this.bitmaps.size <= cap) return;
    const far = [...this.bitmaps.keys()]
      .sort((a, b) => this.rank(b, i) - this.rank(a, i));
    for (const k of far) {
      if (this.bitmaps.size <= cap) break;
      this.bitmaps.get(k).close();
      this.bitmaps.delete(k);
    }
  }

  // Keyframes rank as near, so they are evicted last.
  rank(k, i) {
    return Math.abs(k - i) * (k % KEY_STEP === 0 ? 0.1 : 1);
  }
}
