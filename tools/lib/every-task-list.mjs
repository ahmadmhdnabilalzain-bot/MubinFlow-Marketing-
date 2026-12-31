// The filed list of openings: names only, one file a kind, so that a task
// the code opens and the list lacks turns the test red. And the table.
import fs from 'node:fs';
import path from 'node:path';
import { agentOf } from './every-task-columns.mjs';

export const INVENTORY = 'org/task-openings';

export function inventory(tasks) {
  const out = {};
  for (const t of tasks) (out[t.kind] ??= []).push(t.name);
  for (const names of Object.values(out)) names.sort();
  return out;
}

export function filedIn(root) {
  const dir = path.join(root, INVENTORY);
  return Object.fromEntries(fs.readdirSync(dir).map((f) => [
    f.replace('.json', ''), JSON.parse(fs.readFileSync(path.join(dir, f),
      'utf8')).map((n) => [n].flat().join(''))]));
}

/** The tasks the code opens that the filed list lacks. */
export function unlisted(filed, tasks) {
  return tasks.filter((t) => !filed[t.kind]?.includes(t.name))
    .map((t) => `${t.kind} ${t.name}`);
}

/** The names filed that the code no longer opens: junk (LEDGER 5cx). */
export function stale(filed, tasks) {
  const open = inventory(tasks);
  return Object.entries(filed).flatMap(([kind, names]) => names
    .filter((n) => !open[kind]?.includes(n)).map((n) => `${kind} ${n}`));
}

/** A long name is filed as pieces, to be joined with nothing. */
const cut = (s) => (s.length > 72 ? s.match(/.{1,68}/g) : s);

export function file(root, tasks) {
  const dir = path.join(root, INVENTORY);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  for (const [kind, names] of Object.entries(inventory(tasks))) {
    fs.writeFileSync(path.join(dir, `${kind}.json`),
      `${JSON.stringify(names.map(cut), null, 1)}\n`);
  }
}

const HEAD = ['kind', 'task', 'starts', 'by', 'agent', 'checked by', 'ends'];
export const table = (tasks) => [HEAD, ...tasks.map((t) => [t.kind, t.name,
  t.starts, t.by, agentOf(t), t.checker, t.ends])]
  .map((row) => row.map((c) => String(c).replace(/\s+/g, ' '))
    .join('\t')).join('\n');
