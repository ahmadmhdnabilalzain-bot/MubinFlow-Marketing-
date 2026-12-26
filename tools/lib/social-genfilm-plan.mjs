// The generated film of a reel or a story (LEDGER 4vy, capability reach
// soc-film): a reel may ask for `film` instead of `motion`: one to
// twelve shots (up to 60 s, 4wi) made by Happy Wan on fal, one invented
// speaker whose voice is bound to them, each silent shot starting from
// the last frame of the shot before (a long film: social-genfilm-long
// .mjs). This is the free part: what the ask must hold, the words it
// is refused in, and the plan of shots (which model, which start, how
// long). Nothing here sends a call. No file is read.
import { wordOf } from './social-genfilm-shape.mjs';
import { holdFault } from './film-holds.mjs';
import { FILM_SIZES } from '../../org/film-sizes.mjs';
import { sceneFaults } from './social-people.mjs';
import { craftOf } from './craft-lines.mjs';
import { takesFaults } from './social-genfilm-takes.mjs';
import { titleFaults } from './social-genfilm-title.mjs';
import { scoreFaults } from './social-genfilm-finish.mjs';
import { assemblyFaults } from './social-genfilm-assemble.mjs';
import { overLong } from './client-bounds.mjs';
import { lookRefusal } from './social-genfilm-look.mjs';
import { heldBy, refsFaults } from './social-genfilm-refs.mjs';
import { extendFaults, sourceSeconds }
  from './social-genfilm-extend.mjs';

// 4wi: up to 60 s (30 to 45 the standard), cut into shots of 2 to 8 s.
// The words of a scene or a line go whole: the video model's own prompt
// size is checked where the prompt is built (media-gen).
export const LIMITS = { totalSeconds: 60, minShot: 2, maxShot: 8 };
const LANGS = ['en', 'ar'];
/** Why `dub` is refused (org/settled/README.md, lip movement). */
export const DUB_REFUSED = '`dub` is refused: no tool moves a mouth on '
  + 'a finished clip; make the other language as its own film';

/** Added to the speaker's picture prompt: the face measure and the
 * voice binding both need exactly one face in the reference. */
export const ONE_FACE = ' One person only: exactly one face in the '
  + 'picture, facing the camera. No one else in the frame, no mirror, '
  + 'no screen, poster or photograph showing a face.';

const str = (x) => typeof x === 'string' && x.trim() !== '';

function speakerFaults(sp, lines) {
  if (!lines && !sp) return [];
  if (!sp || typeof sp !== 'object') return ['a spoken line needs '
    + '`speaker`: { look, voice: { language } }'];
  const out = [];
  if (!str(sp.look)) out.push('speaker.look is a short description of an '
    + 'invented adult in modest dress');
  else out.push(...sceneFaults(sp.look).map((x) => `speaker.look: ${x}`));
  const v = sp.voice;
  if (!LANGS.includes(v?.language)) out.push('speaker.voice is '
    + '{ language } with language "en" or "ar"');
  if (v?.id !== undefined) out.push('speaker.voice names no voice id: the '
    + 'voice is cast for each film from the live list');
  return out;
}

function shotFaults(s, i, lang) {
  const at = `shot ${i + 1}`;
  if (!s || typeof s !== 'object') return [`${at} is { scene, seconds, `
    + 'line? }'];
  const out = [];
  if (!str(s.scene)) out.push(`${at}: scene is the words of the shot`);
  else out.push(...sceneFaults(s.scene).map((x) => `${at}: ${x}`),
    ...lookRefusal(s.scene).map((x) => `${at}: ${x}`));
  if (s.line !== undefined) {
    if (!str(s.line)) out.push(`${at}: line is the words spoken`);
    else if (lang === 'en' && /[\u0600-\u06FF]/.test(s.line)) out.push(
      `${at}: the line holds Arabic but the speaker's voice is English`);
    else if (lang === 'ar' && !/[\u0600-\u06FF]/.test(s.line)) out.push(
      `${at}: the speaker's voice is Arabic but the line holds none`);
  }
  if (s.seconds !== undefined && !(s.seconds >= LIMITS.minShot
    && s.seconds <= LIMITS.maxShot)) out.push(`${at}: seconds are `
    + `${LIMITS.minShot} to ${LIMITS.maxShot}`);
  if (s.line === undefined && s.seconds === undefined) out.push(`${at}: `
    + 'a silent shot names its seconds');
  if (holdFault(s)) out.push(`${at}: ${holdFault(s)}`);
  return out;
}

/** The reasons, in words, a film ask cannot be made; [] when it can.
 * Free: nothing is sent, nothing is read. */
