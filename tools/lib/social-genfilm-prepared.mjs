// A film is prepared before any request (LEDGER 5at, 5as): the order's
// film carries one prepared list and no paid call is made until every
// part is on file (skills/media-generation/film-method.md). Picture and
// film parts are file names beside the piece; parts made later are read
// from `<id>-made-parts.json`. Free: nothing is sent.
import fs from 'node:fs';
import path from 'node:path';
import { keepResult, modelFaults, readRecord, unbacked }
  from './social-genfilm-models.mjs';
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

function partFaults(name, value, { film, dir }) {
  if (value === undefined) return [`the list has no ${name}`];
  if (name === 'look') return LOOK.filter((k) => !str(value?.[k]))
    .map((k) => `look has no ${k}`);
  if (name === 'testTake') return takeFaults(value, dir);
  if (name === 'beatSheet') return [];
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
 * [] when the list is whole. `plan`: the planned shots. */
export function preparedRefusal(film, { dir, plan = [], list
  = film.prepared }) {
  if (!obj(list)) return [`the film has no prepared list (${PREPARED
    .join(', ')})`];
  const out = PREPARED.flatMap((n) => partFaults(n, list[n], { film,
    dir }));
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
  check, record }) {
  if (check) {
    const why = check(film, { dir, plan });
    return why.length ? { refused: refused(undefined, why) } : {};
  }
  fs.mkdirSync(dir, { recursive: true });
  const made = readMade(madeFile(dir, id));
  const takes = Array.isArray(made.testTake) ? made.testTake : [];
  takes.forEach((take, index) => keepResult({ id, take, index,
    file: record }));
  const list = obj(film.prepared) || Object.keys(made).length
    ? { ...film.prepared, ...made, testTake: takes } : undefined;
  if (list && !takes.length) delete list.testTake;
  const all = preparedRefusal(film, { dir, plan, list });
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
  if (takeAllowed({ rest, takes, shot, approved })) return { test: { list,
    takes, shot, pair: open.length > 0, name } };
  return { refused: refused(name, [...why, ...approved ? []
    : ['the script is not approved, so no test take is asked']]) };
}
