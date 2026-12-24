// A film is prepared before any request (LEDGER 5at, 5as): the order's
// film carries one prepared list and no paid call is made until every
// part is on file (skills/media-generation/film-method.md). Picture and
// film parts are file names beside the piece; parts made later are read
// from `<id>-made-parts.json`. Free: nothing is sent.
import { settled } from './meaning-reader.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { keepResult, modelFaults, readRecord, unbacked }
  from './social-genfilm-models.mjs';
import { currentTakes, tieOf } from './social-genfilm-tie.mjs';
import { ruleFaults, saidOf } from './social-genfilm-rules.mjs';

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
export const PREPARED = ['beatSheet', 'story', 'look', 'storyboard',
  'cast', 'clothes',
  'places', 'props', 'testTake', 'shotList'];

/** A file beside the piece: a plain name that exists and holds bytes. */
function onFile(dir, name) {
  if (!str(name) || path.basename(name) !== name) return false;
  const p = path.join(dir, name);
  if (!fs.existsSync(p)) return false;
  const s = fs.statSync(p);
  return s.isFile() && s.size > 0;
}

function entryFaults(rule, e, at, { dir, own }) {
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
    .map((f) => `${at}: ${key} file ${f ?? '(none)'} is not on file`),
  ...files.filter((f) => own.includes(f))
    .map((f) => `${at}: ${key} file ${f} is the piece's own picture, not `
      + 'a made reference')];
}

/** The last take must be on file and judged to pass. */
function takeFaults(takes, dir) {
  const last = Array.isArray(takes) ? takes.at(-1) : undefined;
  if (!last) return ['testTake: no take is on file'];
  const out = (last.files ?? []).filter((f) => !onFile(dir, f.file))
    .map((f) => `testTake: file ${f.file ?? '(none)'} is not on file`);
  if (!last.files?.length) out.push('testTake: its take names no file');
  if (last.pass === undefined || !str(last.judged)) out.push('testTake: '
    + 'its verdict is not on file');
  else if (last.pass !== true) out.push('testTake: it was judged to fail');
  else if (last.files?.length > 1 && !last.moreReal) out.push('testTake: '
    + 'the pair names no moreReal model');
  return out;
}

/** A person in the film: a speaker, a guest or any shot that says so. */
const hasPeople = (film, shots) => Boolean(film.speaker || film.guest
  || (Array.isArray(shots) && shots.some((e) => e?.person === true)));

function partFaults(name, value, { film, dir, own, shots }) {
  if (value === undefined) return [`the list has no ${name}`];
  if (name === 'look') return LOOK.filter((k) => !str(value?.[k]))
    .map((k) => `look has no ${k}`);
  if (name === 'testTake') return takeFaults(value, dir);
  if (name === 'beatSheet') return [];
  const rule = PARTS[name];
  if (rule.none && str(value?.none)) {
    return rule.none === 'people' && hasPeople(film, shots)
      ? [`${name} says no people but the film has a speaker, a guest or a `
        + 'shot with a person']
      : [];
  }
  if (!Array.isArray(value) || !value.length) return [`${name} is empty`
    + (rule.none ? `, or says {"none": why} when there is no ${rule.none}`
      : '')];
  return value.flatMap((e, i) => entryFaults(rule, e,
    `${name} ${i + 1}`, { dir, own }));
}

/** The reasons, each naming its part, that paid calls must not be made;
 * [] when the list is whole. `plan`: the planned shots. */
export function preparedRefusal(film, { dir, plan = [], list
  = film.prepared, own = [] }) {
  if (!obj(list)) return [`the film has no prepared list (${PREPARED
    .join(', ')})`];
  const out = PREPARED.flatMap((n) => partFaults(n, list[n], { film,
    dir, own, shots: list.shotList }));
  if (Array.isArray(list.shotList)) out.push(...plan.filter((p) =>
    !list.shotList.some((e) => e?.shot === p.id))
    .map((p) => `shotList has no line for shot ${p.id}`),
  ...modelFaults(list.shotList, plan));
  out.push(...ruleFaults({ film, list, plan, dir }));
  return out;
}

export const madeFile = (dir, id) => path.join(dir, `${id}-made-parts.json`);

export const readMade = (file) => {
  if (!fs.existsSync(file)) return {};
  const made = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (!obj(made)) throw new Error(`${path.basename(file)} is not a list`);
  return made;
};

const refused = (name, why) => ({ unprepared: true, prepared: name, error:
  `the film is not prepared, so nothing paid was sent: ${why.join('; ')}` });

