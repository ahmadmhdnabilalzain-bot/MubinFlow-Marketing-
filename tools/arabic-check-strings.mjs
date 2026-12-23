// Every Arabic client string in the repo (LEDGER 4vi): the strings a
// client reads in apps/web messages, the gated store org/client-arabic,
// the org/*client-lines*.json files and packages/*/texts. A line is
// one string, or a list of strings joined with nothing between them.
//   clientLines(root) -> [{ id, file, ar }]
import fs from 'node:fs';
import path from 'node:path';
import { hasArabic } from './arabic-check-rules.mjs';

const ls = (d) => (fs.existsSync(d) ? fs.readdirSync(d).sort() : []);

/** The repo files that hold client Arabic, as paths under `root`. */
export function clientFiles(root) {
  const out = ['apps/web/src/messages/ar.json',
    'org/client-arabic/ar.json'];
  for (const f of ls(path.join(root, 'org/client-arabic/groups'))) {
    out.push(`org/client-arabic/groups/${f}`);
  }
  for (const f of ls(path.join(root, 'org'))) {
    if (/client-lines.*\.json$/u.test(f)) out.push(`org/${f}`);
  }
  for (const p of ls(path.join(root, 'packages'))) {
    for (const f of ls(path.join(root, 'packages', p, 'texts'))) {
      out.push(`packages/${p}/texts/${f}`);
    }
  }
  return out.filter((f) => fs.existsSync(path.join(root, f)));
}

const joined = (v) => Array.isArray(v) && v.length
  && v.every((x) => typeof x === 'string');

/** The strings of a JSON value that hold Arabic, named by key path. */
export function walk(v, id, file, out = []) {
  if (typeof v === 'string') {
    if (hasArabic(v)) out.push({ id, file, ar: v });
  } else if (joined(v)) {
    const ar = v.join('');
    if (hasArabic(ar)) out.push({ id, file, ar });
  } else if (v && typeof v === 'object') {
    for (const [k, x] of Object.entries(v)) {
      walk(x, id ? `${id}.${k}` : k, file, out);
    }
  }
  return out;
}

/** Every Arabic client line under `root`, in file order. */
export function clientLines(root = '.') {
  const out = [];
  for (const f of clientFiles(root)) {
    const text = fs.readFileSync(path.join(root, f), 'utf8');
    if (f.endsWith('.json')) {
      walk(JSON.parse(text), '', f, out);
    } else {
      text.split('\n').forEach((l, i) => {
        if (hasArabic(l)) out.push({ id: `${i + 1}`, file: f, ar: l });
      });
    }
  }
  return out.map((l) => ({ ...l, id: `${l.file}#${l.id}` }));
}
