// node tools/every-task.mjs [--write]: every task and its agent, counted
// by kind; --write files the list in org/every-task.json.
import 'tsx';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DATA, everyTask, faults, record, rosterOf, runtimeOf, said,
} from './lib/every-task.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tasks = everyTask(root, await runtimeOf(root));
const bad = faults(tasks, rosterOf(root));
if (process.argv.includes('--write')) {
  fs.writeFileSync(path.join(root, DATA), record(tasks));
}
const count = {};
for (const t of tasks) {
  const c = count[t.kind] ??= { tasks: 0, perItem: 0, faults: 0 };
  c.tasks += 1;
  if (t.per) c.perItem += 1;
}
for (const f of bad) count[f.kind].faults += 1;
console.table(count);
console.log(`${tasks.length} tasks, ${bad.length} without one agent`);
if (process.argv.includes('--faults')) console.log(bad.map(said).join('\n'));
