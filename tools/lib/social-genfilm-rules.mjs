// The owner's film rules that code can see (LEDGER 5ax): each refusal is
// one plain reason. Checked with the prepared list, before any paid call.
// Rules already refused elsewhere (a shot over 8 s, words asked on screen,
// an end picture with tagged references) are not repeated here.
import { REEL, shapeOfFilm } from './social-genfilm-shape.mjs';
import { CLASSES } from './frame-rate.mjs';
import fs from 'node:fs';
import path from 'node:path';

export const FPS = CLASSES.cinematic.deliver;
/** Shorter shots are often skipped by the model: make and cut in edit. */
export const MIN_MADE_SECONDS = 3;
/** Our target for natural speech (the maker's limit is 5). */
export const WORDS_A_SECOND = 2.5;
export const BEAT_KINDS = ['social', 'trailer', 'launch'];

import { emiratiFault } from './national-dress.mjs';

const str = (x) => typeof x === 'string' && x.trim() !== '';
const FAST = new RegExp('\\b(fight(s|ing)?|danc(e|es|ing)|run(s|ning)?|'
  + 'sprint\\w*|chas(e|es|ing)|jump(s|ing)?|skat(e|es|ing))\\b', 'i');
const TRAVELS = new RegExp('\\b(track(s|ing)?|travel\\w*|orbit\\w*|'
  + 'fly(ing)?|flies|follow\\w*|crane|drone|dolly)\\b', 'i');
// words the film lint does not catch: a sign or label asked to read
const SIGNS = new RegExp('\\b(sign|label|poster|board|banner)\\b[^.]{0,30}'
  + '\\b(says?|saying|reads?|reading|with (the )?(text|words?))\\b|'
  + '\\btext\\b.{0,20}on screen', 'i');
const CUTS = /\b(cuts? to|hard cut|jump cut|smash cut)\b/i;

/** Width and height from a PNG or JPEG header, else null. */
export function sizeOf(bytes) {
  if (bytes.length > 24 && bytes.readUInt32BE(0) === 0x89504e47) {
    return { w: bytes.readUInt32BE(16), h: bytes.readUInt32BE(20) };
  }
  if (bytes.length < 4 || bytes.readUInt16BE(0) !== 0xffd8) return null;
  for (let i = 2; i + 9 < bytes.length;) {
    const marker = bytes[i + 1];
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc]
      .includes(marker)) {
      return { h: bytes.readUInt16BE(i + 5), w: bytes.readUInt16BE(i + 7) };
    }
    i += 2 + bytes.readUInt16BE(i + 2);
  }
  return null;
}

const isFile = (p) => fs.existsSync(p) && fs.statSync(p).isFile();
const shaped = (s, { width, height }) => s
  && Math.abs(s.w / s.h - width / height) < 0.0057;

/** Every reference picture of the list has the film's shape. */
export function shapeFaults(list, dir, shape = REEL) {
  if (list.aspect !== shape.aspect) return [`shape is ${shape.aspect} for `
    + 'this platform, named on the list as `aspect`'];
  const rows = (x) => Array.isArray(x) ? x : [];
  const files = [...rows(list.cast).flatMap((c) => [c?.sheet,
    ...Object.values(c?.views ?? {})]),
    ...rows(list.places).flatMap((c) => [c?.picture,
      ...rows(c?.sides).map((s) => s?.picture)]),
    ...rows(list.props).flatMap((c) => rows(c?.pictures))];
  return files.filter((f) => str(f) && path.basename(f) === f
    && isFile(path.join(dir, f)))
    .filter((f) => !shaped(sizeOf(fs.readFileSync(
      path.join(dir, f))), shape))
    .map((f) => `reference ${f} is not a ${shape.aspect} PNG or JPEG: crop `
      + 'it to the film\'s shape first');
}

/** The beat sheet: a trailer or launch film names acts and seconds a
 * shot; a social film says its own pace. */
export function beatFaults(sheet, plan) {
  if (!BEAT_KINDS.includes(sheet?.kind)) return ['beatSheet: kind is one '
    + `of ${BEAT_KINDS.join(', ')}`];
  if (sheet.kind === 'social') return str(sheet.pace) ? []
    : ['beatSheet: a social film says its opening seconds and pace'];
  const acts = Array.isArray(sheet.acts) ? sheet.acts : [];
  const out = acts.length ? [] : ['beatSheet: a trailer or launch film '
    + 'names its acts'];
  out.push(...acts.filter((a) => !(a?.secondsAShot > 0)
    || !Array.isArray(a.shots)).map((a) => `beatSheet: act ${a?.act} names `
    + 'its shots and the seconds a shot'));
  const placed = new Set(acts.flatMap((a) => a?.shots ?? []));
  return [...out, ...plan.filter((p) => !placed.has(p.id))
    .map((p) => `beatSheet: shot ${p.id} is in no act`)];
}

