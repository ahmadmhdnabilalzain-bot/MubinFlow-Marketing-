// The made parts in a shot's request (W-FILM-PARTS): the pictures of the
// person, the place at the side looked at and the props the shot names,
// the Blender blocking as a video where there is one, and the look, the
// clothes and the continuity in words. A named part that cannot be sent
// refuses the film before anything is paid.
import fs from 'node:fs';
import path from 'node:path';

/** Most reference pictures: media-gen's own counts. */
const MOST = { muse_video_2_0: 20, happy_wan: 50 };
const HANDS = /\b(hands?|taps?|holds?|kneads?|pours?|lifts?|peel|sets?)\b/i;
const rows = (x) => (Array.isArray(x) ? x : []);
const same = (a, b) => String(a).trim().toLowerCase()
  === String(b).trim().toLowerCase();

/** Words without their closing full stop: the sentence adds its own. */
const bare = (t) => String(t ?? '').trim().replace(/[.;]+$/, '');

/** The part a reference names: { kind, part } or undefined. */
function partOf(list, name) {
  const cast = rows(list.cast);
  const lead = cast.find((c) => c.lead) ?? cast[0];
  const alias = { speaker: lead && { kind: 'cast', part: lead },
    guest: cast[1] && { kind: 'cast', part: cast.find((c) => c !== lead) },
    place: rows(list.places)[0] && { kind: 'place', part: list.places[0] } };
  if (alias[String(name).toLowerCase()]) return alias[name.toLowerCase()];
  for (const [kind, all, key] of [['cast', cast, 'role'], ['place',
    rows(list.places), 'name'], ['prop', rows(list.props), 'name']]) {
    const part = all.find((x) => same(x[key], name));
    if (part) return { kind, part };
  }
  return undefined;
}

/** The person first (the lead's face is image 1 when spoken), then the
 * place and the props, each part once. */
function partsIn(list, entry, { spoken, with: held = [] }) {
  const named = rows(entry.refs).map((r) => {
    const got = partOf(list, r.name);
    if (!got) throw new Error(`shot ${entry.shot} names "${r.name}", and no `
      + 'cast, place or prop of that name was made');
    return { ...got, job: r.job };
  });
  const add = (kind, part, job) => {
    if (part && !named.some((n) => n.part === part)) named.push({ kind, part,
      job });
  };
  if (spoken) add('cast', partOf(list, 'speaker')?.part, 'the speaker');
  if (held.includes('guest')) add('cast', partOf(list, 'guest')?.part,
    'the guest');
  add('place', partOf(list, entry.place ?? 'place')?.part, 'the room');
  if (entry.person === true && !named.some((n) => n.kind === 'cast')) {
    throw new Error(`shot ${entry.shot} shows a person and names none`);
  }
  // the speaker's face is image 1, then people, the room, the things
  const lead = spoken && partOf(list, 'speaker')?.part;
  const rank = (n) => (n.part === lead ? -1
    : ['cast', 'place', 'prop'].indexOf(n.kind));
  return named.sort((a, b) => rank(a) - rank(b));
}

/** The files of one part for this shot, each with its words. */
function filesOf({ kind, part, job }, entry, list) {
  if (kind === 'cast') {
    const v = part.views ?? {};
    const said = `${entry.action} ${entry.camera}`;
    const wear = rows(list.clothes).filter((c) => c.who === part.role)
      .map((c) => bare(c.wear)).join(', ');
    const words = (view) => `is ${part.role}, ${view}: ${bare(job)}. Keep the `
      + `face and build exactly.${wear ? ` Wears: ${wear}.` : ''}`;
    return [[part.sheet, words('face')], [v.threeQuarter, words(
      'three quarters')], [v.full, words('full body')],
    ...(HANDS.test(said) ? [[v.hands, words('hands')]] : []),
    ...(/profile|side on/i.test(said) ? [[v.profile, words('profile')]] : [])]
      .filter(([file], i) => i === 0 || file);
  }
  if (kind === 'place') {
    const side = rows(part.sides).find((s) => same(s.side, entry.side));
    if (entry.side && rows(part.sides).length && !side) throw new Error(
      `shot ${entry.shot} looks at "${entry.side}" of ${part.name}, and no `
      + 'picture of that side was made');
    return [[side?.picture ?? part.picture, `is the place, ${part.name}: ${
      bare(job)}. Ignore any people in it.`]];
  }
  if (part.room) return [];
  const all = rows(part.pictures);
  return [all[0], ...(all.length > 2 ? [all[2]] : [])].map((f, i) => [f,
    `is the ${part.name}${i ? ', another angle' : ''}: ${bare(job)}. Keep `
    + 'its shape.']);
}

