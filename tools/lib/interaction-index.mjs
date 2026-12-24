// The index an agent reads to choose by meaning (LEDGER 4zl; the owner's
// rule: the pool is read by whole sections, never by one word): one line
// for each 3D technique, studied site and ready part, built from the
// pool's own files at every run, so it is never stale. What the agent
// names is then opened whole. No word score decides anything here.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './actions.mjs';
import { catalogue } from './own-module.mjs';
import { planNotes } from './interaction-notes.mjs';

const STUDIES = 'skills/taste/library/websites';
const LIBRARY = 'skills/web-library';
const PARTS = 'skills/web-blocks';
const PART_FILES = ['scene.md', 'interact.md'];
const WHOLE = [['tools',
  'skills/web-developer/frameworks/open-motion-stack.md']];

const read = (root, f) => fs.readFileSync(path.join(root, f), 'utf8');
const one = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();

/** A bullet's text with its wrapped lines. */
const bullet = (text, name) => one(new RegExp(
  `^- ${name}:((?:.*)(?:\\n  .*)*)`, 'm').exec(text)?.[1]);

/** The sections a file holds under a heading level: [title, body]. */
function sections(text, level) {
  const at = new RegExp(`^${level} `, 'm');
  return text.split(at).slice(1).map((s) => [one(s.split('\n')[0]),
    `${level} ${s.trim()}`]);
}

function studies(root) {
  return fs.readdirSync(path.join(root, STUDIES))
    .filter((f) => f.endsWith('.md') && f !== 'index.md').sort()
    .map((f) => {
      const text = read(root, `${STUDIES}/${f}`);
      return { id: `study:${f.slice(0, -3)}`, kind: 'study',
        line: bullet(text, 'Kind').slice(0, 220), body: text.trim(),
        file: `${STUDIES}/${f}` };
    });
}

// a technique whose line suggests code makes the picture carries a note
// for the chooser, who reads it by meaning (5br)
function techniques(root) {
  return fs.readdirSync(path.join(root, LIBRARY))
    .filter((f) => /^open-(3d|motion)-.*\.md$/.test(f)).sort()
    .flatMap((f) => sections(read(root, `${LIBRARY}/${f}`), '###')
      .map(([title, body]) => ({ kind: 'technique',
        id: `tech:${f.slice(0, -3)}#${title
          .replace(/ \((https?:|github\.com)[^)]*\)$/, '')}`,
        line: `${bullet(body, 'Idea')}; for ${bullet(body, 'Use for')}`,
        body, file: `${LIBRARY}/${f}` })))
    .map((e) => (planNotes(`${e.id} ${e.line}`).length
      ? { ...e, line: `${e.line} [open only if code does not make the `
        + 'picture]' } : e));
}

function parts(root) {
  return PART_FILES.flatMap((f) => sections(read(root, `${PARTS}/${f}`),
    '##').map(([id, body]) => ({ kind: 'part', id: `part:${id}`, body,
    line: one(body.split('\n\n')[1]), file: `${PARTS}/${f}` })));
}

const guides = (root) => WHOLE.map(([name, file]) => ({ kind: 'guide',
  id: `guide:${name}`, line: 'which motion or 3D tool, lightest first',
  body: read(root, file).trim(), file }));

// modules proven on an earlier order, ready to be chosen again
const modules = (root) => catalogue(root).map((m) => {
  const body = `${m.does}\nSource: ${m.source}. ${m.note ?? ''}`.trim();
  return { kind: 'module', id: `module:${m.id}`, line: m.does,
    file: m.source, body };
});

/** The ready parts and proven modules: tools the page may place. */
export const readyTools = (root = ROOT) => [...parts(root),
  ...modules(root)].map((e) => `${e.id.replace(/^\w+:/, '')} - ${e.line}`)
  .join('\n');

/** Every entry: { id, kind, line, body, file }. */
export const entries = (root = ROOT) => [...studies(root),
  ...techniques(root), ...parts(root), ...modules(root), ...guides(root)];

/** The index as the selecting agent reads it: one line an entry. */
const ORDER = ['study', 'technique', 'part', 'module', 'guide'];
export const indexText = (list) => ORDER
  .map((k) => [`## ${k}`, ...list.filter((e) => e.kind === k)
    .map((e) => `${e.id} - ${e.line}`)].join('\n')).join('\n\n');

export const LIMITS = { study: [2, 5], technique: [2, 6], part: [0, 5],
  module: [0, 2], guide: [0, 1] };

export const SELECT_LIMIT_NOTE = 'Ids exactly as the index writes them.';

/** Why a selection does not stand; [] when it does. */
export function selectionFaults(said, list) {
  const byId = new Map(list.map((e) => [e.id, e]));
  const open = Array.isArray(said?.open) ? said.open : [];
  const passed = Array.isArray(said?.passed) ? said.passed : [];
  const out = [...open, ...passed].flatMap((x) => [
    ...(byId.has(x?.id) ? [] : [`"${x?.id}" is not in the index`]),
    ...(String(x?.why ?? '').trim() ? []
      : [`${x?.id}: say why`])]);
  for (const [kind, [lo, hi]] of Object.entries(LIMITS)) {
    const n = open.filter((x) => byId.get(x?.id)?.kind === kind).length;
    if (n < lo || n > hi) {
      out.push(`open ${lo} to ${hi} of "${kind}", not ${n}`);
    }
  }
  if (passed.length < 3) {
    out.push('name at least 3 near ones you did not take, with why');
  }
  return out;
}

/** The opened entries whole, with their sizes. */
export function opened(said, list) {
  const got = said.open.map((x) => ({ ...list.find((e) => e.id === x.id),
    why: x.why }));
  return { text: got.map((e) => `### ${e.id}\n${e.body}`).join('\n\n'),
    rows: got.map((e) => ({ id: e.id, file: e.file, chars: e.body.length,
      why: e.why })) };
}
