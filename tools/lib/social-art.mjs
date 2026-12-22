// The art film on the studio's composition route: direction, designed
// sound, then the render, which is measured before it is accepted.
import { createHash, randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { claudeAsk } from './claude-ask.mjs';
import { directionFor } from './social-art-direction.mjs';
import { artScript } from './social-art-story.mjs';
import { renderComp } from './social-motion.mjs';
import { withUsage } from './usage.mjs';
import { longestStill, motionFrames, stillFault }
  from './social-story-look.mjs';

// the seat that directs: the department's designer, with the designer's packs
const seated = (ask) => (call) => withUsage({ role: 'graphic-designer',
  service: 'social-content', step: 'social-art-direction' },
() => ask(call));
const at = (p) => new URL(`../../${p}`, import.meta.url);
const studio = (f) => import(at(`packages/studio/src/${f}.ts`).href);
const MADE = 'packages/studio/assets/made';

/** The face files and the score, copied where a composition may read. */
export async function assetsOf(direction) {
  const { FACE_FILES } = await studio('families/art/cast');
  const { score } = await studio('families/art/score');
  const { writeWav } = await studio('sound/wav');
  fs.mkdirSync(at(`${MADE}/art-fonts`), { recursive: true });
  const fonts = Object.entries(FACE_FILES).map(([face, file]) => {
    const name = `art-fonts/${face}${path.extname(file)}`;
    const to = at(`${MADE}/${name}`);
    if (!fs.existsSync(to)) fs.copyFileSync(at(file), to);
    return { id: `art-${face}`, lang: 'en', weight: 400, scale: 1,
      file: `../assets/made/${name}` };
  });
  const own = `art-${process.pid}-${randomUUID().slice(0, 8)}.wav`;
  writeWav(at(`${MADE}/${own}`).pathname, score(direction));
  return { fonts, wav: `../assets/made/${own}`,
    drop: () => fs.rmSync(at(`${MADE}/${own}`), { force: true }) };
}

export async function artComposition(film, { fonts, wav }) {
  const { totalFrames, SAFE } = await studio('families/art/types');
  const frames = totalFrames(film.d);
  const clip = (id, component, layer, props) =>
    ({ id, component, from: 0, to: frames - 1, layer, props });
  return { canvas: { width: 1080, height: 1920, fps: 30, frames },
    safe: { top: SAFE.top, bottom: 1920 - SAFE.bottom, left: SAFE.left,
      right: 1080 - SAFE.right },
    fonts, sources: [{ id: 'score', kind: 'sound', path: wav }],
    tracks: [
      { id: 'ground', fixed: true, clips: [clip('ground', 'story-art', 0,
        { plan: JSON.stringify({ ...film, only: 'ground' }) })] },
      { id: 'room', depth: 4, clips: [clip('room', 'story-room', 1,
        { colours: film.d.cast.map((m) => m.colour).join() })] },
      { id: 'art', depth: 1, clips: [clip('art', 'story-art', 2,
        { plan: JSON.stringify({ ...film, only: 'cast' }) })] }],
    cues: [{ id: 'score', source: 'score', role: 'bed', at: 0 }],
    camera: { moves: [{ id: 'lean', kind: 'push', from: 0, to: frames - 1,
      props: { zoom: 1.03, travel: 1, ease: 'sineInOut', focus: 1,
        aperture: 3 } }] },
    render: { blurSamples: 6, shutter: 0.4 } };
}

const hashOf = (x) => createHash('sha256').update(JSON.stringify(x))
  .digest('hex').slice(0, 12);

/** The piece's direction: the one filed for these words, or a new one. */
async function filed({ script, brand, ask, wordmark, id, dir }) {
  const file = path.join(dir, `${id}-direction.json`);
  const of = hashOf([script, brand?.colours ?? null]);
  if (fs.existsSync(file)) {
    const kept = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (kept.of === of) return kept;
  }
  const got = { of, ...await directionFor({ script, brand, ask, wordmark }) };
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(file, JSON.stringify(got, null, 1));
  return got;
}

/** Renders the story: { ok, film, sheet, measures, frames }. A fault of
 * ours is answered here, never by asking for another script. */
export async function renderArt({ motion, id, dir, brand, ask = claudeAsk }) {
  try {
    const script = artScript(motion.story, brand);
    const wordmark = brand?.wordmark?.onDark;
    const got = await filed({ script, brand,
      ask: ask && seated(ask), wordmark, id, dir });
    const film = { d: got.direction, s: script, wordmark };
    const assets = await assetsOf(film.d);
    try {
      const out = await renderComp(await artComposition(film, assets), id,
        dir);
      if (!out.ok) return out;
      const still = stillFault(longestStill(motionFrames(
        path.resolve(dir, out.film))));
      return still.length ? { ok: false, message: still.join('; ') } : out;
    } finally { assets.drop(); }
  } catch (e) {
    return { ok: false, message: String(e?.message ?? e).slice(0, 500) };
  }
}
