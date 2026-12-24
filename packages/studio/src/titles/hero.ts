// The hero title: real type, shaped by HarfBuzz and made solid with a
// bevel (the 3D unit's text model), lit and rendered by Blender over a
// transparent ground, with a camera push and a sweeping light.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { findBpyPython, runBlenderScript }
  from '../../three-d/src/blender';
import { resolveType } from '../../three-d/src/model-type';
import { hasArabic } from '../../kit/words';
import { FONT_DIR, faceFor } from './letters';
import { ARRIVAL_FRAMES, ARRIVAL_FROM, DRIFT_TO, SHAPES, SHUTTER,
  arrival, clampColour, driftScale, filmWhite, isFast, safeRect,
  trackingFor } from './rules';
import type { Plan } from './order';

const script = path.join(path.dirname(fileURLToPath(import.meta.url)),
  'hero.py');
/** Sizes in the text model's own units (cm). */
const EM = 100, DEPTH = 22, LEADING = 22;
/** Joined Arabic letters overlap, and a wide edge would draw a line at
 * each join: theirs is finer. */
const BEVEL = 1.0, ARABIC_BEVEL = 0.25;

/** One line in a wide frame; on a tall or square one, two balanced
 * lines when there are two words or more. */
export function heroLines(words: string, w: number, h: number): string[] {
  const parts = words.split(/\s+/);
  if (w > h || parts.length < 2) return [words];
  let best: [string, string] = [words, ''];
  let score = Infinity;
  for (let i = 1; i < parts.length; i++) {
    const a = parts.slice(0, i).join(' '), b = parts.slice(i).join(' ');
    const worst = Math.max(a.length, b.length);
    if (worst < score) { score = worst; best = [a, b]; }
  }
  return best;
}

export function heroJob(p: Plan) {
  const [W, H] = SHAPES[p.shape];
  const safe = safeRect(p.shape);
  const face = faceFor(p.style, p.words);
  const meshes = heroLines(p.words, W, H).map((text) => resolveType({
    kind: 'text', text, font: face.file, licence: 'OFL-1.1',
    source: face.source, size: EM, depth: DEPTH,
    bevel: hasArabic(text) ? ARABIC_BEVEL : BEVEL,
    bevelSegments: 4, direction: 'auto',
    tracking: hasArabic(text) ? 0 : trackingFor(text, p.tracking),
  }, FONT_DIR));
  const width = Math.max(...meshes.map((m) =>
    m.spec.bounds.max[0] - m.spec.bounds.min[0]));
  let y = 0;
  const lines = [...meshes].reverse().map((m) => {
    const line = { positions: m.mesh.positions, normals: m.mesh.normals,
      indices: m.mesh.indices, y };
    y += m.spec.bounds.max[1] + LEADING;
    return line;
  }).reverse();
  const height = y - LEADING;
  // pixels per cm at the end of the drift, inside the safe area
  const room = p.sub ? 0.7 : 0.9;
  const px = Math.min(safe.w * 0.96 / (DRIFT_TO * width),
    safe.h * room / (DRIFT_TO * height));
  const cy = safe.y + safe.h * (p.sub ? 0.45 : 0.5);
  const frames = Array.from({ length: p.frames }, (_, f) => ({
    seen: f > p.hitFrames[0] - ARRIVAL_FRAMES,
    fast: isFast(f, [p.hitFrames[0]]),
    // the push: the camera closes in as the drift grows the title
    push: driftScale(f, p.frames),
    grow: ARRIVAL_FROM + (1 - ARRIVAL_FROM) * arrival(f, p.hitFrames[0]),
  }));
  return {
    job: { w: W, h: H, fps: p.fps, shutter: SHUTTER, lines, frames,
      width, height, px, cy, depth: DEPTH,
      face: filmWhite(p.brand.accent, 0.1),
      side: clampColour(p.brand.accent),
      rim: clampColour(p.brand.primary) },
    /** Where the small words go: under the title at its largest. */
    subTop: cy + (height * px * DRIFT_TO) / 2 + H * 0.02,
  };
}

/** Renders the seen frames of the solid title into `dir`. */
export async function renderSolid(
  job: ReturnType<typeof heroJob>['job'], dir: string, samples = 12,
): Promise<void> {
  const py = findBpyPython();
  if (!py) {
    throw new Error('Blender (bpy) not found: run '
      + 'packages/studio/three-d/scripts/install-blender.sh');
  }
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, 'job.json');
  fs.writeFileSync(file, JSON.stringify({ ...job, samples }));
  await runBlenderScript(py, script, [file, dir]);
}
