// A paced story as one studio composition: a moving ground under the
// whole film, each beat's words and drawn moment over it, one hero join
// at the turn, and the kit's small sounds on every landing.
import { paceOf } from './social-story-pace.mjs';
import { drawn } from './social-story-draw.mjs';

const SAFE = { top: 269, bottom: 672, left: 65, right: 65 };
const FONTS = [['plex', 'en', 400, 'IBMPlexSans-Regular', 1],
  ['plex', 'en', 700, 'IBMPlexSans-Bold', 1],
  ['plex-ar', 'ar', 400, 'IBMPlexSansArabic-Regular', 1.17],
  ['plex-ar', 'ar', 700, 'IBMPlexSansArabic-Bold', 1.17]]
  .map(([id, lang, weight, f, scale]) => ({ id, lang, weight, scale,
    file: `../assets/fonts/${f}.woff2` }));
const JOIN = 10;
export const tv = (text) => ({ text: String(text),
  lang: /[؀-ۿ]/.test(text) ? 'ar' : 'en' });

export const lookOf = (brand) => ({ ground: brand?.colours?.ground
  ?? '#10151c', ink: brand?.colours?.ink ?? '#f4f6f8',
accent: brand?.colours?.accent ?? '#f7c948' });

const clip = (id, component, from, to, layer, props) =>
  ({ id, component, from, to, layer, props });

/** A thread picked up again keeps what was last said in it. */
const earlier = (beats, i) => beats.slice(0, i).findLast((b) =>
  b.show.kind === 'chat' && b.show.who === beats[i].show.who)
  ?.show.messages.slice(beats[i].show.messages.length < 3 ? -1 : 9) ?? [];

/** The words and the drawn moment of beat `i`. */
function beatClips(b, i, p, turn, k, before) {
  const early = i === turn ? JOIN : 0;
  const late = i === turn - 1 ? 0 : p.frames - 1;
  const to = i === turn - 1 ? p.from + p.frames - 1 + JOIN
    : p.from + late;
  const last = b.show.kind === 'end';
  const exit = i === turn - 1 || last ? 0 : 6;
  const alone = ['words', 'picture'].includes(b.show.kind);
  const head = clip(`w${i}`, 'story-words', p.from - early, to, 5, {
    text: tv(b.words), ...k.look, exitFrames: exit,
    start: i ? 1 + early / 2 : -24,
    ...(b.light ? { light: b.light } : {}),
    ...(alone ? { size: 132, top: 560 } : {}),
    // over a picture the words sit low, clear of a face
    ...(b.show.kind === 'picture' ? { size: 120, top: 880 } : {}),
    ...(last ? { size: 84, top: 340, centre: 1 } : {}) });
  const art = drawn(b.show, { ...p, early, before }, k);
  return { head, art: art && clip(`a${i}`, art.component, p.from - early,
    to, art.layer ?? 3, { ...art.props, ...(art.still ? {} : k.look),
      ...(art.still || last ? {} : { exitFrames: exit }) }) };
}

function joinsOf(rows, turn, pace) {
  if (turn < 1) return [];
  const at = pace.beats[turn].from;
  return ['head', 'art'].flatMap((part) => {
    const out = rows[turn - 1][part];
    const into = rows[turn][part];
    return out && into ? [{ id: `turn-${part}`, kind: 'whip-blur-push',
      out: out.id, in: into.id, at: at - JOIN + 1, frames: JOIN,
      props: { way: 'up', blur: 60, settle: 0 } }] : [];
  });
}

const SOUND = { chat: 'pop', alerts: 'pop', record: 'tick', pile: 'click',
  clock: 'tick' };

/** A small sound on each thing that lands, a sweep into the turn. */
export function soundsOf(beats, pace) {
  const at = (f) => Math.min(pace.frames - 1, Math.max(0, f)) / 30;
  const out = [{ event: 'bed', at: 0, gainDb: -4 }];
  pace.beats.forEach((p, i) => {
    const kind = beats[i].show.kind;
    if (beats[i].purpose === 'turn' && beats[i - 1]?.purpose !== 'turn') {
      out.push({ event: 'whoosh', at: at(p.from - 5) });
      out.push({ event: 'hit', at: at(p.from + 2), gainDb: -6 });
    } else if (i) out.push({ event: 'whoosh', at: at(p.from), gainDb: -10 });
    for (const f of SOUND[kind] ? p.at : []) out.push({ event: SOUND[kind],
      at: at(p.from + f + 3), gainDb: -4 });
    if (kind === 'end') out.push({ event: 'logo', at: at(p.from + 8) });
  });
  return out.slice(0, 64);
}

/** The composition of a story: `brand` = { colours, wordmark, name,
 * product }; `plate` the piece's picture file, when a beat shows it. */
export function storyComposition(story, { brand, plate } = {}) {
  const beats = story.beats;
  const pace = paceOf(beats);
  const frames = pace.frames;
  const turn = beats.findIndex((b) => b.purpose === 'turn');
  const look = lookOf(brand);
  const k = { look, brand };
  const rows = beats.map((b, i) => beatClips(b, i, pace.beats[i], turn, k,
    earlier(beats, i)));
  const ground = clip('ground', 'story-backdrop', 0, frames - 1, 0, {
    ...look, beats: pace.beats.map((p) => p.from).join(','),
    turn: pace.beats[Math.max(0, turn)].from });
  return { canvas: { width: 1080, height: 1920, fps: 30, frames },
    safe: SAFE, fonts: FONTS,
    sources: plate ? [{ id: 'plate', kind: 'photograph', path: plate }] : [],
    tracks: [{ id: 'ground', depth: 3, clips: [ground] },
      { id: 'art', fixed: true, clips: rows.map((r) => r.art)
        .filter(Boolean) },
      { id: 'words', fixed: true, clips: rows.map((r) => r.head) }],
    joins: joinsOf(rows, turn, pace),
    camera: { moves: [{ id: 'drift', kind: 'push', from: 0, to: frames - 1,
      props: { zoom: 1.12, travel: 1, ease: 'sineInOut', focus: 2,
        aperture: 4 } }] },
    render: { blurSamples: 4, shutter: 0.5 } };
}