/** A picture or clip the shot is sent with. Missing is said as before;
 * there and unreadable or empty, the film waits and names the file. */
export function readRef(dir, file, shot, what) {
  const p = file && path.join(dir, file);
  if (!p || path.basename(file) !== file || !fs.existsSync(p)) {
    throw new Error(`shot ${shot}: ${what} is not on file, so the shot is `
      + 'not sent');
  }
  try {
    const bytes = fs.readFileSync(p);
    if (!bytes.length) throw new Error('it is empty');
    return bytes;
  } catch (e) {
    throw Object.assign(new Error(`shot ${shot}: unreadable: ${what} ${p} `
      + `cannot be read (${e.message}): put it back; the film waits until `
      + 'then'), { unprepared: true });
  }
}

const said = (list, entry, opens) => {
  const k = list.look ?? {};
  return [`Look: ${[k.light, k.colour, k.lens, k.texture].map(bare)
    .join('; ')}.`, ...[['Opens', opens], ['Ends', entry.end],
    ['Screen direction', entry.direction], ['Eyeline', entry.eyeline]]
    .filter(([, v]) => v).map(([n, v]) => `${n}: ${bare(v)}.`)].join(' ');
};

/** What shot `entry` is sent with. `{ refs, names, video?, words, fn }`;
 * throws naming what is missing. `s`: the planned shot. */
export function bindShot({ list, entry, dir, s, model, opens }) {
  const muse = model !== 'happy_wan';
  const parts = partsIn(list, entry, s);
  const files = parts.flatMap((p) => filesOf(p, entry, list));
  if (files.length > MOST[muse ? 'muse_video_2_0' : 'happy_wan']) {
    throw new Error(`shot ${entry.shot}: ${files.length} pictures are more `
      + 'than the model takes');
  }
  if (s.extends && !muse && files.length) throw new Error(`shot ${entry.shot}`
    + ': a Happy Wan extension takes no reference pictures; name Muse');
  const tag = muse ? '@Image' : 'Image ';
  const refs = files.map(([f]) => readRef(dir, f, entry.shot, `picture ${f}`));
  const clip = entry.blender?.file;
  const video = clip ? readRef(dir, clip, entry.shot, `blocking ${clip}`)
    : undefined;
  const words = [...files.map(([, w], i) => `${tag}${i + 1} ${w}`),
    ...(video ? [`${muse ? '@Video1' : 'Video 1'} is a grey blocking clip: `
      + 'follow only its camera path and where things stand, none of its '
      + 'look.'] : []), said(list, entry, opens)].join(' ');
  // Muse takes a video only by video-to-video; Happy Wan beside the refs
  const fn = s.extends ? 'extend-video' : video && muse ? 'video-to-video'
    : 'reference-to-video';
  // the cast sheets of the people in the shot, for the face compare
  const sheets = parts.filter((p) => p.kind === 'cast')
    .map((p) => p.part.sheet);
  return { refs, sheets,
    names: [...files.map(([f]) => f), ...(clip ? [clip] : [])],
    ...(video ? { video } : {}), words, fn };
}

/** The request of a shot with made parts: `call` as the plan asked it,
 * with the made pictures in place of its own, their words in front and
 * the frame it ends on, if the plan asked one, among them. */
export function boundCall({ s, call, plate, speaker }) {
  const { refs, names, video, words } = s.bound;
  const muse = s.model !== 'happy_wan';
  const end = s.end === 'plate' ? plate : s.end === 'speaker'
    ? speaker?.bytes : undefined;
  const own = muse ? call.prompt.replace(/\bImage (\d)/g, '@Image$1')
    : call.prompt;
  const ends = end ? `${muse ? '@Image' : 'Image '}${refs.length + 1} is `
    + 'the frame the shot ends on. ' : '';
  return { prompt: `${words} ${ends}${own}`,
    refs: end ? [...refs, end] : refs, names,
    ...(video ? { video } : {}),
    ...(call.source ? { source: call.source,
      sourceSeconds: call.sourceSeconds } : {}) };
}
