// A card picture's send was lost and the manager said go on: the run after
// it is killed at each write in turn, then clean runs follow. One yes is
// at most one send; the step is filed with no row, or held on one row.
// In parts, one test file each, so that every file ends within its limit.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';

const RUN = new URL('./lost-cut-run.mjs', import.meta.url).pathname;
// five cards are five sends, and the one lost
const FIRST = 5;
const AT_ONCE = Math.max(2, Math.floor(os.availableParallelism() / 2));

const run = (root, mode, at = 0) => new Promise((done, fail) => {
  const p = spawn(process.execPath, ['--import', 'tsx', RUN, root, mode,
    String(at)], { stdio: ['ignore', 'pipe', 'pipe'] });
  let out = '';
  p.stdout.on('data', (d) => (out += d));
  p.stderr.on('data', (d) => (out += d));
  p.on('error', fail);
  p.on('close', (_code, signal) => {
    const line = out.split('\n').find((l) => l.startsWith('@@'));
    if (signal === 'SIGKILL') return done({ killed: true });
    if (!line) return fail(new Error(`no answer:\n${out.slice(-2000)}`));
    return done(JSON.parse(line.slice(2)));
  });
});

/** One held order, saved aside; `again` puts it back as it stood. */
async function held() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'lost-cut-'));
  const got = await run(root, 'set');
  assert.equal(got.rows, 1, JSON.stringify(got));
  assert.equal(got.sends, FIRST);
  const saved = `${root}.saved`;
  fs.cpSync(root, saved, { recursive: true });
  const again = () => {
    fs.rmSync(root, { recursive: true, force: true });
    fs.cpSync(saved, root, { recursive: true });
  };
  const gone = () => [root, saved].forEach((d) =>
    fs.rmSync(d, { recursive: true, force: true }));
  return { root, again, gone };
}

async function fault(world, at) {
  world.again();
  const cut = await run(world.root, 'go', at);
  await run(world.root, 'run');
  const end = await run(world.root, 'run');
  const where = `${at}: ${cut.killed ? 'killed' : 'ran'}, ${end.sends} `
    + `sends, ${end.rows} rows, filed ${end.filed}`;
  if (end.sends > FIRST + 1) return `${where}; two sends for one yes`;
  if (end.filed) {
    return end.rows || end.sends !== FIRST + 1 ? where : '';
  }
  return end.rows === 1 ? '' : `${where}; ${end.why}`;
}

/** The kill at every write `at` with `at % of === part`. */
export function cutCases(part, of) {
  test(`cards: one go-on, a kill at each write, part ${part + 1} of ${of}`,
    async () => {
      const worlds = await Promise.all(Array.from({ length: AT_ONCE },
        held));
      const clean = await run(worlds[0].root, 'go');
      assert.equal(clean.filed, true, JSON.stringify(clean));
      assert.equal(clean.sends, FIRST + 1);
      assert.ok(clean.writes > 5);
      const bad = [];
      const writes = Array.from({ length: clean.writes }, (_, i) => i + 1)
        .filter((at) => at % of === part);
      await Promise.all(worlds.map(async (world) => {
        while (writes.length) {
          const why = await fault(world, writes.shift());
          if (why) bad.push(why);
        }
      }));
      worlds.forEach((w) => w.gone());
      assert.deepEqual(bad, [], `${clean.writes} writes`);
    });
}
