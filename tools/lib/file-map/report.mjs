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
    const row = rows.get(key) ?? { used: 0, weak: 0, kept: 0, unused: 0,
      bytes: 0 };
    row[col] += 1;
    if (col === 'unused') row.bytes += map.size(p);
    rows.set(key, row);
  };
  for (const [p, r] of map.files) {
    add(p, r.tier === 'direct' || r.tier === 'test' ? 'used' : 'weak');
  }
  map.kept.forEach((p) => add(p, 'kept'));
  map.unused.forEach((p) => add(p, 'unused'));
  return [...rows].sort((a, b) => b[1].unused - a[1].unused);
}

export function summary(map) {
  const rows = counts(map);
  const sum = (k) => rows.reduce((n, [, r]) => n + r[k], 0);
  return [...rows.map(([k, r]) => `${k}: ${r.used} used, ${r.weak} by name, `
    + `${r.kept} kept, ${r.unused} unused (${mb(r.bytes)} MB)`),
  `TOTAL: ${sum('used')} used, ${sum('weak')} by name, ${sum('kept')} kept, `
    + `${sum('unused')} unused (${mb(sum('bytes'))} MB)`,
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

/** org/file-map.json: groups of files that share their users. */
export function mapText(map) {
  const starts = [...new Set([...map.files.values()]
    .flatMap((r) => [...r.parts.keys()]))].sort();
  const groups = new Map();
  for (const [p, r] of map.files) {
    const by = [...r.parts.keys()].map((k) => starts.indexOf(k))
      .sort((a, b) => a - b).join(' ');
    const key = `${r.tier}|${by}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(p);
  }
  const body = [...groups].sort().map(([key, paths]) => {
    const [tier, by] = key.split('|');
    const dirs = [...byFolder(paths)].map(([dir, list]) =>
      `[${str(dir, 76)},\n${list.map((p) => str(P.basename(p), 78))
        .join(',\n')}]`);
    return `{"tier":"${tier}","parts":[${by.split(' ').join(',')}],\n`
      + `"dirs":[\n${dirs.join(',\n')}]}`;
  });
  return `{"note":"Made by tools/file-map.mjs --write; do not edit.",\n`
    + `"parts":[\n${starts.map((s) => JSON.stringify(s)).join(',\n')}],\n`
    + `"used":[\n${body.join(',\n')}],\n"unfollowed":[\n`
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
  for (const [dir, list] of byFolder(map.unused)) {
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
  return [...out, ['held-by-a-name.md', heldPage(map)]];
}

/** Files no code loads by name: only a folder's name or a data record
 * points at them. By the one that holds them, biggest first. */
export function heldPage(map) {
  const rows = new Map();
  for (const [p, r] of map.files) {
    if (r.tier !== 'folder' && r.tier !== 'record') continue;
    const key = `${r.via}|${r.tier}|${top(p)}`;
    const row = rows.get(key) ?? { n: 0, bytes: 0 };
    rows.set(key, { n: row.n + 1, bytes: row.bytes + map.size(p) });
  }
  const sorted = [...rows].sort((a, b) => b[1].bytes - a[1].bytes);
  const small = sorted.slice(90).reduce((n, [, r]) => n + r.n, 0);
  return ['# Held only by a name', '',
    ...wrap('No code or agent guide loads these by name. Each block: the '
      + 'folder, files and MB, how it is held, and the file holding it.'),
    '', ...sorted.slice(0, 90).map(([key, r]) => {
      const [via, tier, dir] = key.split('|');
      return `- ${dir}: ${r.n}, ${mb(r.bytes)} MB, ${tier}, by\n  ${via}`
        .split('\n').map((l) => l.slice(0, 80)).join('\n');
    }), '', `In smaller blocks: ${small} files.`, ''].join('\n');
}

/** org/file-map-pending.json for the files named. */
export function waitingText(paths) {
  const dirs = [...byFolder(paths)].map(([dir, list]) =>
    `[${str(dir, 76)},\n${list.map((p) => str(P.basename(p), 78))
      .join(',\n')}]`);
  return `{"note":"Unused, not yet read by the lead. Only shrinks.",\n`
    + `"dirs":[\n${dirs.join(',\n')}]}\n`;
}
