// The strict reading of a judge's answer: a pass is said, never assumed.
// Every read gives one of { kind: 'passed' | 'faults' | 'no' } with what
// was said, or { kind: 'unreadable', why }. Unreadable is no verdict: the
// caller asks again, and never passes or files it.
import { worded } from './talks.mjs';

const unreadable = (why) => ({ kind: 'unreadable', why });
const plain = (v) => v !== null && typeof v === 'object'
  && !Array.isArray(v);
const LONE = /^[\W_]*(true|false|null|undefined|nan)[\W_]*$/i;
const FENCE = /^```[a-z]*\s*|\s*```$/gi;

function parsed(text) {
  try { return JSON.parse(text); } catch { return undefined; }
}

/** `v` trimmed where it is words: a letter or digit, and no bare JSON or
 * lone true, false or null. Else undefined. */
export function saidWords(v) {
  if (!worded(v)) return undefined;
  const bare = v.trim().replace(FENCE, '').trim();
  if (LONE.test(bare) || typeof parsed(bare) === 'object') return undefined;
  return v.trim();
}

/** Whether one object of the JSON `text` names a key twice. */
function twice(text) {
  const open = [];
  const token = /("(?:\\.|[^"\\])*")(\s*:)?|[{}[\]]/g;
  for (const [t, key, colon] of text.matchAll(token)) {
    if (t === '{' || t === '[') open.push(new Set());
    else if (t === '}' || t === ']') open.pop();
    else if (colon) {
      const name = parsed(key);
      if (open.at(-1)?.has(name)) return true;
      open.at(-1)?.add(name);
    }
  }
  return false;
}

/** The one JSON object of `answer` (its text, or the object already read),
 * holding no "error" and no key outside `keys`. -> { value } or
 * unreadable. */
export function objectOf(answer, keys) {
  let value = answer;
  if (typeof answer === 'string') {
    const text = answer.trim().replace(FENCE, '').trim();
    const found = text.startsWith('[') ? undefined
      : /\{[\s\S]*\}/.exec(text)?.[0];
    value = found === undefined ? undefined : parsed(found);
    if (value !== undefined && twice(found)) {
      return unreadable('a name is answered twice');
    }
  }
  if (!plain(value)) return unreadable('no JSON object');
  const names = Object.keys(value);
  if (names.some((k) => /^errors?$/i.test(k))) {
    return unreadable(`it reports an error: ${String(value.error
      ?? value.errors).slice(0, 200)}`);
  }
  const odd = keys ? names.find((k) => !keys.includes(k)) : undefined;
  if (odd !== undefined) return unreadable(`"${odd}" was not asked`);
  return { value };
}

/** The faults of `v` as a real list; throws the reason where it is not
 * one. `row(item)` gives the row as taken, or undefined where it is not
 * well formed (words, unless said otherwise). */
export function rowsOf(v, name, row = saidWords) {
  if (!Array.isArray(v)) throw new Error(`${name} is not a list`);
  return v.map((item, i) => {
    const got = row(item);
    if (got === undefined) {
      throw new Error(`${name}[${i}] is not a well-formed row`);
    }
    return got;
  });
}

/** `read()`'s result, or unreadable with what it threw. */
function strictly(read) {
  try { return read(); } catch (e) { return unreadable(e.message); }
}

const verdictBy = (lists) => (Object.values(lists)
  .some((l) => l.length) ? 'faults' : 'passed');

/** `{"<key>": {"<id>": [faults]}}`, every id of `ids` answered once and no
 * other; an empty list passes it on purpose. `also`: other keys asked for.
 * -> { kind, faults: { id: [words] }, value } or unreadable. */
export function readFaultsById(answer, ids, { key = 'faults', also = [],
  row } = {}) {
  const got = objectOf(answer, [key, ...also]);
  if (!got.value) return got;
  const by = got.value[key];
  if (!plain(by)) return unreadable(`"${key}" is not an object of lists`);
  const odd = Object.keys(by).find((id) => !ids.includes(id));
  if (odd !== undefined) return unreadable(`"${odd}" was not put`);
  return strictly(() => {
    const faults = Object.fromEntries(ids.map((id) => {
      if (!Object.hasOwn(by, id)) throw new Error(`"${id}" is not answered`);
      return [id, rowsOf(by[id], id, row)];
    }));
    return { kind: verdictBy(faults), faults, value: got.value };
  });
}

/** An answer of named fault lists: every one of `names` must be a real
 * list, empty said on purpose. `also`: other keys asked for. `rows[name]`
 * reads that list's rows. -> { kind, lists: { name: [] }, value }. */
export function readFaultLists(answer, names, { also = [], rows = {} } = {}) {
  const got = objectOf(answer, [...names, ...also]);
  if (!got.value) return got;
  return strictly(() => {
    const lists = Object.fromEntries(names.map((n) => [n,
      rowsOf(got.value[n], `"${n}"`, rows[n])]));
    return { kind: verdictBy(lists), lists, value: got.value };
  });
}

/** `{"<key>": true|false, "words": "..."}` -> { kind: 'passed'|'no',
 * words, value } or unreadable. "true" as text is no flag. `also: null`
 * takes any other key. */
export function readSaid(answer, { key = 'settled', also = [] } = {}) {
  const got = objectOf(answer, also && [key, 'words', ...also]);
  if (!got.value) return got;
  const flag = got.value[key];
  if (typeof flag !== 'boolean') {
    return unreadable(`"${key}" is not true or false`);
  }
  const words = saidWords(got.value.words);
  if (words === undefined) return unreadable('"words" says nothing');
  return { kind: flag ? 'passed' : 'no', words, value: got.value };
}
