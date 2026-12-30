// The lists as files: one item a line, grouped by folder.
import fs from 'node:fs';
import path from 'node:path';

const folder = (p) => {
  const parts = p.split('#')[0].split('/');
  return parts.slice(0, Math.min(parts.length - 1, 3)).join('/') || '.';
};

function text(name, rows) {
  const groups = new Map();
  for (const r of rows) {
    const g = folder(r.path);
    groups.set(g, [...(groups.get(g) ?? []), r]);
  }
  const body = [...groups.keys()].sort().map((g) => [`## ${g}`,
    ...groups.get(g).sort((a, b) => a.path.localeCompare(b.path))
      .map((r) => `${r.path} | ${r.why} | ${r.searched} | ${r.size}`),
  ].join('\n'));
  return [`# ${name}: ${rows.length}`,
    '# path | why it is useless | what was searched | size', ...body, '',
  ].join('\n');
}

export function writeLists(dir, { total, lists }) {
  fs.mkdirSync(dir, { recursive: true });
  const counts = [`tracked files ${total.files}, code files ${total.code}`];
  for (const [name, rows] of Object.entries(lists)) {
    fs.writeFileSync(path.join(dir, `${name}.txt`), text(name, rows));
    const lines = rows.reduce((n, r) => n + (r.lines ?? 0), 0);
    const bytes = rows.reduce((n, r) => n + (r.bytes ?? 0), 0);
    counts.push(`${name}: ${rows.length}`
      + (lines ? ` (${lines} lines, ${bytes} bytes)` : ''));
  }
  for (const [what, files] of [['with clash marks, first side read',
    total.clashed], ['not parsed, read as words only', total.unread]]) {
    if (files.length) {
      counts.push(`files ${what}: ${files.length}: ${files.join(' ')}`);
    }
  }
  fs.writeFileSync(path.join(dir, 'counts.txt'), `${counts.join('\n')}\n`);
  return counts;
}
