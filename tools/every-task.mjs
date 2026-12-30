// node tools/every-task.mjs: every task the code holds, one line each
// (task, start, agent, checker, end), and the faults. --faults: only the
// faults. --write: files the names of the openings in org/task-openings.
import 'tsx';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  everyTask, faults, rosterOf, runtimeOf, said,
} from './lib/every-task.mjs';
import { file, table } from './lib/every-task-list.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tasks = everyTask(root, await runtimeOf(root));
const bad = faults(tasks, rosterOf(root));
if (process.argv.includes('--write')) file(root, tasks);
if (!process.argv.includes('--faults')) console.log(table(tasks));
console.log(bad.map(said).join('\n'));
console.log(`${tasks.length} tasks, ${bad.length} without one agent`);