/** The shot a test take shows: the hardest of those nothing backs yet,
 * else the hardest of the film. */
function tested(list, open, plan) {
  const shots = Array.isArray(list.shotList) ? list.shotList : [];
  const wanted = shots.filter((e) => open.includes(e.shot));
  const from = wanted.length ? wanted : shots;
  return from.find((e) => e.hardest) ?? from.find((e) => e.person)
    ?? shots.find((e) => e.shot === plan[0]?.id);
}

/** Framings the whole film may have takes of: those still to be tested
 * and those tested before (on file, whatever they tested), three at most.
 * `full`: this framing is new and there is no room for it. */
export function takeCount({ filed, shotList, open, shot }) {
  const framing = (e) => e?.framing ?? '';
  const tested = new Set(filed.map((t) => framing(t.shot)));
  const cap = Math.min(MOST_FRAMINGS, new Set([...tested,
    ...shotList.filter((e) => open.includes(e.shot)).map(framing)]).size || 1);
  return { used: tested.size, cap,
    full: !tested.has(framing(shot)) && tested.size >= cap };
}
const MOST_FRAMINGS = 3;

/** Whether one short test take may be asked for instead of refusing: all
 * else is on file, the script approved, and for this framing no take has
 * passed and at most one was judged before. A verdict backs one framing
 * only, so each framing that nothing backs has its own. */
function takeAllowed({ rest, takes, shot, approved }) {
  const mine = takes.filter((t) => !t.shot?.framing || !shot?.framing
    || t.shot.framing === shot.framing);
  const last = mine.at(-1);
  if (rest.length || mine.length >= 2 || last?.pass === true) return false;
  return (!last || (last.pass === false && str(last.judged))) && approved;
}

/** Files the film's list beside the piece and says what may happen:
 * `{ models }` when the film may spend, `{ test }` when only the test take
 * may be made, else `{ refused }`. The test take is read from the made
 * file alone, never from the writer's list. `check` is the test's door. */
export function preparedGate({ film, plan, id, dir, approved = false,
  check, record, meant }) {
  if (check) {
    const why = check(film, { dir, plan });
    return why.length ? { refused: refused(undefined, why) } : {};
  }
  fs.mkdirSync(dir, { recursive: true });
  const made = readMade(madeFile(dir, id));
  const filed = Array.isArray(made.testTake) ? made.testTake : [];
  filed.forEach((take, index) => keepResult({ id, take, index,
    file: record, dir }));
  // a take counts while the script, cast and place it tested stand
  const tie = tieOf({ film, list: { ...film.prepared, ...made }, dir });
  const takes = currentTakes(filed, tie);
  const list = obj(film.prepared) || Object.keys(made).length
    ? { ...film.prepared, ...made, testTake: takes } : undefined;
  if (list && !takes.length) delete list.testTake;
  const coded = preparedRefusal(film, { dir, plan, list,
    own: [`${id}.png`] });
  // `meant`: the reader's faults, which stand for the word rows
  const all = meant ? [...settled(coded), ...meant] : coded;
  const shotList = Array.isArray(list?.shotList) ? list.shotList : [];
  const open = unbacked(shotList, plan, readRecord(record), takes);
  const why = [...all, ...open.map((s) => `shot ${s}: nothing backs its `
    + 'model, so the test take runs both models')];
  const name = `${id}-prepared.json`;
  fs.writeFileSync(path.join(dir, name), `${JSON.stringify({ list,
    missing: why }, null, 1)}\n`);
  if (!why.length) return { list, models: Object.fromEntries(shotList.map((e) =>
    [e.shot, { model: e.model, modelReason: e.reason,
      said: saidOf(e) }])) };
  const rest = all.filter((x) => !x.startsWith('testTake')
    && x !== 'the list has no testTake');
  const shot = list && tested(list, open, plan);
  const count = takeCount({ filed, shotList, open, shot });
  if (!count.full && takeAllowed({ rest, takes, shot, approved })) {
    return { test: { list, takes, tie, shot, pair: open.length > 0, name,
      count } };
  }
  return { refused: refused(name, [...why, ...approved ? []
    : ['the script is not approved, so no test take is asked'],
  ...count.full ? [`test takes are made of ${count.cap} framings at most, `
    + `and ${count.used} are used`] : []]) };
}

/** How many takes are on file once the last is judged to pass, else 0. */
export function passedTakes(dir, id) {
  const takes = readMade(madeFile(dir, id)).testTake;
  return Array.isArray(takes) && takes.at(-1)?.pass === true
    ? takes.length : 0;
}
