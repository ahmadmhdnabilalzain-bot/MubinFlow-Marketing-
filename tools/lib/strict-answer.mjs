// The one strict reading of an answer a judge gives. A pass is said, never
// assumed: every field asked is there and of its type, every id put is
// answered, nothing is added, and an "error" field is no answer. What
// fails is unreadable: an unanswered ask, never a pass, never filed.
//
//   const shape = row({ faults: byId(ids, list(str)) }, { note: str });
//   const got = readStrict(shape, reply, 'the review');  // or Unreadable
//
// Types: str (a letter or digit in it), num, bool (never "true"),
// list(type), row(required, optional), byId(ids, type) (those keys, all),
// map(type) (any keys). `reply` is the seat's text, or the object read.
export class Unreadable extends Error {
  constructor(what) {
    super(`unreadable answer: ${what}`);
    this.name = 'Unreadable';
  }
}

const fail = (at, why) => { throw new Unreadable(`${at} ${why}`); };
const plain = (v) => v !== null && typeof v === 'object'
  && !Array.isArray(v);
const WORD = /[\p{L}\p{N}]/u;

export const str = (v, at) => (typeof v === 'string' && WORD.test(v)
  ? v : fail(at, 'is not words'));
export const num = (v, at) => (Number.isFinite(v)
  ? v : fail(at, 'is not a number'));
export const bool = (v, at) => (typeof v === 'boolean'
  ? v : fail(at, 'is not true or false'));

export const list = (of) => (v, at) => (Array.isArray(v)
  ? v.map((x, i) => of(x, `${at}[${i}]`)) : fail(at, 'is not a list'));

/** An object with each `required` field, maybe the `optional`, no other. */
export const row = (required, optional = {}) => (v, at) => {
  if (!plain(v)) fail(at, 'is not an object');
  const extra = Object.keys(v).find((k) => !Object.hasOwn(required, k)
    && !Object.hasOwn(optional, k));
  if (extra !== undefined) fail(`${at}.${extra}`, 'was not asked');
  const out = {};
  for (const [k, of] of Object.entries({ ...required, ...optional })) {
    if (Object.hasOwn(v, k)) out[k] = of(v[k], `${at}.${k}`);
    else if (Object.hasOwn(required, k)) fail(`${at}.${k}`, 'is missing');
  }
  return out;
};

/** An object answering exactly the ids put. */
export const byId = (ids, of) => (v, at) =>
  row(Object.fromEntries(ids.map((id) => [id, of])))(v, at);

export const map = (of) => (v, at) => {
  if (!plain(v)) fail(at, 'is not an object');
  return Object.fromEntries(Object.entries(v)
    .map(([k, x]) => [k, of(x, `${at}.${k}`)]));
};

/** `reply` read as `shape`, or Unreadable. */
export function readStrict(shape, reply, what = 'the answer') {
  let got = reply;
  if (typeof reply === 'string') {
    try { got = JSON.parse(/\{[\s\S]*\}/.exec(reply)[0]); } catch {
      fail(what, 'holds no JSON object');
    }
  }
  if (plain(got) && Object.hasOwn(got, 'error')) {
    fail(what, 'says it could not judge');
  }
  return shape(got, what);
}
