// A small YAML writer for the agent files. Every line is at most WIDTH
// characters: long strings fold, nothing else is ever wider.
export const WIDTH = 80;
const KEY = /^[A-Za-z_][A-Za-z0-9_-]*$/;
const WORDS = /^[A-Za-z][A-Za-z0-9_ .,;()/'+&%-]*$/;
const RESERVED = /^(true|false|null|yes|no|on|off|y|n)$/i;

const keyText = (k) => (KEY.test(k) ? k : JSON.stringify(k));

// A string that can sit unquoted and fold at spaces without changing.
function isPlain(s) {
  return WORDS.test(s) && !RESERVED.test(s) && !/(^| )[-+&]( |$)/.test(s)
    && !s.endsWith(' ') && !s.includes('  ');
}

function foldPlain(s, first, rest) {
  const lines = [];
  let cur = '';
  for (const word of s.split(' ')) {
    const room = (lines.length === 0 ? first : rest) - 0;
    if (cur !== '' && cur.length + 1 + word.length > room) {
      lines.push(cur);
      cur = word;
    } else cur = cur === '' ? word : `${cur} ${word}`;
  }
  lines.push(cur);
  return lines;
}

// The units of a JSON string body: one escape or one character.
function units(body) {
  return body.match(/\\u[0-9a-fA-F]{4}|\\.|[^\\]/gsu) ?? [];
}

// Folds a double-quoted scalar: each line but the last ends in `\`, and
// the next line's leading spaces are dropped by YAML, so a break goes
// after a space where one is near.
export function foldQuoted(s, first, rest) {
  const body = JSON.stringify(s).slice(1, -1);
  const out = [];
  let line = '"';
  let room = first - 1;
  const parts = units(body);
  for (let i = 0; i < parts.length; i += 1) {
    line += parts[i];
    const next = parts[i + 1];
    if (line.length + (next ? next.length : 1) <= room) continue;
    if (next === undefined) break;
    const cut = parts[i] === ' ' ? line.length : line.lastIndexOf(' ') + 1;
    const keep = cut > room / 2 ? cut : line.length;
    out.push(`${line.slice(0, keep)}\\`);
    line = line.slice(keep);
    // A fold drops the spaces that start the next line: keep one.
    if (line.startsWith(' ')) line = `\\${line}`;
    else if (line === '' && next === ' ') parts[i + 1] = '\\ ';
    room = rest - 1;
  }
  out.push(`${line}"`);
  return out;
}

// Lines of one scalar written after `prefix`; `rest` indents the folds.
export function scalarLines(v, prefix, restIndent) {
  if (typeof v !== 'string') return [prefix + JSON.stringify(v)];
  const first = WIDTH - prefix.length;
  const rest = WIDTH - restIndent;
  const flat = isPlain(v) ? v : JSON.stringify(v);
  if (flat.length <= first) return [prefix + flat];
  const pad = ' '.repeat(restIndent);
  const lines = isPlain(v) ? foldPlain(v, first, rest)
    : foldQuoted(v, first, rest);
  return lines.map((l, i) => (i === 0 ? prefix : pad) + l);
}

const isObj = (v) => v !== null && typeof v === 'object';
const empty = (v) => (Array.isArray(v) ? v.length === 0
  : Object.keys(v).length === 0);

const WORD = /^[A-Za-z][A-Za-z0-9_-]*$/;
export const isWord = (x) => typeof x === 'string' && WORD.test(x)
  && !RESERVED.test(x);

// Words and numbers only: written as a wrapped flow sequence.
function flowLines(head, v, indent) {
  const lines = [];
  let cur = `${head} [`;
  v.forEach((x, i) => {
    const text = String(x) + (i < v.length - 1 ? ',' : ']');
    if (cur.length + 1 + text.length > WIDTH && !cur.endsWith('[')) {
      lines.push(cur);
      cur = ' '.repeat(indent + 2) + text;
    } else cur += (cur.endsWith('[') ? '' : ' ') + text;
  });
  return [...lines, cur];
}

const flowable = (v) => Array.isArray(v) && v.length > 0
  && v.every((x) => isWord(x) || typeof x === 'number');

function entryLines(key, v, indent) {
  const pad = ' '.repeat(indent);
  const head = `${pad}${keyText(key)}:`;
  if (typeof v?.yamlLines === 'function') return v.yamlLines(head, indent);
  if (flowable(v)) return flowLines(head, v, indent);
  if (!isObj(v)) return scalarLines(v, `${head} `, indent + 2);
  if (empty(v)) return [`${head} ${Array.isArray(v) ? '[]' : '{}'}`];
  return [head, ...nodeLines(v, Array.isArray(v) ? indent + 2 : indent + 2)];
}

function itemLines(v, indent) {
  const pad = ' '.repeat(indent);
  if (!isObj(v)) return scalarLines(v, `${pad}- `, indent + 2);
  if (empty(v)) return [`${pad}- ${Array.isArray(v) ? '[]' : '{}'}`];
  const inner = nodeLines(v, indent + 2);
  inner[0] = `${pad}- ${inner[0].slice(indent + 2)}`;
  return inner;
}

// The lines of an object or array at `indent`.
export function nodeLines(v, indent) {
  if (Array.isArray(v)) return v.flatMap((x) => itemLines(x, indent));
  return Object.entries(v).flatMap(([k, x]) => entryLines(k, x, indent));
}
