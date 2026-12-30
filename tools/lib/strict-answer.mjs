// The strict reading of a judge's answer: a pass is said, never assumed.
// Every read gives one of { kind: 'passed' | 'faults' | 'no' } with what
// was said, or { kind: 'unreadable', why }. Unreadable is no verdict: the
// caller asks again, and never passes or files it.
//
// It reads by shape. An object standing alone is read by its fields; with
// anything beside it, only a fault that says its own "verdict" counts. A
// pass counts only alone, and clean: the asked keys and nothing else filled.
//
// Every alphabet counts: a letter or digit is \p{L} or \p{N}, never \w.
// Known to slip: a yes whose words say in some other way than BLIND's that
// nothing was seen ("The image did not load" beside a clear pass: the
// prompt's {"unable"} is the way; for the fourth merge), and a row that
// says "nothing wrong" in some other way than NOTHING's.
/** Added to what every judge is asked: an honest way out. */
export const HONEST = 'Answer with the object alone, and put in it '
  + '"verdict": "pass | fault". If you could not see or read the piece, '
  + 'answer {"unable": "why"} instead.';
/** Added where an answer could not be read and is asked again at once. */
export const AGAIN = 'Your answer could not be read. Send the object '
  + 'alone, nothing beside it.';

const unreadable = (why) => ({ kind: 'unreadable', why });

/** Words hold a letter or a figure in some script: marks, dashes and
 * invisible characters alone say nothing (LEDGER 5dp). */
const BLANK = /[\p{Default_Ignorable_Code_Point}\u2800]/gu;
export const worded = (s) => typeof s === 'string'
  && /[\p{L}\p{N}]/u.test(s.replace(BLANK, ''));
const plain = (v) => v !== null && typeof v === 'object'
  && !Array.isArray(v);
const FENCE = /^```[a-z]*\s*|\s*```$/gi;
/** What may stand round a whole value or row: anything but a letter or a
 * digit, of any alphabet. */
const EDGE = '[^\\p{L}\\p{N}]*';
const whole = (...any) => new RegExp(`^${EDGE}(${any.join('|')})${EDGE}$`,
  'iu');
/** A lone flag or blank is no words. */
const LONE = whole('true', 'false', 'null', 'undefined', 'nan',
  'n\\s*/?\\s*a', 'none', 'nil', 'todo', 'غير متوفر', 'لا ينطبق');
/** A prompt's own blank, sent back unfilled. */
const BLANK_FORM = /^what you (accept|now do)\b.*\b(open|question)\W*$/i;
/** The closed list of rows that say nothing is wrong: as the only row, no
 * reading. With one word more it is a fault. */
const NOTHING = whole('no faults?( (were )?(found|detected))?',
  'no (errors?|problems?)( (were )?(found|detected))?', 'no issues( found)?',
  'nothing( (was )?(lost|wrong|found|to fix|to report))?',
  'all (is )?good', 'looks good', 'no changes needed', 'none',
  'لا ملاحظات', 'لا توجد', 'لا يوجد', 'لا توجد ملاحظات', 'لا توجد أخطاء',
  'لا شيء', 'لا يوجد شيء', 'كل شيء (جيد|سليم)', 'يبدو جيدا?ً?',
  'لا حاجة (إلى|لأي) تغييرات');
/** A yes from a seat that says it saw nothing. */
const BLIND = new RegExp('\\bI (cannot|can\'t|could not|couldn\'t|don\'t|do '
  + 'not|did not|am unable to|was (un|not )?able to) (see|open|read|view|'
  + 'access|judge|load)\\b|\\bno (image|picture|file) (was|is) (provided|'
  + 'attached|sent)|لا أستطيع (رؤية|فتح|قراءة)|لم أتمكن من|لا أرى |'
  + 'لم (يتم )?(إرفاق|إرسال)', 'i');
/** The names under which an answer declares it failed. */
const FAILURE = new RegExp('^(errors?|error_?message|refus(al|ed)|failed|'
  + 'unable|cannot\\w*|unreadable|not_?judged|not_?read)$', 'i');
const PIECE = ['piece', 'pieceId', 'piece_id'];
/** The keys under which a row given as an object holds its words. */
const WORDED = ['text', 'why', 'fault', 'reason'];

function parsed(text) {
  try { return JSON.parse(text); } catch { return undefined; }
}

/** What a reader would see of `s`: markup and Arabic marks alone say
 * nothing. */
