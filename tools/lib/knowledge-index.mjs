// The generated index of one knowledge pack (LEDGER 4lp): for each
// markdown file its hash, tags and headings with their line numbers.
// The runner reads it to cut a pack into sections without scanning
// every file; `npm run gen` writes it and `gen:check` fails when a
// pack file has changed since. Written one heading to a line, never
// past 80 characters.
import fs from 'node:fs';
import path from 'node:path';
import { fileEntry } from './knowledge-search.mjs';

export const INDEX_DIR = 'knowledge-index';
const HEADING_MAX = 56;

/** The index file's path for a pack id, from the repository root. */
export const indexPath = (pack) => `${INDEX_DIR}/${pack
  .split('/').join('__')}.json`;

// The markdown files of a pack as posix paths from it, sorted; a
// symbolic link is never followed.
export function packMarkdown(dir) {
  return fs.readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile() && !e.isSymbolicLink()
      && e.name.endsWith('.md'))
    .map((e) => path.relative(dir, path.join(e.parentPath, e.name))
      .split(path.sep).join('/')).sort();
}

const q = (s) => JSON.stringify(s);
const cut = (s) => (s.length > HEADING_MAX
  ? `${s.slice(0, HEADING_MAX - 1)}…` : s);

function tagLines(tags) {
  const rows = [''];
  for (const t of tags.map((x) => q(x.slice(0, 24)))) {
    const last = rows[rows.length - 1];
    if (last !== '' && last.length + t.length + 1 > 70) rows.push(t);
    else rows[rows.length - 1] = last === '' ? t : `${last},${t}`;
  }
  return rows.map((r, i) => `   ${r}${i < rows.length - 1 ? ',' : ''}`);
}

function fileLines(name, e) {
  return ['  {"file":', `   ${q(name)},`, `   "hash":${q(e.hash)},`,
    '   "tags":[', ...tagLines(e.tags), '  ],"sections":[',
    ...e.sections.map(([line, level, h], i) => `   [${line},${level},${q(
      cut(h))}]${i < e.sections.length - 1 ? ',' : ''}`),
    '  ]}'];
}

/** The index text of one pack from its markdown files: a Map from
 * the path inside the pack to the text. */
export function indexText(pack, files) {
  const byDir = new Map();
  for (const f of [...files.keys()].sort()) {
    const at = f.lastIndexOf('/');
    const d = at < 0 ? '' : f.slice(0, at);
    byDir.set(d, [...(byDir.get(d) ?? []), f.slice(at + 1)]);
  }
  const out = [`{"pack":${q(pack)},"dirs":[`];
  const dirs = [...byDir.keys()];
  dirs.forEach((d, di) => {
    out.push(` {"dir":${q(d)},"files":[`);
    byDir.get(d).forEach((name, fi) => {
      const lines = fileLines(name, fileEntry(
        files.get(d === '' ? name : `${d}/${name}`)));
      lines[lines.length - 1] += fi < byDir.get(d).length - 1 ? ',' : '';
      out.push(...lines);
    });
    out.push(` ]}${di < dirs.length - 1 ? ',' : ''}`);
  });
  out.push(']}', '');
  return out.join('\n');
}

// The markdown files of a pack: from `made` (generated files not yet
// on disk, keyed by path from the root) where the pack is generated,
// else from its folder.
function filesOf(root, pack, made) {
  const prefix = `skills/${pack}/`;
  const own = Object.keys(made).filter((k) => k.startsWith(prefix));
  if (own.length > 0) {
    return new Map(own.filter((k) => k.endsWith('.md'))
      .map((k) => [k.slice(prefix.length), made[k]]));
  }
  const dir = path.join(root, 'skills', pack);
  return new Map(packMarkdown(dir).map((f) => [f,
    fs.readFileSync(path.join(dir, f), 'utf8')]));
}

/** Every index file the packs need, keyed by path from the root. */
export function indexFiles(root, packs, made = {}) {
  const out = {};
  for (const p of packs) {
    const own = Object.keys(made).some((k) => k.startsWith(`skills/${p}/`));
    if (own || fs.existsSync(path.join(root, 'skills', p, 'SKILL.md'))) {
      out[indexPath(p)] = indexText(p, filesOf(root, p, made));
    }
  }
  return out;
}
