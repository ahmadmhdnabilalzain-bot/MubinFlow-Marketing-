// The exam's pieces at rest (LEDGER 5co): cuts each piece's screens from
// the boxes in rest.json, the same widths for good and rejected, under
// names that tell nothing. No model, no page visit: our own pictures from
// git, other sites' from the sheets (never in git).
// Run: node tools/clean-pool-exam-rest.mjs --pictures <sheets dir>
//      --out <dir> [--list more.json]
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
export const REST = path.join(ROOT,
  'docs/verification/clean-pool/exam/rest.json');
export const WIDTHS = { desktop: 1440, phone: 390 };

const join = (v) => [v].flat().join('');
const digest = (bytes) => createHash('sha256').update(bytes).digest('hex');

/** A folder name from the id: the same every run, and says nothing. */
export const neutral = (id) => `w${digest(`rest ${id}`).slice(0, 7)}`;

function source(shot, pictures) {
  if (shot.git) {
    return execFileSync('git', ['show', join(shot.git)],
      { cwd: ROOT, maxBuffer: 1 << 28 });
  }
  const bytes = fs.readFileSync(path.join(pictures, join(shot.sheet)));
  if (digest(bytes) !== join(shot.sha256)) {
    throw new Error(`${join(shot.sheet)} is not the sheet picked from`);
  }
  return bytes;
}

function cut(bytes, [x, y, w, h], width, file) {
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', 'pipe:0', '-vf',
    `crop=${w}:${h}:${x}:${y},scale=${width}:-2`, '-frames:v', '1', '-q:v',
    '3', file], { input: bytes });
}

/** Writes <out>/<neutral>/<view>-<n>.jpg; returns { id: folder }. */
export function build(pieces, { pictures, out }) {
  const map = {};
  for (const [id, views] of Object.entries(pieces)) {
    const dir = path.join(out, neutral(id));
    fs.mkdirSync(dir, { recursive: true });
    for (const [view, shots] of Object.entries(views)) {
      shots.forEach((shot, i) => cut(source(shot, pictures), shot.box,
        WIDTHS[view], path.join(dir, `${view}-${i + 1}.jpg`)));
    }
    map[id] = dir;
  }
  return map;
}

export const readRest = (file = REST) =>
  JSON.parse(fs.readFileSync(file, 'utf8')).pieces;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const opt = (name) => {
    const i = process.argv.indexOf(`--${name}`);
    return i < 0 ? null : process.argv[i + 1];
  };
  const [pictures, out] = [opt('pictures'), opt('out')];
  if (!pictures || !out) throw new Error('--pictures --out');
  const more = opt('list');
  const map = build({ ...readRest(), ...more ? readRest(more) : {} },
    { pictures, out });
  console.log(`${Object.keys(map).length} pieces at rest in ${out}`);
}
