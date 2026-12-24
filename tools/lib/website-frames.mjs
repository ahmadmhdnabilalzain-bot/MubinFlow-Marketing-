// The frames of 3D made in advance (LEDGER 5bb): a desk set at 1920
// wide, a phone set drawn by its own upright camera, never cut from the
// desk picture, and before them a quick look, so an empty scene costs a
// minute and not an hour. The two sets are packed as the one tar the
// workspace's `import` takes (packages/site-workspace/src/frame-set.ts).
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

export const SIZES = {
  quick: { width: 1280, height: 720, count: 24 },
  desk: { width: 1920, height: 1080, count: 150 },
  // half as wide as tall: the camera stands further off, so the subject
  // is whole from side to side
  // 5 s of film at 24; the scroll set takes every other frame, 60
  phone: { width: 450, height: 900, count: 120, fit: 2 },
};

const sharp = createRequire(new URL(
  '../../packages/site-workspace/package.json', import.meta.url))('sharp');
const workspace = (file) => import(new URL(
  `../../packages/site-workspace/src/${file}.ts`, import.meta.url).href);

const GROUND = '#101010';
/** The sharpest change between neighbours that a soft shadow makes,
 * in levels of 255. */
const STEP = 12;
/** Read this far inside: the denoiser leaves odd pixels on the border. */
const IN = 2;

/** The writer's scene seen by one camera: an orbit of `count` views.
 * The floor only catches the shadow, so no floor or light edge can be
 * in a frame; the flat ground is laid under it after the render. */
export function sceneFor(spec, { width, height, count, fit }) {
  const elevationDeg = spec.camera?.views?.[0]?.elevationDeg ?? 20;
  return { ...spec, canvas: { width, height }, samples: 16,
    ground: spec.ground ?? spec.background?.color ?? GROUND,
    background: { transparent: true },
    floor: { color: spec.floor?.color ?? GROUND, shadowCatcher: true },
    passes: ['beauty'], camera: { ...spec.camera, ...(fit ? { fit } : {}),
      views: [{ type: 'orbit', count, elevationDeg }] } };
}

/** The frames of one set, rendered into `out`: their paths in order. */
export async function framesOf(render, spec, out) {
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, 'scene.json'),
    JSON.stringify(spec, null, 1));
  const { ground, ...scene } = spec;
  const got = await render(scene, out);
  const frames = got.manifest.frames.map((f) =>
    path.resolve(out, f.files.beauty));
  for (const f of frames) {
    const flat = await sharp(fs.readFileSync(f))
      .flatten({ background: ground }).png().toBuffer();
    fs.writeFileSync(f, flat);
  }
  return frames;
}

/** Throws where something hard crosses the top or a side of a frame: a
 * floor edge, or a subject cut by the frame. A soft shadow may. */
export async function checkEdges(frames) {
  for (const f of frames) {
    const { data, info: { width, height, channels } } = await sharp(f)
      .raw().toBuffer({ resolveWithObject: true });
    const step = (x, y, x2, y2) => ([0, 1, 2].some((c) => Math.abs(
      data[(y * width + x) * channels + c]
      - data[(y2 * width + x2) * channels + c]) > STEP)
      ? ` at ${x},${y}` : '');
    let found = '';
    const last = width - 1 - IN;
    for (let x = IN + 1; x <= last && !found; x++) {
      found = step(x, IN, x - 1, IN);
    }
    for (let y = IN + 1; y < height - IN && !found; y++) {
      found = step(IN, y, IN, y - 1) || step(last, y, last, y - 1);
    }
    if (found) {
      throw new Error(`${path.basename(f)}: an edge reaches the side of `
        + `the frame${found}`);
    }
  }
}

/** True when some frame holds a picture, not one flat colour. */
export async function showsSomething(frames) {
  for (const f of frames) {
    const { channels } = await sharp(f).stats();
    if (channels.some((c) => c.stdev > 3)) return true;
  }
  return false;
}

/** AVIF copies of one set under the set's weight, or an error. */
async function encoded(frames, name, maxBytes) {
  for (const quality of [55, 45, 35]) {
    const out = [];
    for (const [i, f] of frames.entries()) {
      out.push({ path: `${name}/f${String(i).padStart(3, '0')}.avif`,
        data: await sharp(f).avif({ quality, effort: 4 }).toBuffer() });
    }
    if (out.reduce((n, x) => n + x.data.length, 0) <= maxBytes) return out;
  }
  throw new Error(`the ${name} frames stay over ${maxBytes} bytes`);
}

/** At most `n` of the frames, evenly: the scroll set's own count. */
export const thinned = (frames, n) => frames.filter((_, i) =>
  i % Math.ceil(frames.length / n) === 0);

/** The one tar of both sets, written to `out`. */
export async function packFrames({ desk, phone, source, out }) {
  const { FRAME_SHAPE } = await workspace('frame-set');
  const { tarOf } = await workspace('tar');
  const counts = { desk: desk.length, phone: phone.length };
  const set = { path: 'set.json',
    data: Buffer.from(JSON.stringify({ source, counts })) };
  const made = tarOf([set,
    ...await encoded(desk, 'desk', FRAME_SHAPE.desk.maxBytes),
    ...await encoded(phone, 'phone', FRAME_SHAPE.phone.maxBytes)]);
  if (!made.ok) throw new Error(`cannot pack ${made.name}`);
  fs.writeFileSync(out, made.tar);
  return out;
}
