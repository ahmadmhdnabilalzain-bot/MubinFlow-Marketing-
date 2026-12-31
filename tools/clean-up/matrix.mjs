// The skill matrices after the removal: a row keeps no proof that is
// gone. It drops the dead path, names what was removed in its Gap, and is
// marked down: built to partly built, or not built when nothing is left.
//   node tools/clean-up/matrix.mjs
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { nameLive } from './live.mjs';

const DIR = 'docs/standards';
const PACK = { web: 'web-developer', logo: 'logo-designer' };
const ROW = /^(?=### [A-Z]+\d\d\. )/m;
const SUMMARY = /Built: \d+ rows?\. Partly built: \d+\. Not built: \d+\./;

/** "- Name: value" with its indented lines, as [start, end, value]. */
function field(row, name) {
  const re = new RegExp(`^- ${name}: (.*(?:\\n {2}\\S.*)*)`, 'm');
  const m = re.exec(row);
  return m && [m.index, m.index + m[0].length,
    m[1].replace(/\n {2}/g, ' ').trim()];
}

/** Wraps at 78; `lead` is what stands before the text on line one. */
export function wrap(text, lead = 0) {
  const words = text.split(' ');
  // a first word too long for line one starts on the next
  const out = lead + words[0].length > 80 ? [''] : [];
  for (const word of words) {
    const room = out.length === 1 ? 78 - lead : 76;
    const last = out.at(-1);
    if (last !== undefined && `${last} ${word}`.length <= room) {
      out[out.length - 1] = `${last} ${word}`;
    } else out.push(word);
  }
  return out.join('\n  ');
}

const put = (row, at, name, value) => row.slice(0, at[0])
  + `- ${name}: ${wrap(value, name.length + 4)}` + row.slice(at[1]);

/** A legend line whose files are all gone says so. */
export function markLegend(head, match) {
  return head.replace(/^- .*(?:\n {2}\S.*)*/gm, (bullet) => {
    const paths = [...bullet.matchAll(/`([^`\s]+\/[^`\s]+)`/g)]
      .map((m) => m[1]);
    const dead = paths.length && !paths.some(match);
    return dead && !bullet.includes('Removed: no flow')
      ? `${bullet}\n  Removed: no flow called it.` : bullet;
  });
}

/** One row, without the proofs `exists` cannot find. */
export function markRow(row, exists, pack) {
  const by = field(row, 'Backed by');
  if (!by) return row;
  const all = by[2].split(',').map((s) => s.trim()).filter(Boolean);
  const gone = all.filter((p) => !exists(p));
  if (!gone.length) return row;
  const left = all.filter((p) => exists(p));
  let out = put(row, by, 'Backed by', (left.length ? left : [pack])
    .join(', '));
  const state = field(out, 'State');
  const next = !left.length ? 'not built'
    : state[2] === 'built' ? 'partly built' : state[2];
  out = put(out, state, 'State', next);
  const said = `Removed, as no flow called it: ${
    gone.map((p) => path.basename(p)).join(', ')}.`;
  const gap = field(out, 'Gap');
  if (gap) {
    const was = gap[2].replace(/^none\b[^.]*\.\s*/i, '');
    return put(out, gap, 'Gap', `${was} ${said}`.trim());
  }
  return `${out.replace(/\n*$/, '')}\n- Gap: ${wrap(said, 7)}\n\n`;
}

/** A removed proof with a live part names it, among the proofs too. */
export function liveRow(row) {
  const gap = field(row, 'Gap');
  const next = gap && nameLive(gap[2]);
  if (!next?.files.length) return row;
  const out = put(row, gap, 'Gap', next.gap);
  const by = field(out, 'Backed by');
  const had = by[2].split(',').map((p) => p.trim()).filter(Boolean);
  return put(out, by, 'Backed by',
    [...new Set([...had, ...next.files])].join(', '));
}

/** The pinned built rows, less those no longer built. */
export function unpin(json, down) {
  return down.reduce((t, id) => t
    .replace(new RegExp(`\\n\\s*"${id}",?(?=\\n)`), ''), json)
    .replace(/,(\s*\])/, '$1');
}

const built = (text) => text.split(ROW).slice(1)
  .filter((r) => field(r, 'State')?.[2] === 'built')
  .map((r) => r.slice(4, r.indexOf('.')));

/** The whole matrix, its summary line counted again. */
export function markMatrix(text, exists, pack, match = exists) {
  const [head, ...rows] = text.split(ROW);
  const done = rows.map((r) => liveRow(markRow(r, exists, pack)));
  const n = (s) => done.filter((r) => field(r, 'State')?.[2] === s).length;
  const sum = `Built: ${n('built')} row${n('built') === 1 ? '' : 's'}. `
    + `Partly built: ${n('partly built')}. Not built: ${n('not built')}.`;
  return [markLegend(head.replace(SUMMARY, sum), match), ...done].join('')
    .replace(/\n+$/, '\n');
}

function main(root) {
  const exists = (p) => fs.existsSync(path.join(root, p));
  const down = [];
  for (const f of fs.readdirSync(path.join(root, DIR))) {
    const m = /^skill-matrix-([a-z0-9-]+)\.md$/.exec(f);
    if (!m) continue;
    const file = path.join(root, DIR, f);
    const text = fs.readFileSync(file, 'utf8');
    const pack = `skills/${PACK[m[1]] ?? m[1]}/SKILL.md`;
    const match = (p) => fs.globSync(p, { cwd: root }).length > 0;
    const next = markMatrix(text, exists, pack, match);
    if (next === text) continue;
    if (next.includes(pack) && !exists(pack)) throw new Error(pack);
    fs.writeFileSync(file, next);
    const still = new Set(built(next));
    down.push(...built(text).filter((id) => !still.has(id))
      .map((id) => `${m[1]}/${id}`));
    console.log(`marked ${f}`);
  }
  const pins = path.join(root, 'org/built-without-run.json');
  fs.writeFileSync(pins, unpin(fs.readFileSync(pins, 'utf8'), down));
}

if (process.argv[1]
  && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.cwd());
}
