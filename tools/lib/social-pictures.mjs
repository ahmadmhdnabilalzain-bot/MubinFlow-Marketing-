// The pictures of a social content order (LEDGER 4sg): every picture
// is made by Nano Banana 3 through our Google door (gemini-door.mjs),
// metered by the usage gateway under the order's job and its cap. When
// the door refuses or does not answer (no key, no network), the order
// does not stop: a labelled stand-in takes the picture's place, the
// piece says so (`standIn`), the zip names the file `-standin`, and
// the refusal is returned so the run can file it. `--pictures` of
// tools/social-order-scenario.mjs runs this step again on its own.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { GEMINI_V1BETA, geminiFetch } from './gemini-door.mjs';

const RELAY = `${GEMINI_V1BETA}/interactions`;
// The door refuses Arabic letters in a body, so a prompt is English:
// a picture holds no text of any language.
const TAIL = ' Editorial photograph, natural light, no text, no letters,'
  + ' no logos, no watermark, no people\'s faces.';

/** A solid grey PNG (no dependency), `size` pixels square. */
export function standInPng(size = 64) {
  const row = Buffer.alloc(1 + size * 3, 0x9a);
  row[0] = 0;
  const raw = Buffer.concat(Array.from({ length: size }, () => row));
  const crcTable = Array.from({ length: 256 }, (_v, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc = (b) => {
    let c = 0xffffffff;
    for (const x of b) c = crcTable[(c ^ x) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type, data) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type), data]);
    const sum = Buffer.alloc(4); sum.writeUInt32BE(crc(body));
    return Buffer.concat([len, body, sum]);
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(size, 0); head.writeUInt32BE(size, 4);
  head[8] = 8; head[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0))]);
}

/** One picture from the door, or the reason it was not made. */
export async function makePicture({ prompt, ratio = '1:1', job, dir }) {
  try {
    const { writeCap, withUsage } = await import('./usage.mjs');
    writeCap(dir, 3);
    // The Interactions API body for Nano Banana 3 (org/gen-models.json,
    // 4pc): one image out, a thinking level kept minimal.
    const body = { model: 'nano-banana-3', input: prompt + TAIL,
      response_format: { type: 'image', aspect_ratio: ratio,
        resolution: '1K' } };
    const r = await withUsage({ job, step: 'social-picture',
      role: 'media-generation' }, () => geminiFetch(RELAY, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body) }));
    if (!r.ok) return { ok: false, why: `door answered ${r.status}: `
      + `${(await r.text()).slice(0, 160)}` };
    const j = await r.json();
    const img = [j.output_image, ...(j.steps ?? []).flatMap(
      (x) => x.content ?? [])].find((x) => x?.data);
    return img ? { ok: true, bytes: Buffer.from(img.data, 'base64') }
      : { ok: false, why: 'no picture came back' };
  } catch (e) {
    return { ok: false, why: String(e?.message ?? e).slice(0, 200) };
  }
}

/** The picture, or a labelled stand-in and why. */
export async function pictureOrStandIn(o) {
  const r = await makePicture(o);
  return r.ok ? { bytes: r.bytes, standIn: false }
    : { bytes: standInPng(), standIn: true, why: r.why };
}

/** Where the order's job folder is, under MF_JOBS_ROOT. */
export function jobDir(root, job) {
  const dir = path.join(root, 'internal', job);
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}