function blenderFaults(e, at, dir) {
  const needed = FAST.test(e.action ?? '') || TRAVELS.test(e.camera ?? '');
  const b = e.blender;
  if (str(b?.file)) {
    const ok = path.basename(b.file) === b.file
      && isFile(path.join(dir, b.file));
    return ok ? [] : [`${at}: the Blender version ${b.file} is not on file`];
  }
  if (needed) return [`${at}: people move fast or the camera travels, so it `
    + 'needs a Blender version of the shot'];
  return str(b?.none) ? [] : [`${at}: blender is {"file"} or {"none": why}`];
}

function shotRules({ e, p, film, dir }) {
  const at = `shot ${p.id}`;
  const out = [];
  if (!str(e.lens)) out.push(`${at} states no lens`);
  if (!str(e.sound?.music) || !str(e.sound?.speech)) out.push(`${at}: sound `
    + 'states music and speech, each a few words or "none"');
  if (p.spoken && e.sound?.speech === 'none') out.push(`${at} is spoken: `
    + 'its speech is not "none"');
  if (e.person === true && !str(e.placement)) out.push(`${at}: say where in `
    + 'the frame each person is (placement)');
  const tagged = p.spoken || p.with.length;
  const refs = Array.isArray(e.refs) ? e.refs : [];
  if (tagged && !refs.length) out.push(`${at}: name each reference and its `
    + 'job (refs)');
  out.push(...refs.filter((r) => !str(r?.name) || !str(r?.job))
    .map(() => `${at}: a reference has no name or no job`));
  if (p.seconds < MIN_MADE_SECONDS) out.push(`${at} is ${p.seconds} s: make `
    + `it ${MIN_MADE_SECONDS} s or more and cut it short in the edit`);
  const line = film.shots[Number(p.id.slice(1)) - 1].line;
  if (str(line)) {
    const rate = line.trim().split(/\s+/).length / p.seconds;
    if (rate > WORDS_A_SECOND) out.push(`${at}: the line runs at `
      + `${rate.toFixed(1)} words a second; ${WORDS_A_SECOND} is the most`);
  }
  if (CUTS.test(`${p.scene} ${e.action}`) && !/\bshot \d/i.test(
    `${p.scene} ${e.action}`)) out.push(`${at}: a cut is written with shot `
    + 'numbers');
  if (SIGNS.test(`${p.scene} ${e.action}`)) out.push(`${at}: asks the model `
    + 'for words on screen; words are laid on by code');
  return [...out, ...blenderFaults(e, at, dir)];
}

/** The line of speech is written once: never also in a scene or action. */
function onceFaults(film, list) {
  const words = [...film.shots.map((s) => s.scene),
    ...list.map((e) => e?.action)].join('\n').toLowerCase();
  return film.shots.filter((s) => str(s.line)
    && words.includes(s.line.trim().toLowerCase()))
    .map(() => 'the spoken line is also written in a scene or action: '
      + 'write it once, as the line');
}

// Ruled 24 December: no client piece carries generated music until the
// licence is in place, and no generated person wears Emirati national
// dress, is presented as Emirati or speaks its dialect.
/** Every string in a value, each on its own line. */
const wordsIn = (v) => (typeof v === 'string' ? v : v && typeof v
  === 'object' ? Object.values(v).map(wordsIn).join('\n') : '');

function settledFaults(film, list, shots) {
  const music = film.beat === true || film.score !== undefined
    || shots.some((e) => str(e?.sound?.music) && e.sound.music !== 'none');
  const words = wordsIn([film.shots, film.speaker, film.guest, shots,
    list.cast, list.clothes, list.story, list.storyboard]);
  const ruled = emiratiFault(words);
  return [...(music ? ['no generated music in a client piece until the '
    + 'licence is in place: every shot states music "none", and the film '
    + 'has no `beat` or `score`'] : []),
  ...(ruled ? [`${ruled}; the client may supply their own people`] : [])];
}

export function ruleFaults({ film, list, plan, dir }) {
  const shots = Array.isArray(list.shotList) ? list.shotList : [];
  return [...shapeFaults(list, dir, shapeOfFilm(film)),
    ...beatFaults(list.beatSheet, plan),
    ...plan.flatMap((p) => {
      const e = shots.find((x) => x?.shot === p.id);
      return e ? shotRules({ e, p, film, dir }) : [];
    }), ...onceFaults(film, shots), ...settledFaults(film, list, shots)];
}

/** The sound, lens and camera of a shot, as words for its request. */
export const saidOf = (e) => [`Lens: ${e.lens}.`, `Camera: ${e.camera}.`,
  e.sound.music === 'none' ? 'No music.' : `Music: ${e.sound.music}.`,
  e.sound.speech === 'none' ? 'No speech.' : `Speech: ${e.sound.speech}.`]
  .join(' ');
