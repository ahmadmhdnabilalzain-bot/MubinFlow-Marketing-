// The map and the unused list as text, every line within 80 characters.
import path from 'node:path';

const P = path.posix;
const mb = (n) => (n / 1e6).toFixed(1);
const top = (p) => {
  const s = p.split('/');
  return s.length === 1 ? '(root)' : s.slice(0, s[0] === 'packages'
    || s[0] === 'docs' || s[0] === 'lab' || s[0] === 'apps' ? 2 : 1)
    .join('/');
};

export function counts(map) {
  const rows = new Map();
  const add = (p, col) => {
    const key = top(p);
    const row = rows.get(key) ?? { used: 0, open: 0, kept: 0, unused: 0,
      pool: 0, bytes: 0 };
    row[col] += 1;
    if (col === 'unused') row.bytes += map.size(p);
    rows.set(key, row);
  };
  [...map.files.keys()].forEach((p) => add(p, 'used'));
  [...map.undecided.keys()].forEach((p) => add(p, 'open'));
  map.kept.forEach((p) => add(p, 'kept'));
  map.unused.forEach((p) => add(p, 'unused'));
  map.pool.forEach((p) => add(p, 'pool'));
  return [...rows].sort((a, b) => b[1].bytes - a[1].bytes);
}

export function summary(map) {
  const rows = counts(map);
  const sum = (k) => rows.reduce((n, [, r]) => n + r[k], 0);
  const line = (name, r) => `${name}: ${r.used} used, ${r.open} not `
    + `decided, ${r.kept} kept, ${r.pool} old pool, ${r.unused} unused `
    + `(${mb(r.bytes)} MB)`;
  const total = Object.fromEntries(['used', 'open', 'kept', 'pool',
    'unused', 'bytes'].map((k) => [k, sum(k)]));
  return [...rows.map(([k, r]) => line(k, r)), line('TOTAL', total),
    `deletion list: ${map.deletable.size} files (${mb([...map.deletable]
      .reduce((n, p) => n + map.size(p), 0))} MB)`,
    `not followed: ${map.unfollowed.length} places`].join('\n');
}

/** A string too long for a line is split; the parts join to it. */
const str = (s, room) => (JSON.stringify(s).length <= room
  ? JSON.stringify(s)
  : `[\n${s.match(/.{1,60}/g).map((x) => JSON.stringify(x))
    .join(',\n')}]`);

const byFolder = (paths) => {
  const out = new Map();
  for (const p of [...paths].sort()) {
    const dir = P.dirname(p);
    if (!out.has(dir)) out.set(dir, []);
    out.get(dir).push(p);
  }
  return out;
};

const foldersText = (paths) => [...byFolder(paths)].map(([dir, list]) =>
  `[${str(dir, 76)},\n${list.map((p) => str(P.basename(p), 78))
    .join(',\n')}]`).join(',\n');

/** org/file-map.json: the used files, by the first road to each. */
export function mapText(map) {
  const roads = new Map();
  for (const [p, r] of map.files) {
    if (!roads.has(r.via)) roads.set(r.via, []);
    roads.get(r.via).push(p);
  }
  const body = [...roads].sort().map(([via, paths]) =>
    `{"from":${str(via, 70)},\n"dirs":[\n${foldersText(paths)}]}`);
  return `{"note":"Made by tools/file-map.mjs --write; do not edit.",\n`
    + `"used":[\n${body.join(',\n')}],\n`
    + `"old pool, cut off, kept for now":[\n`
    + `${foldersText([...map.pool])}],\n"unfollowed":[\n`
    + `${map.unfollowed.map((u) => str(u, 78)).join(',\n')}]}\n`;
}

