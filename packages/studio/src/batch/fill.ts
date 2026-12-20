// Fill one film template with one data row. A template is a composition
// whose strings may hold {{key}} placeholders; a row gives each key a
// value. A placeholder with no value is refused in words, never left in.

export type Row = Record<string, string | number>;

export class BatchError extends Error {}

const HOLE = /\{\{\s*([a-z][a-z0-9_]{0,39})\s*\}\}/g;
const ANY = /\{\{|\}\}/;

/** Every placeholder key the template uses, sorted, once each. */
export function placeholdersOf(template: unknown): string[] {
  const found = new Set<string>();
  walk(template, (s) => {
    for (const m of s.matchAll(HOLE)) found.add(m[1] as string);
  });
  return [...found].sort();
}

function walk(v: unknown, on: (s: string) => void): void {
  if (typeof v === 'string') on(v);
  else if (Array.isArray(v)) v.forEach((x) => walk(x, on));
  else if (v && typeof v === 'object') {
    Object.values(v).forEach((x) => walk(x, on));
  }
}

function valueOf(row: Row, key: string): string | number {
  const v: unknown = Object.hasOwn(row, key) ? row[key] : undefined;
  if (v === undefined || v === null || String(v).trim() === '') {
    throw new BatchError(`placeholder {{${key}}} has no value in this row`);
  }
  if (typeof v === 'number' ? !Number.isFinite(v) : typeof v !== 'string') {
    throw new BatchError(`the value of {{${key}}} must be text or a number`);
  }
  return v as string | number;
}

function fillString(s: string, row: Row): string | number {
  const whole = /^\s*\{\{\s*([a-z][a-z0-9_]{0,39})\s*\}\}\s*$/.exec(s);
  if (whole) {
    const v = valueOf(row, whole[1] as string);
    return checked(v);
  }
  const out = s.replace(HOLE, (_m, k: string) => String(checked(
    valueOf(row, k))));
  if (ANY.test(out)) {
    throw new BatchError(`a placeholder is malformed or left over in "${
      out.slice(0, 60)}"`);
  }
  return out;
}

function checked(v: string | number): string | number {
  if (typeof v === 'string' && ANY.test(v)) {
    throw new BatchError('a row value holds {{ or }}: it would leave an '
      + 'unfilled placeholder behind');
  }
  return v;
}

function fillAny(v: unknown, row: Row): unknown {
  if (typeof v === 'string') return fillString(v, row);
  if (Array.isArray(v)) return v.map((x) => fillAny(x, row));
  if (v && typeof v === 'object') {
    return Object.fromEntries(Object.entries(v).map(([k, x]) =>
      [k, fillAny(x, row)]));
  }
  return v;
}

/** A filled copy of the template; the template itself is not touched. */
export function fillTemplate(template: unknown, row: Row): unknown {
  const filled = fillAny(template, row);
  let left = false;
  walk(filled, (s) => { if (ANY.test(s)) left = true; });
  if (left) throw new BatchError('a placeholder is left unfilled');
  return filled;
}

/** The file name a row gives: its id, kept to plain ASCII words. */
export function fileNameOf(row: Row, index: number): string {
  const id = row['id'];
  if (id === undefined || String(id).trim() === '') {
    throw new BatchError(`row ${index + 1} has no id to name its file`);
  }
  const name = String(id).trim().toLowerCase();
  if (!/^[a-z0-9][a-z0-9-]{0,59}$/.test(name)) {
    throw new BatchError(`row ${index + 1}: id "${String(id).slice(0, 40)}"`
      + ' is not a file name; use lower-case letters, digits and hyphens');
  }
  return name;
}
