// One or more rows of the planted-ruling test, for the author of a talk:
//   node tools/talk-row.mjs <id>...
// <id> is a channel of org/talk-channels.json or a ruled-* case under
// tools/talk-probes. The stand-ins need the hook in calls.mjs.
import { execFile } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { verdictOf } from './lib/talk-verdict.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const RUN = path.join(ROOT, 'tools/talk-probes/plant-run.mjs');

const run = (id, mode) => new Promise((done) => execFile(process.execPath,
  ['--import', 'tsx', RUN, id], { cwd: ROOT, timeout: 600000,
    maxBuffer: 2 ** 26, env: { ...process.env, TALK_PLANT: mode } },
  (e, out) => {
    const line = /^PLANT (.*)$/m.exec(out ?? '')?.[1];
    done(line ? JSON.parse(line) : { ruled: 0, error: String(e) });
  }));

const ids = process.argv.slice(2);
const queue = [...ids];
const got = {};
await Promise.all(Array.from({ length: 2 }, async () => {
  while (queue.length) {
    const id = queue.shift();
    const mark = await run(id, 'mark');
  const same = await run(id, 'same');
  got[id] = `${verdictOf(mark, same)} [calls ${mark.calls ?? '?'}/${
    same.calls ?? '?'}]`;
  }
}));
for (const id of ids) console.log(`${id}: ${got[id].slice(0, 200)}`);
