// The grey blocking clip of a shot (W-FILM-PARTS): plain shapes, one
// camera move from one pose to another, rendered by packages/scene-kit
// (Blender on the CPU) at a small size and joined by ffmpeg at the
// film's rate. A blocking clip shows place and path, never a look.
import fs from 'node:fs';
import path from 'node:path';
import { ffmpeg } from './social-genfilm-ffmpeg.mjs';
import { FPS } from './social-genfilm-rules.mjs';

export const SIZE = { width: 360, height: 640 };
const SAMPLES = 8;
export const MOST_SECONDS = 4;

const lerp = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);

const CORNERS = [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1]
  .map((z) => [x, y, z])));
const FACES = [[1, 2, 4, 3], [5, 7, 8, 6], [1, 5, 6, 2], [3, 4, 8, 7],
  [1, 3, 7, 5], [2, 6, 8, 4]];

/** One grey shape as an OBJ of boxes. A box is [x, y, z, width, depth,
 * height] in metres, z up (OBJ files are y up). */
export function boxesObj(boxes) {
  if (!Array.isArray(boxes) || !boxes.length || !boxes.every((b) => b.length
    === 6 && b.every(Number.isFinite))) throw new Error('a shape needs boxes '
    + 'of six numbers');
  let v = '', f = '', n = 0;
  for (const [x, y, z, w, d, h] of boxes) {
    for (const [dx, dy, dz] of CORNERS) v += `v ${x + dx * w / 2} ${z
      + dz * h / 2} ${-(y + dy * d / 2)}\n`;
    for (const q of FACES) f += `f ${q.map((i) => i + n).join(' ')}\n`;
    n += 8;
  }
  return v + f;
}

/** The scene spec of the shapes, their files written to `dir`. */
function sceneOf({ shapes, floor = '#8a8a8a', name = 'blocking' }, dir) {
  if (!Array.isArray(shapes) || !shapes.length) throw new Error('the '
    + 'blocking scene has no shapes');
  return { name, floor: { color: floor }, lights: 'studio',
    objects: shapes.map((s, i) => {
      const model = path.resolve(dir, `shape-${i + 1}.obj`);
      fs.writeFileSync(model, boxesObj(s.boxes));
      return { id: `s${i + 1}`, model, material: { color: s.color
        ?? '#777777', roughness: 0.8 } };
    }) };
}

/** The spec of one shot: the scene's shapes, and a pose a frame along
 * the camera's straight path from `from` to `to`. */
export function blockingSpec({ scene, from, to, seconds }) {
  const n = Math.round(Math.min(seconds, MOST_SECONDS) * FPS);
  const views = Array.from({ length: n }, (_x, i) => {
    const t = n > 1 ? i / (n - 1) : 0;
    return { type: 'pose', pose: { label: `f${String(i).padStart(3, '0')}`,
      position: lerp(from.position, to.position, t),
      lookAt: lerp(from.lookAt, to.lookAt, t) } };
  });
  return { ...scene, version: 1, canvas: SIZE, samples: SAMPLES,
    passes: ['beauty'], camera: { ...scene.camera, views } };
}

/** Renders the move and writes `<dir>/<name>`. `kit` is scene-kit's
 * render module. */
export async function renderBlocking({ kit, move, dir, name }) {
  const out = path.join(dir, name.replace(/\.mp4$/, ''));
  fs.mkdirSync(out, { recursive: true });
  const got = await kit.renderScene(blockingSpec({ ...move,
    scene: sceneOf(move.scene, out) }), out);
  const list = path.join(out, 'frames.txt');
  fs.writeFileSync(list, got.manifest.frames.map((f) =>
    `file '${path.resolve(out, f.files.beauty)}'\nduration ${1 / FPS}\n`)
    .join(''));
  ffmpeg(['-f', 'concat', '-safe', '0', '-i', list, '-vf', `fps=${FPS}`,
    '-pix_fmt', 'yuv420p', path.join(dir, name)]);
  return { file: name, frames: got.manifest.frames.length, dir: out };
}
