// Arabic merge-field check: plural forms of a counted noun against the
// CLDR Arabic categories, gender variants with a neutral fallback, a
// fallback for every token, and name tokens inside Arabic text wrapped
// in <bdi>. It reads a spec; it cannot judge the Arabic wording itself.
import { readFileSync } from 'node:fs';

const CATS = ['zero', 'one', 'two', 'few', 'many', 'other'];
const ARABIC = /[؀-ۿݐ-ݿ]/;

// CLDR plural rules for Arabic, cardinal, whole numbers.
export function pluralCategory(n) {
  if (!Number.isInteger(n) || n < 0) return 'other';
  if (n === 0) return 'zero';
  if (n === 1) return 'one';
  if (n === 2) return 'two';
  const r = n % 100;
  if (r >= 3 && r <= 10) return 'few';
  if (r >= 11) return 'many';
  return 'other';
}

export function render(counted, n) {
  const form = counted.forms[pluralCategory(n)];
  return form ? form.replace('{n}', String(n)) : null;
}

export function checkSpec(spec) {
  const issues = [];
  const add = (id, msg) => issues.push({ id, msg });
  for (const c of spec.counted || []) {
    for (const k of CATS) {
      if (!c.forms || !c.forms[k]) add('plural', `${c.noun}: no ${k} form`);
    }
    for (const n of [0, 1, 2, 3, 11, 100, 103, 111]) {
      if (c.forms && !render(c, n)) add('plural', `${c.noun}: n=${n}`);
    }
  }
  for (const f of spec.fields || []) {
    if (!f.fallback) add('fallback', `${f.name}: no fallback`);
    if (f.gender) {
      for (const k of ['f', 'm', 'neutral']) {
        if (!f.gender[k]) add('gender', `${f.name}: no ${k} variant`);
      }
    }
  }
  return { ok: issues.length === 0, issues };
}

// Name tokens in an Arabic sentence must sit in <bdi> so a Latin name
// cannot reorder the punctuation around it.
export function checkBdi(html) {
  const issues = [];
  for (const line of html.split('\n')) {
    if (!ARABIC.test(line)) continue;
    for (const m of line.matchAll(/\{\{\s*([\w.]+)\s*\}\}/g)) {
      const pre = line.slice(0, m.index);
      const open = pre.lastIndexOf('<bdi');
      const close = pre.lastIndexOf('</bdi>');
      if (open < 0 || close > open) {
        issues.push({ id: 'bdi', msg: `${m[1]} is not inside <bdi>` });
      }
    }
  }
  return { ok: issues.length === 0, issues };
}

if (process.argv[1] && process.argv[1].endsWith('merge-check.mjs')) {
  const file = process.argv[2];
  if (!file) {
    console.error('usage: node merge-check.mjs spec.json|email.html');
    process.exit(2);
  }
  const text = readFileSync(file, 'utf8');
  const r = file.endsWith('.json')
    ? checkSpec(JSON.parse(text)) : checkBdi(text);
  console.log(JSON.stringify(r, null, 2));
  process.exit(r.ok ? 0 : 1);
}
