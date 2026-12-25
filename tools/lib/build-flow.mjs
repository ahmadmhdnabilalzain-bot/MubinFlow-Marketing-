// A JSON value written as a YAML flow collection (JSON is valid YAML),
// wrapped so no line passes WIDTH. Used for the tools' input schemas.
import { WIDTH, foldQuoted, isWord } from './build-yaml.mjs';

// Splits compact flow text into atoms that may be broken between. A break
// may follow a comma or a colon that sits outside a string.
function atoms(text) {
  const out = [];
  let cur = '';
  let inStr = false;
  for (let i = 0; i < text.length; i += 1) {
    const c = text[i];
    cur += c;
    if (inStr) {
      if (c === '\\') { i += 1; cur += text[i]; } else if (c === '"') {
        inStr = false;
      }
    } else if (c === '"') inStr = true;
    else if (c === ',' || c === ':') {
      if (c === ':' && text[i + 1] === ' ') { cur += ' '; i += 1; }
      out.push(cur);
      cur = '';
    }
  }
  if (cur !== '') out.push(cur);
  return out;
}

const MIN_SIZE = 14; // a repeated subtree shorter than this stays inline
// The JSON text of a value that may be shared: an object, an array or
// a long string. Short scalars are never shared.
function sizeKey(v) {
  if (v !== null && typeof v === 'object') return JSON.stringify(v);
  return typeof v === 'string' && v.length >= MIN_SIZE
    ? JSON.stringify(v) : null;
}

// Counts every object or array in `v`, by its JSON text.
function tally(v, counts) {
  const key = sizeKey(v);
  if (key === null) return;
  counts.set(key, (counts.get(key) ?? 0) + 1);
  if (typeof v === 'object') Object.values(v).forEach((x) => tally(x, counts));
}

// A string that is a plain word needs no quotes in YAML.
const scalar = (v) => (typeof v === 'string' && isWord(v) ? v
  : JSON.stringify(v));

// `key:` then the value; a space unless the value opens a collection.
function entry(key, value) {
  const k = scalar(key);
  return /^[{[]/.test(value) ? `${k}:${value}` : `${k}: ${value}`;
}

// Anchors for subtrees that repeat: the first is written out with
// `&name`, each later one is `*name`. Order of writing matters, so a
// pool is used for one file, its values written in the order given.
export class AnchorPool {
  constructor(values) {
    const counts = new Map();
    values.forEach((v) => tally(v, counts));
    this.repeats = new Set([...counts].filter(([k, n]) => n > 1
      && k.length >= MIN_SIZE).map(([k]) => k));
    const dry = this.fresh(null);
    values.forEach((v) => this.text(v, dry));
    this.state = this.fresh(dry.used);
  }

  fresh(useful) {
    return { useful, defined: new Set(), used: new Set(), names: new Map() };
  }

  name(st, key) {
    if (!st.names.has(key)) st.names.set(key, `s${st.names.size + 1}`);
    return st.names.get(key);
  }

  // Compact JSON with anchors and aliases. Inside an anchored subtree
  // nothing is anchored or aliased: aliases of aliases multiply, and the
  // YAML reader refuses the file as a resource attack.
  text(v, st = this.state, inside = false) {
    const key = sizeKey(v);
    let mark = '';
    if (!inside && key !== null && this.repeats.has(key)) {
      if (st.defined.has(key)) {
        st.used.add(key);
        return `*${this.name(st, key)}`;
      }
      st.defined.add(key);
      if (st.useful === null || st.useful.has(key)) {
        mark = `&${this.name(st, key)} `;
      }
    }
    const within = inside || mark !== '';
    if (Array.isArray(v)) {
      return `${mark}[${v.map((x) => this.text(x, st, within)).join(',')}]`;
    }
    if (v === null || typeof v !== 'object') return mark + scalar(v);
    return `${mark}{${Object.entries(v)
      .map(([k, x]) => entry(k, this.text(x, st, within))).join(',')}}`;
  }
}

// An atom wider than a whole line: a long string plus closing marks.
function foldAtom(atom, room) {
  const m = /^((?:&\w+ )?[{[]*)"(.*)"([\]},:]*)$/s.exec(atom);
  if (!m) throw new Error(`cannot wrap ${atom.slice(0, 40)}`);
  const str = JSON.parse(`"${m[2]}"`);
  const lines = foldQuoted(str, room - m[1].length - m[3].length,
    room - m[3].length);
  lines[0] = m[1] + lines[0];
  lines[lines.length - 1] += m[3];
  return lines;
}

// Lines for `head` (such as `    input_schema:`) then the flow text,
// continuation lines indented by `indent`.
export function flowLines(head, text, indent) {
  const pad = ' '.repeat(indent);
  const lines = [];
  let cur = `${head} `;
  for (const atom of atoms(text)) {
    if (cur.length + atom.trimEnd().length <= WIDTH) {
      cur += atom;
      continue;
    }
    if (cur.trim() !== '') lines.push(cur.trimEnd());
    cur = pad + atom;
    if (cur.trimEnd().length <= WIDTH) continue;
    const folded = foldAtom(atom, WIDTH - indent);
    lines.push(...folded.slice(0, -1).map((l) => pad + l));
    cur = pad + folded[folded.length - 1];
  }
  lines.push(cur.trimEnd());
  return lines;
}

// Marks a value to be written in flow style by the YAML writer.
export class Flow {
  constructor(value, pool) {
    this.value = value;
    this.pool = pool;
  }

  yamlLines(head, indent) {
    return flowLines(head, this.pool.text(this.value), indent + 2);
  }
}
