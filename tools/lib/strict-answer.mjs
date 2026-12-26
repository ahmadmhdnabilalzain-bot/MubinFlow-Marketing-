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
/** A remark in brackets before the object, never a list of objects. */
const REMARK = /^(\[[^\]{}]*\]\s*)+(?=[^\s,\]])/;
const REFUSAL = /^(errors?|refusal|refused)$/i;
/** The keys under which a row given as an object holds its words. */
const WORDED = ['text', 'why', 'fault', 'reason'];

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

/** A fault's words: said as they are, or in a { text | why | fault |
 * reason } row, with whatever else it says (its place). */
export function faultWords(v) {
  if (!plain(v)) return saidWords(v);
  if (!WORDED.some((k) => saidWords(v[k]))) return undefined;
  return Object.values(v).map(saidWords).filter(Boolean).join(': ');
}

const digit = (d) => String(d.charCodeAt(0) % 16);

/** A whole number above zero: 2, "2" or Arabic-Indic digits. */
export function wholeOf(v) {
  const t = typeof v === 'string' ? v.trim()
    .replace(/[\u0660-\u0669\u06f0-\u06f9]/g, digit) : v;
  const n = typeof t === 'string' && /^\d+$/.test(t) ? Number(t) : t;
  return Number.isInteger(n) && n > 0 ? n : undefined;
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

/** The one object in an answer's text, fenced, inside a sentence or after
 * a bracketed remark; a list is no object. */
function found(answer) {
  const whole = answer.trim().replace(FENCE, '').trim();
  if (Array.isArray(parsed(whole))) return {};
  const text = /\{[\s\S]*\}/.exec(whole.replace(REMARK, ''))?.[0];
  return { text, value: text === undefined ? undefined : parsed(text) };
}

/** An error or refusal field with anything in it. */
const says = (v) => !(v === null || v === undefined || v === false
  || v === '' || (typeof v === 'object' && !Object.keys(v).length));

/** The one JSON object of `answer` (its text, or the object already read),
 * reporting no error or refusal. Other keys than those asked are left
 * alone. -> { value } or unreadable. */
export function objectOf(answer) {
  let value = answer;
  if (typeof answer === 'string') {
    const got = found(answer);
    ({ value } = got);
    if (value !== undefined && twice(got.text)) {
      return unreadable('a name is answered twice');
    }
  }
  if (!plain(value)) return unreadable('no JSON object');
  const bad = Object.keys(value).find((k) => REFUSAL.test(k)
    && says(value[k]));
  if (bad) {
    return unreadable(`it reports ${bad}: ${JSON.stringify(value[bad])}`);
  }
  return { value };
}

/** The rows of `v` as a real list; throws the reason where it is not one.
 * `row(item)` gives the row as taken, or undefined where it is not well
 * formed (a fault's words, unless said otherwise). */
export function rowsOf(v, name, row = faultWords) {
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
 * other; an empty list passes it on purpose.
 * -> { kind, faults: { id: [words] }, value } or unreadable. */
export function readFaultsById(answer, ids, { key = 'faults', row } = {}) {
  const got = objectOf(answer);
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
 * list, empty said on purpose. `rows[name]` reads that list's rows.
 * -> { kind, lists: { name: [] }, value }. */
export function readFaultLists(answer, names, { rows = {} } = {}) {
  const got = objectOf(answer);
  if (!got.value) return got;
  return strictly(() => {
    const lists = Object.fromEntries(names.map((n) => [n,
      rowsOf(got.value[n], `"${n}"`, rows[n])]));
    return { kind: verdictBy(lists), lists, value: got.value };
  });
}

/** `{"<key>": true|false, "words": "..."}` -> { kind: 'passed'|'no',
 * words, value } or unreadable. "true" as text is no flag. */
export function readSaid(answer, { key = 'settled' } = {}) {
  const got = objectOf(answer);
  if (!got.value) return got;
  const flag = got.value[key];
  if (typeof flag !== 'boolean') {
    return unreadable(`"${key}" is not true or false`);
  }
  const words = saidWords(got.value.words);
  if (words === undefined) return unreadable('"words" says nothing');
  return { kind: flag ? 'passed' : 'no', words, value: got.value };
}
