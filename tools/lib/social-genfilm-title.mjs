// The hero title of a film and its set (LEDGER 5ax): studio mark, cards
// between scenes, hero title and closing card, real letters drawn over the
// film on a transparent ground. A trailer or launch film carries a title;
// a brief that asks for none gets none. The order is checked before
// anything is paid: a film that asked for a title it cannot have is not
// made, and is never delivered without it.
import fs from 'node:fs';
import path from 'node:path';
import { ffmpeg } from './social-genfilm-ffmpeg.mjs';
import { END_709 } from './rec709.mjs';
import { shapeOfFilm } from './social-genfilm-shape.mjs';
import { kitParts, kitPlan } from './social-genfilm-kit.mjs';

const HEX = /^#[0-9a-fA-F]{6}$/;
/** The beat sheet kinds whose film carries a hero title. */
export const TITLED = ['trailer', 'launch'];

const NONE = new RegExp('\\bno (hero |opening |closing |end )?title'
  + '( card)?s?\\b|^title( card)?s?$', 'i');

const words = (x) => x && typeof x === 'object' && typeof x.words === 'string'
  && x.words.trim() && (x.sub === undefined || typeof x.sub === 'string');
const only = (x, keys) => Object.keys(x).every((k) => keys.includes(k));
const part = (x, more = []) => words(x) && only(x, ['words', 'sub', ...more]);

/** The reasons, in words, `film.title` cannot be asked; [] when fine. */
export function titleFaults(film) {
  const t = film?.title;
  if (t === undefined) return [];
  const bad = !words(t) || !only(t, ['words', 'sub', 'style', 'brand',
    'mark', 'cards', 'closing']) || typeof t.style !== 'string'
    || !HEX.test(t.brand?.primary) || !HEX.test(t.brand?.accent)
    || ['mark', 'closing'].some((k) => t[k] !== undefined && !part(t[k]))
    || (t.cards !== undefined && (!Array.isArray(t.cards) || t.cards.some(
      (c) => !part(c, ['shot']) || !Number.isInteger(c.shot) || c.shot < 2)));
  return bad ? ['title is { words, sub?, style, brand: { primary, accent }, '
    + 'mark?: { words, sub? }, cards?: [{ shot, words, sub? }], closing?: '
    + '{ words, sub? } } with #RRGGBB colours'] : [];
}

/** The client's words that forbid a title, or ''. */
export const noTitleAsked = (brief) => [brief?.mustNotSay ?? []].flat()
  .map(String).find((s) => NONE.test(s.trim())) ?? '';

/** The film's kind of beat sheet, as its prepared list names it. */
const kindOf = (film) => film?.prepared?.beatSheet?.kind;

/** What the title rule finds wrong with `film` for this `brief`. */
export function titleRuleFaults(film, brief) {
  if (noTitleAsked(brief)) return film?.title === undefined ? []
    : ['title: the brief asks for no title; leave `title` out'];
  return film?.title === undefined && TITLED.includes(kindOf(film))
    ? [`title: a ${kindOf(film)} film carries a hero title; ask it as `
      + '`title`'] : [];
}

/** The order one Blender or page piece is made from: the film's shape. */
export const titleOrder = (film, p) => ({ words: p.words,
  ...(p.sub ? { sub: p.sub } : {}), piece: p.piece,
  style: film.title.style, brand: film.title.brand,
  shape: shapeOfFilm(film).aspect, size: '1080p' });

/** A piece still in the queue holds the film. */
const notReady = (why) => Object.assign(new Error('film held: the title is '
  + `still being made (${why}); run the film again (LEDGER 5ax)`),
{ unprepared: true });

/** Refuses, free and before any payment, a title that cannot be made or
 * that the film's cuts have no room for. Every piece is rendered before the
 * first paid call, so a wait for one never buys a shot again. */
export async function readyTitle({ film, shots, d, dir }) {
  const faults = titleRuleFaults(film, d.brief);
  if (faults.length) throw new Error(`${faults.join('; ')}; nothing was `
    + 'made');
  if (!film.title) return;
  if (!d.titleCheck || !d.title || !d.layTitle || !d.effects) {
    throw new Error('the film asks for a title and this host has no title '
      + 'or sound door for it; nothing was made');
  }
  const parts = kitParts(film.title);
  for (const p of parts) p.seconds = (await d.titleCheck(titleOrder(film,
    p))).seconds;
  kitPlan(parts, shots.map((s) => s.seconds));
  const waiting = [];
  for (const p of parts) {
    const got = await d.title(titleOrder(film, p), dir);
    if (got.pending) waiting.push(`${p.piece} ${got.why}`);
  }
  if (waiting.length) throw notReady(waiting.join(', '));
}

/** Every piece made and laid where it belongs on `out`. Returns the
 * record; `hitAt` is where the hero title lands, for the deep hit. */
export async function laidTitle({ film, out, made, cut, dir, d }) {
  if (!film.title) return undefined;
  const parts = kitParts(film.title);
  for (const p of parts) {
    const got = await d.title(titleOrder(film, p), dir);
    if (got.pending) throw notReady(got.why);
    Object.assign(p, got);
  }
  const { lengthMs } = await d.probe(out);
  const cuts = made.filter((m) => !m.absorbed)
    .map((m, i) => cut?.rows[i]?.seconds ?? m.seconds);
  const placed = kitPlan(parts, cuts, lengthMs / 1000);
  await d.layTitle(out, placed.map((p) => ({ file: p.file, at: p.at })));
  const hero = placed.find((p) => p.piece === 'hero');
  const at3 = (n) => Math.round(n * 1000) / 1000;
  return { pieces: placed.map((p) => ({ piece: p.piece,
    file: path.basename(p.file), seconds: p.seconds, at: at3(p.at) })),
  hitAt: at3(hero.at + (hero.landsAt ?? 0)) };
}

/** The pieces, whose ground is transparent, over `film`, each from `at`. */
export function overlayTitle(film, pieces) {
  const out = `${film}.titled.mp4`;
  const inputs = pieces.flatMap((p) => ['-itsoffset', String(p.at), '-i',
    p.file]);
  const chain = pieces.map((_p, i) => `[v${i}][${i + 1}:v]overlay=`
    + `format=auto:eof_action=pass[v${i + 1}]`).join(';');
  ffmpeg(['-i', film, ...inputs, '-filter_complex', `[0:v]null[v0];${chain};`
    + `[v${pieces.length}]${END_709}[v]`, '-map', '[v]', '-map', '0:a?',
    '-c:v', 'libx264', '-c:a', 'copy', out]);
  fs.renameSync(out, film);
}