/** What a folder was for: the first heading or comment found in it. */
function purpose(map, dir, list) {
  const inside = map.repo.under(dir);
  const pick = [`${dir}/README.md`, ...list, ...inside]
    .filter((p) => map.repo.files.has(p) && /\.(md|ts|mjs|py)$/.test(p));
  for (const p of pick.slice(0, 6)) {
    const line = map.repo.read(p).split('\n').slice(0, 8)
      .find((l) => /^\s*(#|\/\/|"""|\/\*\*) ?\w/.test(l));
    if (line) return line.replace(/^\s*(#+|\/\/|"""|\/\*\*) ?/, '');
  }
  const kinds = [...new Set(list.map((p) => P.extname(p) || 'no type'))];
  return `no description; ${kinds.slice(0, 5).join(' ')}`;
}

const wrap = (text) => text.match(/.{1,76}(\s|$)|.{1,76}/g)
  .map((s) => s.trimEnd());

function section(map, dir, list) {
  const bytes = list.reduce((n, p) => n + map.size(p), 0);
  const names = list.map((p) => P.basename(p));
  return [`## ${dir}`.slice(0, 80),
    `${list.length} files, ${mb(bytes)} MB.`,
    ...wrap(`Was: ${purpose(map, dir, list).slice(0, 140)}`),
    ...wrap(names.join(', ')), ''].join('\n');
}

/** docs/verification/file-map/: one page for each top folder. */
export function listOf(map) {
  const pages = new Map();
  for (const [dir, list] of byFolder([...map.deletable])) {
    const page = (dir === '.' ? 'root' : dir.split('/')[0]);
    if (!pages.has(page)) pages.set(page, []);
    pages.get(page).push(section(map, dir, list));
  }
  const out = [];
  for (const [page, parts] of pages) {
    let chunk = [];
    let n = 1;
    const flush = () => {
      if (!chunk.length) return;
      out.push([`unused-${page}-${n}.md`,
        `# Unused: ${page} (${n})\n\n${chunk.join('\n')}`]);
      chunk = [];
      n += 1;
    };
    let lines = 0;
    for (const part of parts) {
      const size = part.split('\n').length;
      if (lines + size > 280) { flush(); lines = 0; }
      chunk.push(part);
      lines += size;
    }
    flush();
  }
  return [...out, ['not-decided.md', doubtPage(map)]];
}

/** Of a package or app: source a loader may reach, or its notes. */
const SOURCE = /^(packages|apps)\/[^/]+\/(src|tests)\//;
const NOTES = /^(packages|apps)\/([^/]+\/)?[^/]*(\.md|\.gitignore)$/;

/** "packages/a: 2 source, 1 notes", one line a package. */
function byPackage(paths) {
  const found = new Map();
  for (const p of paths) {
    const at = p.split('/').slice(0, 2).join('/');
    const kind = SOURCE.test(p) ? 'source' : 'notes';
    const n = found.get(at) ?? { source: 0, notes: 0 };
    found.set(at, { ...n, [kind]: n[kind] + 1 });
  }
  return [...found].map(([at, n]) => `- ${at}: ${Object.entries(n)
    .filter(([, c]) => c).map(([k, c]) => `${c} ${k}`).join(', ')}`);
}

/** Ruled to go, yet something still needs it: named with why. */
const heldLines = (held = new Map()) => (held.size ? ['',
  '## Ruled gone, but still needed', '',
  ...[...held].sort().flatMap(([p, by]) => [`- ${p}`, `  by ${by}`])]
  : []);

/** Not decided: what stays, and what is asked, file by file. */
export function doubtPage(map) {
  const open = [...map.undecided].sort();
  const stays = open.map(([p]) => p)
    .filter((p) => SOURCE.test(p) || NOTES.test(p));
  const asked = open.filter(([p]) => !stays.includes(p));
  return ['# Not decided', '', '## Stays', '',
    ...wrap(`${stays.length} files stay: source a loader may reach, `
      + 'with no proof that nothing does, and the notes of packages '
      + 'that stay.'),
    '', ...byPackage(stays), '', `## ${asked.length} to decide`, '',
    ...wrap('Code and pages run by hand, and libraries only a checker '
      + 'looks at. No starting point runs them. Question for each: '
      + 'delete it, or name what runs it? Each stays until answered.'),
    '', ...asked.flatMap(([p, by]) => [`- ${p}`, `  named by ${by}`]),
    ...heldLines(map.held), ''].join('\n');
}

/** org/file-map-pending.json for the files named. */
export function waitingText(paths) {
  return `{"note":"Unused or not decided, unread by the lead. Only shrinks.",\n`
    + `"dirs":[\n${foldersText(paths)}]}\n`;
}
