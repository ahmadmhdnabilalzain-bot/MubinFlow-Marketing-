// What a mesh is judged from (the owner, 24 December): renders of the
// cleaned model on its own, all round, not the picture it was made from.
import fs from 'node:fs';
import path from 'node:path';
import { framesOf, sceneFor } from './website-frames.mjs';

export const JUDGE_VIEWS = 24;
/** Small enough for one review call to carry every view. */
const SIZE = { width: 640, height: 360 };

const turntable = (file) => ({ version: 1, name: 'model', lights: 'studio',
  objects: [{ id: 'a', model: file, grounded: true,
    transform: { position: [0, 0, 0] } }],
  camera: { views: [{ elevationDeg: 20 }] } });

/** `(glb bytes) => [{ name, bytes }]`: cleaned, then seen 24 times. */
export function modelViews({ clean, render, size = SIZE, dir }) {
  return async (bytes) => {
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
    const raw = path.join(dir, 'raw.glb');
    const model = path.join(dir, 'model.glb');
    fs.writeFileSync(raw, bytes);
    clean(raw, model);
    const frames = await framesOf(render, sceneFor(turntable(model),
      { ...size, count: JUDGE_VIEWS }), path.join(dir, 'views'));
    return frames.map((f) => ({ name: path.basename(f),
      bytes: fs.readFileSync(f) }));
  };
}
