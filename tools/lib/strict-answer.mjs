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
const ERROR = /^(errors?|error_?message|refusal|refused)$/i;
const PIECE = ['piece', 'pieceId', 'piece_id'];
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

/** What stands outside the object, without fences and one [tag]. */
const outside = (s) => s.replace(/```[a-z]*/gi, ' ').trim()
  .replace(/^\[[^\]{}]*\]/, '').trim();
const short = (s) => /^[\p{L}\p{N}'\u2019 .:!-]*$/u.test(s)
  && s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length <= 3;
/** One lead-in that ends with a colon right before the object. */
const leadIn = (s) => /^[^.!?\n{}[\]]*:$/.test(s);

/** The one object in an answer's text. Beside it only a fence, one [tag],
 * up to three words or a lead-in: any other sentence may take the verdict
 * back, so the answer is unread. A list is no object. */
function found(answer) {
  const whole = answer.trim();
  if (Array.isArray(parsed(whole.replace(FENCE, '').trim()))) return {};
  const from = whole.indexOf('{');
  const to = whole.lastIndexOf('}');
  if (from < 0 || to < from) return {};
  const before = outside(whole.slice(0, from));
  const after = outside(whole.slice(to + 1));
  if (!(short(before) || leadIn(before)) || !short(after)) {
    return { why: 'words stand beside the object' };
  }
  const text = whole.slice(from, to + 1);
  return { text, value: parsed(text) };
}

/** An error or refusal field with anything in it. */
const says = (v) => !(v === null || v === undefined || v === false
  || v === '' || (typeof v === 'object' && !Object.keys(v).length));

/** The field by which an object declares that it failed. */
const failure = (o) => Object.entries(o).find(([k, v]) =>
  (ERROR.test(k) && says(v))
  || (/^failed$/i.test(k) && (v === true || v === 'true'))
  || (/^status$/i.test(k) && /^(error|failed)$/i.test(String(v))))?.[0];

/** A declared failure at the top or one level down. */
const declared = (value) => failure(value) ?? Object.values(value)
  .flat().filter(plain).map(failure).find(Boolean);

/** The one JSON object of `answer` (its text, or the object already read),
 * declaring no failure and naming no other piece than `piece`. Other keys
 * than those asked are left alone. -> { value } or unreadable. */
export function objectOf(answer, { piece } = {}) {
  let value = answer;
  if (typeof answer === 'string') {
    const got = found(answer);
    if (got.why) return unreadable(got.why);
    ({ value } = got);
    if (value !== undefined && twice(got.text)) {
      return unreadable('a name is answered twice');
    }
  }
  if (!plain(value)) return unreadable('no JSON object');
  const names = Object.keys(value).map((k) => k.toLowerCase());
  if (new Set(names).size < names.length) {
    return unreadable('a name is answered twice');
  }
  const bad = declared(value);
  if (bad) return unreadable(`it declares a failure: ${bad}`);
  const other = piece !== undefined && PIECE.find((k) => value[k]
    !== undefined && String(value[k]) !== String(piece));
  if (other) return unreadable(`it names another piece: ${value[other]}`);
  return { value };
}

/** A score: a JSON number from 0 to 100. */
export const scoreOf = (v) => (typeof v === 'number' && v >= 0 && v <= 100
  ? v : undefined);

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
export function readFaultsById(answer, ids, { key = 'faults', row,
  piece } = {}) {
  const got = objectOf(answer, { piece });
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
export function readFaultLists(answer, names, { rows = {}, piece } = {}) {
  const got = objectOf(answer, { piece });
  if (!got.value) return got;
  return strictly(() => {
    const lists = Object.fromEntries(names.map((n) => [n,
      rowsOf(got.value[n], `"${n}"`, rows[n])]));
    return { kind: verdictBy(lists), lists, value: got.value };
  });
}

/** `{"<key>": true|false, "words": "..."}` -> { kind: 'passed'|'no',
 * words, value } or unreadable. "true" as text is no flag. */
export function readSaid(answer, { key = 'settled', piece } = {}) {
  const got = objectOf(answer, { piece });
  if (!got.value) return got;
  const flag = got.value[key];
  if (typeof flag !== 'boolean') {
    return unreadable(`"${key}" is not true or false`);
  }
  const words = saidWords(got.value.words);
  if (words === undefined) return unreadable('"words" says nothing');
  return { kind: flag ? 'passed' : 'no', words, value: got.value };
}