export function filmRefusal(film) {
  if (!film || typeof film !== 'object' || !Array.isArray(film.shots)) {
    return ['`film` is { speaker?, shots: [{ scene, seconds, line? }], '
      + 'title? }'];
  }
  const long = overLong(film, 'film');
  if (long.length) return long;
  const n = film.shots.length;
  // how many shots is set by the film's 60 seconds, not by a count
  if (n < 1) return ['a film has at least one shot'];
  const lines = film.shots.filter((s) => s?.line !== undefined).length;
  const spoken = lines > 0;
  if (lines > 1) return ['a film carries one spoken line: the voice is '
    + 'made once and fitted to one shot'];
  const lang = film.speaker?.voice?.language;
  const sized = film.size === undefined
    || FILM_SIZES.names.includes(film.size);
  const out = [...(sized ? [] : ['size is 1080p or 720p only; nothing '
    + 'was spent']), ...speakerFaults(film.speaker, spoken),
    ...(str(film.guest?.look) ? sceneFaults(film.guest.look)
      .map((x) => `guest.look: ${x}`) : []),
    ...film.shots.flatMap((s, i) => shotFaults(s, i, lang)),
    ...refsFaults(film), ...extendFaults(film)];
  out.push(...takesFaults(film), ...scoreFaults(film),
    ...assemblyFaults(film), ...titleFaults(film));
  if (film.dub !== undefined) out.push(DUB_REFUSED);
  const plan = out.length ? null : planShots(film);
  if (plan && plan.total > LIMITS.totalSeconds) out.push('the film is '
    + `${plan.total} s at the longest; ${LIMITS.totalSeconds} s is the `
    + 'limit');
  return out;
}

/** The film ask a reel's `dialogue` step stands for when the order
 * names the client's speaker: one spoken shot, one line, the speaker's
 * own voice. `undefined` when the dialogue names no speaker. */
export function dialogueFilm(d) {
  if (!d || typeof d !== 'object' || d.speaker === undefined) {
    return undefined;
  }
  return { speaker: d.speaker, shots: [{ scene: str(d.scene) ? d.scene
    : 'The speaker talks to the camera', line: d.line }] };
}

/** The reasons a dialogue's speaker cannot be used; [] when it can or
 * when none is named. Free. */
export function dialogueRefusal(d) {
  const film = dialogueFilm(d);
  if (!film) return [];
  return filmRefusal(film).map((x) => `dialogue: ${x}`);
}

/** Seconds a spoken shot is asked for, from the measured voice: the
 * voice, a short pad, and never below the shot's own seconds. */
export const fitSeconds = (voiceSeconds, asked = 0) => Math.min(
  LIMITS.maxShot, Math.max(LIMITS.minShot, asked,
    Math.ceil(voiceSeconds + 0.4)));

/** Seconds ordered beyond the planned cut (whole seconds, the least that
 * gives 0.5 s), so a cut can move later onto a beat. After a spoken line
 * the handle is silence filmed in the shot. An extension is ordered as
 * planned: its file is the source and the new seconds together. */
export const HANDLE = 1;
export const handleOf = (s) => s.extends ? 0 : HANDLE;

/** The shots as planned: which are spoken, how each one starts, the
 * model and the call. A silent shot after a shot starts from that
 * shot's last frame (`start: "last-frame"`); the first silent shot
 * starts from the piece's plate. A spoken shot is made from the
 * speaker's reference picture and the voice (reference-to-video). The
 * spoken seconds are the asked ones until the voice is measured. */
export function planShots(film) {
  const shots = film.shots.map((s, i) => {
    const spoken = s.line !== undefined;
    const held = heldBy(film, s);
    const ext = s.extends === true;
    const start = spoken ? 'speaker' : ext ? 'extend' : held.length
      ? 'references' : i === 0 ? 'plate' : 'last-frame';
    return { id: `s${i + 1}`, scene: s.scene.trim(), spoken,
      line: s.line, seconds: s.seconds ?? 4, start, with: held,
      ...(s.endsOn ? { end: s.endsOn } : {}),
      ...(ext ? { extends: true } : {}),
      fn: ext ? 'extend-video' : held.length ? 'reference-to-video'
        : 'image-to-video' };
  });
  return { shots, total: shots.reduce((a, s) => a + s.seconds, 0),
    guest: film.guest !== undefined, craft: craftOf(film),
    size: film.size ?? '720p' };
}

/** The film's cheapest honest price in USD millionths, from the table
 * `rates` (millionths a second at the size asked) and the speech and picture
 * prices; shown to the order's cap check, never charged by this. */
export const RATES = { '720p': 100_000, '1080p': 200_000 };
/** ElevenLabs music, micros a minute (media-gen prices-eleven). */
export const MUSIC_MICROS = 150_000;
export function priceOf(plan, { rate = RATES[plan.size], speech = 100,
  picture = 57_000, chars = 0 } = {}) {
  const speaker = plan.shots.some((s) => s.spoken) ? picture : 0;
  return (plan.total + sourceSeconds(plan)) * rate + chars * speech
    + speaker + (plan.guest ? picture : 0);
}

/** The prompt of a shot: the scene, in English words, with the speaker
 * named when the shot is spoken. The words spoken are in the voice. */
export function shotPrompt(shot, speakerLook, shape) {
  const tail = `${shot.said ? ` ${shot.said}` : ''} ${wordOf(shape)} `
    + 'film, no text on screen.';
  if (!shot.spoken) return `${shot.scene}${tail}`;
  return `${shot.scene} Image 1 is the speaker: ${speakerLook.trim()} `
    + 'Keep the face and clothes exactly. The speaker looks at the camera '
    + `and speaks, and the mouth follows the words of the voice.${tail}`;
}
