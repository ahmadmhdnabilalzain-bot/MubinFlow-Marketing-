// The references of a generated film's shots (LEDGER 4vy, capability
// reach f-refs, rows T03, T04, T05): a picture held by tag from shot to
// shot, and a frame a shot ends on. The film names up to three tagged
// pictures: the `speaker` (the invented adult of the film), the `place`
// (the order's own plate, the picture its plate step made, with `film.
// place` saying what to take from it) and a silent second character,
// the `guest` (`film.guest`, made as a picture like the speaker's). A
// shot `with` tags is made from those pictures by reference-to-video
// and the prompt binds each one by its image number; a silent shot
// without tags starts from a frame, and `endsOn` ("plate" or "speaker")
// sends the end frame as well (image-to-video). A person may carry the
// six anchors of the character bible, written into every prompt the
// person is in. Free: nothing here sends a call; the guest's picture is
// made through the `portrait` door of the film.
import { writeAtomic } from './atomic-write.mjs';
import { shapeOfFilm } from './social-genfilm-shape.mjs';
import path from 'node:path';
import { sceneFaults } from './social-people.mjs';
import { lookRefusal } from './social-genfilm-look.mjs';

/** The tags, in the order their images are numbered in a prompt. */
export const TAGS = ['speaker', 'place', 'guest'];
/** Most reference pictures one shot takes (the model's own count: the
 * media-gen limit, checked in tools/lib/social-genfilm-cases.mjs). */
export const MAX_REFS = 50;
/** The six anchors of a character bible, in a fixed order. */
export const ANCHORS = ['face', 'hair', 'build', 'skin', 'wardrobe',
  'signature'];
export const ENDS = ['plate', 'speaker'];

const str = (x) => typeof x === 'string' && x.trim() !== '';

/** The tags a film declares, in order. */
export const declared = (film) => TAGS.filter((t) => (t === 'speaker'
  ? film.speaker : film[t]) !== undefined);

/** The tags a shot holds: its own list, else every declared one when it
 * is spoken (the speaker, the place, the guest), else none. */
export function heldBy(film, shot) {
  if (Array.isArray(shot.with)) return TAGS.filter((t) => shot.with
    .includes(t));
  return shot.line !== undefined ? declared(film) : [];
}

/** The anchors of a bible as text, as media-gen's anchorText writes it. */
export const anchorParts = (b) => ANCHORS.filter((a) => str(b?.[a]))
  .map((a) => `${a}: ${b[a].trim()}`).join('; ');

/** A person as the prompt names them: the look, then the anchors. */
export function personText(p) {
  if (!p) return '';
  const look = p.look.trim().replace(/[.!?]$/, '');
  const parts = anchorParts(p.bible);
  return parts ? `${look}. Held anchors: ${parts}.` : `${look}.`;
}

function bibleFaults(p, who) {
  if (p.bible === undefined) return [];
  if (!p.bible || typeof p.bible !== 'object') return [`${who}.bible is `
    + `{ ${ANCHORS.join(', ')} } in words`];
  const out = [];
  for (const [k, v] of Object.entries(p.bible)) {
    if (!ANCHORS.includes(k)) out.push(`${who}.bible: "${k}" is not an `
      + `anchor (${ANCHORS.join(', ')})`);
    else if (!str(v)) out.push(`${who}.bible.${k} is words`);
    else out.push(...sceneFaults(v).map((x) => `${who}.bible.${k}: ${x}`));
  }
  return out;
}

function personFaults(film) {
  const out = [];
  if (film.speaker?.bible !== undefined) out.push(...bibleFaults(
    film.speaker, 'speaker'));
  const g = film.guest;
  if (g === undefined) return out;
  if (!g || typeof g !== 'object' || !str(g.look)) return [...out,
    'guest is { look }: a short description of a second invented adult '
    + 'in modest dress, who does not speak'];
  return [...out, ...sceneFaults(g.look).map((x) => `guest.look: ${x}`),
    ...bibleFaults(g, 'guest')];
}

function placeFaults(film) {
  if (film.place === undefined) return [];
  if (!str(film.place)) return ['place is words: what to take from the '
    + 'order\'s plate picture (its layout and light)'];
  return lookRefusal(film.place).map((x) => `place: ${x}`);
}

