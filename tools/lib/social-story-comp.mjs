// The composition of a story film: one scene held behind everything, the
// words of each beat above, and each beat's drawn moment at a station of
// that scene. The camera travels between the stations (no cuts), and
// every sound is made by the studio.
import { drawn } from './social-story-draw.mjs';
import { paceOf } from './social-story-pace.mjs';

export const tv = (t) => ({ text: String(t).trim(),
  lang: /[\u0621-\u064A]/.test(t) ? 'ar' : 'en' });

const SAFE = { top: 269, bottom: 672, left: 65, right: 65 };
const FONTS = [['plex', 'en', 400, 'IBMPlexSans-Regular', 1],
  ['plex', 'en', 700, 'IBMPlexSans-Bold', 1],
  ['plex-ar', 'ar', 400, 'IBMPlexSansArabic-Regular', 1.17],
  ['plex-ar', 'ar', 700, 'IBMPlexSansArabic-Bold', 1.17]]
  .map(([id, lang, weight, f, scale]) => ({ id, lang, weight, scale,
    file: `../assets/fonts/${f}.woff2` }));
/** Half a camera travel: neighbouring beats overlap by twice this. */
export const HALF = 9;

export const lookOf = (brand) => ({ ground: brand?.colours?.ground
  ?? '#10151c', ink: brand?.colours?.ink ?? '#f4f6f8',
accent: brand?.colours?.accent ?? '#f7c948' });

const clip = (id, component, from, to, layer, props) =>
  ({ id, component, from, to, layer, props });

/** Where the camera stands for each moment: it travels between them. */
export const stationOf = (kind) => ({ chat: 0, picture: 0, end: 0,
  pile: 2, app: 3 })[kind] ?? 1;

/** How clearly the scene shows behind each kind of moment. */
const SHARP = { picture: 1, chat: 0.4, app: 0.4, systems: 0.35,
  words: 0.3, end: 0.15 };

/** A thread picked up again keeps what was last said in it. */
const earlier = (beats, i) => beats.slice(0, i).findLast((b) =>
  b.show.kind === 'chat' && b.show.who === beats[i].show.who)
  ?.show.messages.slice(beats[i].show.messages.length < 3 ? -1 : 9) ?? [];

function headClip(b, i, span, k) {
  const last = b.show.kind === 'end';
  const alone = ['words', 'picture'].includes(b.show.kind);
  // one headline at a time: it gives way exactly at the beat
  return clip(`w${i}`, 'story-words', span.from + span.early,
    span.to - span.late, 5, {
    text: tv(b.words), ...k.look, exitFrames: last ? 0 : 6,
    start: i ? 2 : -24,
    ...(b.light ? { light: b.light } : {}),
    ...(['chat', 'app'].includes(b.show.kind)
      ? { size: 96, top: 284 } : {}),
    ...(b.show.kind === 'systems' ? { size: 92, top: 280 } : {}),
    ...(alone ? { size: 132, top: 560 } : {}),
    // over the scene the words sit low, clear of a face
    ...(b.show.kind === 'picture' ? { size: 120, top: 900 } : {}),
    ...(last ? { size: 150, top: 292, centre: 1 } : {}) });
}

function artClip(beats, i, span, p, k) {
  const b = beats[i];
  const art = drawn(b.show, { ...p, early: span.early,
    before: earlier(beats, i) }, k);
  if (!art) return null;
  // the same moment going on is not left and re-entered
  const move = (j) => (!beats[j] ? 0 : beats[j].show.kind === b.show.kind
    ? -1 : Math.sign(stationOf(b.show.kind)
      - stationOf(beats[j].show.kind)) * 1180);
  return clip(`a${i}`, art.component, span.from, span.to, 3, { ...art.props,
    ...k.look, ...(b.show.kind === 'end' ? {} : {
      enterX: i ? move(i - 1) : -1, exitX: move(i + 1) }) });
}

function spanOf(beats, pace, i) {
  const p = pace.beats[i];
  const same = (j) => beats[j]?.show.kind === beats[i].show.kind;
  const early = !i || same(i - 1) ? 0 : HALF;
  const late = i === pace.beats.length - 1 || same(i + 1) ? 0 : HALF;
  return { from: p.from - early, to: p.from + p.frames - 1 + late, early,
    late };
}

const SOUND = { chat: 'pop', alerts: 'pop', record: 'tick', pile: 'click',
  clock: 'tick', app: 'pop' };

/** Whooshes at the travels, a hit where the story turns, one of the
 * kit's small sounds for what lands. */
export function soundsOf(beats, pace) {
  const at = (f) => Math.min(pace.frames - 1, Math.max(0, f)) / 30;
  const out = [{ event: 'bed', at: 0, gainDb: -4 }];
  pace.beats.forEach((p, i) => {
    const { kind, one } = beats[i].show;
    const turn = beats[i].purpose === 'turn'
      && beats[i - 1]?.purpose !== 'turn';
    if (i) {
      out.push({ event: 'whoosh', at: at(p.from - HALF),
        ...(turn ? {} : { gainDb: -8 }) });
    }
    // the systems are heard to become one where they are seen to
    if (turn) out.push({ event: 'hit', gainDb: -6,
      at: at(p.from + (one ? 52 : 2)) });
    for (const f of SOUND[kind] ? p.at : []) out.push({ event: SOUND[kind],
      at: at(p.from + f + 3), gainDb: -4 });
    if (kind === 'end') out.push({ event: 'logo', at: at(p.from + 8) });
  });
  return out.slice(0, 64);
}

const csv = (xs) => xs.join(',');

/** The composition of a story: `brand` = { colours, wordmark, name,
 * product }; `plate` the piece's picture, the scene the film stands in. */
export function storyComposition(story, { brand, plate } = {}) {
  const beats = story.beats;
  const pace = paceOf(beats);
  const frames = pace.frames;
  const turn = beats.findIndex((b) => b.purpose === 'turn');
  const k = { look: lookOf(brand), brand };
  const spans = beats.map((_b, i) => spanOf(beats, pace, i));
  const ground = clip('ground', 'story-backdrop', 0, frames - 1, 0, {
    ...k.look, beats: csv(pace.beats.map((p) => p.from)),
    turn: pace.beats[Math.max(0, turn)].from,
    stations: csv(beats.map((b) => stationOf(b.show.kind))),
    sharp: csv(beats.map((b) => SHARP[b.show.kind] ?? 0)),
    source: 'plate' });
  return { canvas: { width: 1080, height: 1920, fps: 30, frames },
    safe: SAFE, fonts: FONTS,
    sources: [{ id: 'plate', kind: 'photograph', path: plate }],
    tracks: [{ id: 'ground', depth: 3, clips: [ground] },
      { id: 'art', fixed: true, clips: beats.map((_b, i) => artClip(beats,
        i, spans[i], pace.beats[i], k)).filter(Boolean) },
      { id: 'words', fixed: true, clips: beats.map((b, i) => headClip(b, i,
        spans[i], k)) }],
    camera: { moves: [{ id: 'drift', kind: 'push', from: 0, to: frames - 1,
      props: { zoom: 1.12, travel: 1, ease: 'sineInOut', focus: 2,
        aperture: 2 } }] },
    render: { blurSamples: 2, shutter: 0.5 } };
}
