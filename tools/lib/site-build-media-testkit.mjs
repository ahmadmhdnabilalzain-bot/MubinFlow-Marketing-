// A stand-in order with made media, for the composer's tests and proofs:
// the files stand for renders (no paid call); frames are real pictures.
import fs from 'node:fs';
import path from 'node:path';

const put = (dir, name, data) => {
  const file = path.join(dir, name);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, data);
  return file;
};

async function frameSet(dir, sharp) {
  const seq = path.join(dir, 'seq');
  const pic = (w, h, i) => sharp({ create: { width: w, height: h,
    channels: 3, background: { r: 30 + i * 8, g: 60, b: 90 } } });
  put(seq, 'set.json', '{"desk":8,"phone":8}');
  for (const [s, w, h] of [['desk-l', 640, 360], ['desk-s', 480, 270],
    ['phone', 225, 450]]) {
    for (let i = 0; i < 8; i++) {
      put(seq, `${s}/f00${i}.avif`, await pic(w, h, i).avif().toBuffer());
    }
  }
  put(seq, 'still/desk-0.webp', await pic(640, 360, 0).webp().toBuffer());
  return seq;
}

/** The smallest readable glb: one empty scene. */
function glb() {
  const json = Buffer.from('{"asset":{"version":"2.0"},"scene":0,'
    + '"scenes":[{"nodes":[]}]}');
  const pad = Buffer.concat([json,
    Buffer.alloc((4 - (json.length % 4)) % 4, 0x20)]);
  const head = Buffer.alloc(20);
  head.writeUInt32LE(0x46546c67, 0);
  head.writeUInt32LE(2, 4);
  head.writeUInt32LE(20 + pad.length, 8);
  head.writeUInt32LE(pad.length, 12);
  head.writeUInt32LE(0x4e4f534a, 16);
  return Buffer.concat([head, pad]);
}

/** `order` with a design that names `kinds` on the home page and the
 * marketing page, and the files those kinds are made of. `media`: real
 * picture and film bytes for a proof ({ desk, phone, still, frames }). */
export async function orderWithMedia(dir, order, kinds, sharp, media = {}) {
  const records = [{ artifact: 'website-design', kind: 'make', design: 'c1',
    richMedia: { routes: kinds.map((kind) => ({ kind, why: 'shows it' })),
      pages: ['marketing'], references: ['https://example.com/'] } }];
  if (kinds.includes('film')) {
    const still = media.still ?? await sharp({ create: { width: 640,
      height: 360, channels: 3, background: '#223344' } }).webp().toBuffer();
    const files = [['site-desktop.mp4', media.desk ?? 'desk film'],
      ['site-phone.mp4', media.phone ?? 'phone film'],
      ['site-still.webp', still]].map(([n, b]) => put(dir, `motion/${n}`, b));
    records.push({ artifact: 'website-motion', kind: 'make', files });
  }
  if (kinds.includes('made-3d')) {
    const seq = media.frames ?? await frameSet(path.join(dir, 'motion'),
      sharp);
    const { folderDigest } = await import('./rich-media-record.mjs');
    records.push({ artifact: 'website-motion', kind: 'make', files: [],
      renderedFrom: 'the order\'s model',
      frameSet: { dir: seq, digest: folderDigest(seq) } });
  }
  const model = kinds.includes('live-3d')
    ? { productModel: { file: put(dir, 'product.glb', glb()) } } : {};
  return { ...order, ...model, records: [...(order.records ?? []),
    ...records] };
}