function shotRefFaults(film, s, i) {
  const at = `shot ${i + 1}`;
  const out = [];
  const have = declared(film);
  if (s.with !== undefined) {
    const w = s.with;
    if (!Array.isArray(w) || w.some((t) => !TAGS.includes(t))) return [
      `${at}: with is a list of ${TAGS.join(', ')}`];
    for (const t of w) if (!have.includes(t)) out.push(`${at}: with `
      + `"${t}" but the film declares no ${t}`);
    if (new Set(w).size !== w.length) out.push(`${at}: with names a tag `
      + 'twice');
    if (s.line !== undefined && !w.includes('speaker')) out.push(`${at}:`
      + ' a spoken shot holds the speaker');
  }
  const over = countFault(heldBy(film, s).length);
  if (over) out.push(`${at}: ${over}`);
  return [...out, ...endFaults(film, s, at)];
}

function endFaults(film, s, at) {
  if (s.endsOn === undefined) return [];
  const out = [];
  if (!ENDS.includes(s.endsOn)) out.push(`${at}: endsOn is "plate" or `
    + '"speaker"');
  else if (s.endsOn === 'speaker' && !film.speaker) out.push(`${at}: `
    + 'endsOn "speaker" needs the film\'s speaker');
  if (s.line !== undefined || (s.with ?? []).length) out.push(`${at}: an `
    + 'end frame is for a silent shot made from a start frame, not one '
    + 'made from tagged pictures or a spoken one');
  return out;
}

/** The reasons the references of a film cannot be used; [] when they
 * can. Free. */
export function refsFaults(film) {
  const shots = Array.isArray(film.shots) ? film.shots : [];
  return [...personFaults(film), ...placeFaults(film),
    ...shots.flatMap((s, i) => (s && typeof s === 'object'
      ? shotRefFaults(film, s, i) : []))];
}

/** The reason `n` pictures are too many for one shot, or undefined. */
export const countFault = (n, max = MAX_REFS) => n > max
  ? `${n} reference pictures: the model takes at most ${max}` : undefined;

const SENTENCE = {
  speaker: (n, f) => `Image ${n} is the speaker: ${personText(f.speaker)} `
    + 'Keep the face and clothes exactly.',
  place: (n, f) => `Image ${n} defines the layout and light of `
    + `${f.place.trim()}. Ignore any people in it from it.`,
  guest: (n, f) => `Image ${n} is the guest: ${personText(f.guest)} Keep `
    + 'the face and clothes exactly. The guest does not speak.',
};

/** The sentences binding each held picture by its number. The speaker
 * of a spoken shot is bound by the shot's own prompt, so it is left out
 * there (its number is still 1). */
export function bindText(film, s) {
  return s.with.map((t, i) => (t === 'speaker' && s.spoken ? ''
    : SENTENCE[t](i + 1, film))).filter(Boolean).join(' ');
}

/** What the shot is sent with, beside its seconds and its sound: tagged
 * pictures (`refs`), or a start frame and, if asked, an end frame. */
export function callOf({ s, film, start, speaker, guest, plate, prompt }) {
  if (s.with.length) {
    const bytes = { speaker: speaker?.bytes, place: plate,
      guest: guest?.bytes };
    const bind = bindText(film, s);
    return { prompt: bind ? `${bind} ${prompt}` : prompt,
      refs: s.with.map((t) => bytes[t]) };
  }
  const end = s.end === 'plate' ? plate : s.end === 'speaker'
    ? speaker.bytes : undefined;
  return { prompt, start, ...(end ? { end } : {}) };
}

/** The guest's picture, made like the speaker's and held to one face
 * before any shot is paid for; `undefined` when the film has no guest. */
export async function guestOf({ film, id, dir, d }) {
  if (!film.guest) return undefined;
  const p = await d.portrait({ look: film.guest.look,
    shape: shapeOfFilm(film), piece: `${id} guest` });
  const file = path.join(dir, `${id}-guest.png`);
  writeAtomic(file, p.bytes);
  const faces = await d.faces(file);
  if (faces !== 1) throw new Error(`the guest picture shows ${faces} `
    + `face${faces === 1 ? '' : 's'}; exactly one is needed, so no shot `
    + 'was paid for');
  return { bytes: p.bytes, costUsd: p.costUsd ?? 0 };
}
