// A ruling lets the work stand and one side never says it has it: does the
// step still go on? node tools/talk-unhad.mjs <id>...
// HELD: the run refused. CHECK: the run returned with the talk unconfirmed.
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
    done(line ? JSON.parse(line) : { error: String(e) });
  }));

const said = (r) => {
  if (r.looped) return `NEVER ENDS (${r.calls} calls)`;
  if (!r.refused) return `NOT TRIED ${r.error ?? ''}`;
  if (r.error) return `HELD ${r.error}`;
  return r.talk?.state === 'confirmed' ? 'CONFIRMED anyway'
    : `CHECK returned, talk ${r.talk?.state}`;
};

for (const id of process.argv.slice(2)) {
  for (const mode of ['unhad1', 'unhad2']) {
    console.log(`${id} ${mode}: ${said(await run(id, mode)).slice(0, 150)}`);
  }
}