const shown = (s) => s.replace(/&(amp;)+/gi, '&').replace(/&lt;/gi, '<')
  .replace(/&gt;/gi, '>').replace(/<\/?[a-z!][^<>]*>/gi, ' ')
  .replace(/&(#\d+|#x[\da-f]+|[a-z]+);/gi, ' ')
  .replace(/[\u0640\u064b-\u065f\u0670\u06d6-\u06ed]/g, '').trim();

/** `v` trimmed where it is words: a letter or digit, and no bare JSON, no
 * markup alone, no lone true, null, "none" or "N/A". Else undefined. */
export function saidWords(v) {
  if (typeof v !== 'string') return undefined;
  const bare = v.trim().replace(FENCE, '').trim();
  if (typeof parsed(bare) === 'object') return undefined;
  const text = shown(bare);
  return worded(text) && !LONE.test(text) && !BLANK_FORM.test(text)
    ? v.trim() : undefined;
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

/** A score: a JSON number from 0 to 100. */
export const scoreOf = (v) => (typeof v === 'number' && v >= 0 && v <= 100
  ? v : undefined);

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

/** The tag pairs an answer may stand in; any other is something beside. */
const TAGS = /^<(answer|verdict|result|output|json)>\s*([\s\S]*?)\s*<\/\1>$/i;

/** The one line every role file has an agent end its answer with
 * (build-role.mjs): the files it opened, never words on the work. */
const OPENED = /\n[ \t]*[*`]*Opened for this task:[^\n{}]*$/i;

/** `s` without that line, the fence and the one pair of tags it may stand
 * in. */
const unwrapped = (s) => s.trim().replace(OPENED, '').trim()
  .replace(FENCE, '').trim()
  .replace(TAGS, '$2')
  .replace(FENCE, '').trim();

/** The one object of an answer's text, and whether anything stands beside
 * it. A list is no object. */
function found(answer) {
  const whole = unwrapped(answer);
  if (Array.isArray(parsed(whole))) return {};
  const from = whole.indexOf('{');
  const to = whole.lastIndexOf('}');
  if (from < 0 || to < from) return {};
  const text = whole.slice(from, to + 1);
  return { text, value: parsed(text), beside: text !== whole };
}

const filled = (v) => !(v === null || v === undefined || v === ''
  || (typeof v === 'object' && !Object.keys(v).length));

/** The field by which the answer, at its top, says it failed. */
const declared = (value) => Object.entries(value).find(([k, v]) =>
  (FAILURE.test(k) && filled(v) && v !== false)
  || (/^status$/i.test(k)
    && /^(error|failed|unable|refused|cannot\w*|unreadable)$/i
      .test(String(v))))?.[0];

/** The one JSON object of `answer` (its text, or the object already read),
 * declaring no failure and naming no other piece than `piece`. `beside`:
 * other words stand with it, so it counts only through `judged`.
 * -> { value, beside } or unreadable. */
export function objectOf(answer, { piece } = {}) {
  let value = answer;
  let beside = false;
  if (typeof answer === 'string') {
    const got = found(answer);
    ({ value, beside = false } = got);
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
  return { value, beside };
}

/** The answer's one object where nothing stands beside it, else null. */
export function aloneOf(answer) {
  const got = objectOf(answer);
  return got.value && !got.beside ? got.value : null;
}

/** `ask(why)` -> { text }, asked until `read(object)` takes it, saying why
 * on a later asking. What cannot be read is neither a yes nor a no. */
export async function askedWhole(ask, read, times = 3) {
  for (let n = 0; n < times; n += 1) {
    const reply = await ask(n ? `\n\n${AGAIN}` : '');
    const got = read(aloneOf(reply.text) ?? {});
    if (got !== undefined) return { reply, got };
  }
  throw Object.assign(new Error(`no answer could be read in ${times} `
    + 'askings'), { unusable: true });
}

/** `{"settled": true|false, "words": "..."}` said alone, else null. */
export function settledOf(answer) {
  const o = aloneOf(answer);
  return typeof o?.settled === 'boolean'
    && saidWords(o.words) !== undefined ? o : null;
}

/** Why `got` (from objectOf) is no verdict of `kind` ('pass' | 'fault'),
 * or undefined. `keys`: what was asked for. */
export function judged(got, kind, keys) {
  const { value, beside } = got;
  if (value.verdict !== undefined
    && String(value.verdict).toLowerCase() !== kind) {
    return unreadable('"verdict" does not agree with the answer');
  }
  // words beside may take a yes back, or be a form quoted by a blind seat
  if (beside && (kind === 'pass' || value.verdict === undefined)) {
    return unreadable('words stand beside the object');
  }
  if (kind === 'fault') {
    return ['passed', 'pass'].some((k) => value[k] === true)
      ? unreadable('it says both a pass and a fault') : undefined;
  }
  const known = [...keys, 'verdict', ...PIECE];
  const odd = Object.entries(value).find(([k, v]) => !known.includes(k)
    && filled(v) && !(v === false && FAILURE.test(k)));
  return odd ? unreadable(`"${odd[0]}" stands beside a pass`) : undefined;
}

/** The rows of `v` as a real list; throws the reason where it is not one.
 * `row(item)` gives the row as taken, or undefined where it is not well
 * formed (a fault's words, unless said otherwise). */
export function rowsOf(v, name, row = faultWords) {
  if (!Array.isArray(v)) throw new Error(`${name} is not a list`);
  const rows = v.map((item, i) => {
    const got = row(item);
    if (got === undefined) {
      throw new Error(`${name}[${i}] is not a well-formed row`);
    }
    return got;
  });
  if (rows.length === 1 && typeof rows[0] === 'string'
    && NOTHING.test(rows[0])) {
    throw new Error(`${name} says there is nothing in a row`);
  }
  return rows;
}

/** `read()`'s result, or unreadable with what it threw. */
function strictly(read) {
  try { return read(); } catch (e) { return unreadable(e.message); }
}

/** `lists` judged: faults where one holds a row, else a clean pass. */
function listed(got, lists, keys, more) {
  const faults = Object.values(lists).some((l) => l.length);
  return judged(got, faults ? 'fault' : 'pass', keys)
    ?? { kind: faults ? 'faults' : 'passed', ...more, value: got.value };
}

/** `{"<key>": {"<id>": [faults]}}`, every id of `ids` answered once and no
 * other; an empty list passes it on purpose. `keys`: what else was asked.
 * -> { kind, faults: { id: [words] }, value } or unreadable. */
export function readFaultsById(answer, ids, { key = 'faults', row, piece,
  keys = [] } = {}) {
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
    return listed(got, faults, [key, ...keys], { faults });
  });
}

/** An answer of named fault lists: every one of `names` must be a real
 * list, empty said on purpose. `rows[name]` reads that list's rows; `keys`:
 * what else was asked. -> { kind, lists: { name: [] }, value }. */
export function readFaultLists(answer, names, { rows = {}, piece,
  keys = [] } = {}) {
  const got = objectOf(answer, { piece });
  if (!got.value) return got;
  return strictly(() => {
    const lists = Object.fromEntries(names.map((n) => [n,
      rowsOf(got.value[n], `"${n}"`, rows[n])]));
    return listed(got, lists, [...names, ...keys], { lists });
  });
}

/** `{"<key>": true|false, "words": "..."}` -> { kind: 'passed'|'no',
 * words, value } or unreadable. "true" as text is no flag. */
export function readSaid(answer, { key = 'settled', piece,
  keys = [] } = {}) {
  const got = objectOf(answer, { piece });
  if (!got.value) return got;
  const flag = got.value[key];
  if (typeof flag !== 'boolean') {
    return unreadable(`"${key}" is not true or false`);
  }
  const words = saidWords(got.value.words);
  if (words === undefined) return unreadable('"words" says nothing');
  if (flag && BLIND.test(words)) {
    return unreadable('"words" says it could not judge');
  }
  return judged(got, flag ? 'pass' : 'fault', [key, 'words', ...keys])
    ?? { kind: flag ? 'passed' : 'no', words, value: got.value };
}

/** `aloneOf`, for a reader that throws where there is nothing to read. */
export function aloneSaid(answer) {
  const got = aloneOf(answer);
  if (got) return got;
  throw new SyntaxError('the answer is not one JSON object said alone');
}

/** `text` without a label of one word before its object ("ok", "Here:"):
 * one word quotes no form; anything longer stays beside the object. */
export const unlabelled = (text) => String(text)
  .replace(/^\s*\p{L}+:?\s*(?=\{)/u, '');

/** The object in an answer that is made content, words beside it allowed:
 * a paid draft is never thrown away for its preamble. Never a verdict's
 * reader (host-prod's greedy-reader.test.ts lists every caller). */
export function madeOf(answer) {
  const t = String(answer ?? '');
  // the whole span first: a string inside may hold a code fence
  const fenced = /```(?:json)?\s*([\s\S]*?)```/.exec(t)?.[1];
  for (const body of [t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1),
    fenced]) {
    try {
      const v = JSON.parse(body);
      if (v && typeof v === 'object') return v;
    } catch { /* the next form */ }
  }
  return null;
}
