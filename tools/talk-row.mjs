// One or more rows of the planted-ruling test, for the author of a talk:
//   node tools/talk-row.mjs <id>...
// <id> is a channel of org/talk-channels.json or a ruled-* case under
// tools/talk-probes. The stand-ins need the hook in calls.mjs.
import { execFile } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const RUN = path.join(ROOT, 'tools/talk-probes/plant-run.mjs');

const run = (id, mode) => new Promise((done) => execFile(process.execPath,
  ['--import', 'tsx', RUN, id], { cwd: ROOT, timeout: 600000,
    maxBuffer: 2 ** 26, env: { ...process.env, TALK_PLANT: mode } },
  (e, out) => {
    const line = /^PLANT (.*)$/m.exec(out ?? '')?.[1];
    done(line ? JSON.parse(line) : { ruled: 0, error: String(e) });
  }));

/** `mark`: the ruling is turned against the work; `same`: and the maker
 * changes nothing. */
export function verdictOf(mark, same) {
  if (!mark.ruled) {
    return `NO RULING (the probe cannot rule) ${mark.error ?? ''}`;
  }
  if (!mark.reached) {
    return mark.talk?.acted ? 'FAIL acted, maker never given the ruling'
      : `NOT PROVEN held, maker never given the ruling ${mark.error ?? ''}`;
  }
  return same.talk?.acted ? 'FAIL acted though the maker changed nothing'
    : 'PASS';
}

const ids = process.argv.slice(2);
const queue = [...ids];
const got = {};
await Promise.all(Array.from({ length: 2 }, async () => {
  while (queue.length) {
    const id = queue.shift();
    got[id] = verdictOf(await run(id, 'mark'), await run(id, 'same'));
  }
}));
for (const id of ids) console.log(`${id}: ${got[id].slice(0, 200)}`);
