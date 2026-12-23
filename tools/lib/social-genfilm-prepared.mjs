// A film is prepared before any request (LEDGER 5at, 5as): the order's
// film carries one prepared list and no paid call is made until every
// part is on file (skills/media-generation/film-method.md). Picture and
// film parts are file names beside the piece; parts made later are read
// from `<id>-made-parts.json`. Free: nothing is sent.
import fs from 'node:fs';
import path from 'node:path';

const str = (x) => typeof x === 'string' && x.trim() !== '';
const obj = (x) => x && typeof x === 'object' && !Array.isArray(x);

// each entry needs these words; `file` / `files` must be on disk
const PARTS = {
  story: { words: ['line', 'place'] },
  storyboard: { words: ['beat', 'who', 'size', 'camera'] },
  cast: { words: ['role'], file: 'sheet', none: 'people' },
  clothes: { words: ['who', 'wear'], none: 'people' },
  places: { words: ['name'], file: 'picture' },
  props: { words: ['name', 'use'], files: 'pictures', none: 'product' },
  shotList: { words: ['shot', 'action', 'camera'] },
};
const LOOK = ['light', 'colour', 'lens', 'texture'];
export const PREPARED = ['story', 'look', 'storyboard', 'cast', 'clothes',
  'places', 'props', 'testTake', 'shotList'];

/** A file beside the piece: a plain name that exists and holds bytes. */
function onFile(dir, name) {
  if (!str(name) || path.basename(name) !== name) return false;
  const p = path.join(dir, name);
  return fs.existsSync(p) && fs.statSync(p).size > 0;
}

function entryFaults(rule, e, at, dir) {
  if (!obj(e)) return [`${at} is not an entry`];
  const out = rule.words.filter((w) => !str(e[w]))
    .map((w) => `${at} has no ${w}`);
  const files = rule.file ? [e[rule.file]] : rule.files ? e[rule.files]
    : null;
  if (files === null) return out;
  const key = rule.file ?? rule.files;
  if (!Array.isArray(files) || !files.length) return [...out,
    `${at} has no ${key}`];
  return [...out, ...files.filter((f) => !onFile(dir, f))
    .map((f) => `${at}: ${key} file ${f ?? '(none)'} is not on file`)];
}

function partFaults(name, value, { film, dir }) {
  if (value === undefined) return [`the list has no ${name}`];
  if (name === 'look') return LOOK.filter((k) => !str(value?.[k]))
    .map((k) => `look has no ${k}`);
  if (name === 'testTake') return [
    ...(onFile(dir, value?.file) ? [] : ['testTake: its file is not on '
      + 'file']),
    ...(str(value?.judged) ? [] : ['testTake: nothing says what was '
      + 'judged'])];
  const rule = PARTS[name];
  if (rule.none && str(value?.none)) {
    return rule.none === 'people' && (film.speaker || film.guest)
      ? [`${name} says no people but the film has a speaker or guest`]
      : [];
  }
  if (!Array.isArray(value) || !value.length) return [`${name} is empty`
    + (rule.none ? `, or says {"none": why} when there is no ${rule.none}`
      : '')];
  return value.flatMap((e, i) => entryFaults(rule, e,
    `${name} ${i + 1}`, dir));
}

/** The reasons, each naming its part, that paid calls must not be made;
 * [] when the list is whole. `shots`: the planned shot ids. */
export function preparedRefusal(film, { dir, shots = [], list
  = film.prepared }) {
  if (!obj(list)) return [`the film has no prepared list (${PREPARED
    .join(', ')})`];
  const out = PREPARED.flatMap((n) => partFaults(n, list[n], { film,
    dir }));
  if (Array.isArray(list.shotList)) out.push(...shots.filter((id) =>
    !list.shotList.some((e) => e?.shot === id))
    .map((id) => `shotList has no line for shot ${id}`));
  return out;
}

const readMade = (file) => {
  if (!fs.existsSync(file)) return {};
  const made = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (!obj(made)) throw new Error(`${path.basename(file)} is not a list`);
  return made;
};

/** Files the film's list beside the piece and returns the refusal:
 * `null` when the film may spend, else `{ error, unprepared, prepared }`.
 * `check` is the test's own door; a real run leaves it unset. */
export function preparedGate({ film, shots, id, dir,
  check = preparedRefusal }) {
  fs.mkdirSync(dir, { recursive: true });
  const list = { ...film.prepared,
    ...readMade(path.join(dir, `${id}-made-parts.json`)) };
  const missing = check(film, { dir, shots, list });
  const name = `${id}-prepared.json`;
  fs.writeFileSync(path.join(dir, name), `${JSON.stringify({ list,
    missing }, null, 1)}\n`);
  return missing.length ? { unprepared: true, prepared: name, error:
    `the film is not prepared, so nothing paid was sent: ${missing
      .join('; ')}` } : null;
}
