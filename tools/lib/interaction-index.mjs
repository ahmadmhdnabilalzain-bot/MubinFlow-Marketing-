// What the planner of a live opening may build with: the ready parts and
// our own proven modules, each by name, what it does and its settings,
// read from the code catalogues. No study, technique or guide page.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './actions.mjs';
import { catalogue } from './own-module.mjs';

const PARTS = 'org/web-blocks.json';

const parts = (root) => JSON.parse(fs.readFileSync(path.join(root, PARTS),
  'utf8')).blocks.map((b) => ({ kind: 'part', id: `part:${b.id}`,
  line: [b.what].flat().join(' '),
  settings: Object.keys(b.props?.properties ?? {}) }));

const modules = (root) => catalogue(root).map((m) => ({ kind: 'module',
  id: `module:${m.id}`, line: m.does, settings: [] }));

/** Every entry: { id, kind, line, settings }. */
export const entries = (root = ROOT) => [...parts(root), ...modules(root)];

/** The list as the planner reads it: one line an entry. */
export const indexText = (list) => list.map((e) => `${e.id} - ${e.line}${
  e.settings.length ? ` (settings: ${e.settings.join(', ')})` : ''}`)
  .join('\n');
