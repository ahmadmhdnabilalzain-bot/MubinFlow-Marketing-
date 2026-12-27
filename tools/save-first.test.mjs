// Right after a paid send, the first write is the job's id, or the finished
// answer where there is none: the usage lines come after it. So at most the
// two writes of that one save can leave a send unknown.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';

const RUN = new URL('./lib/save-first-run.mjs', import.meta.url).pathname;
// `image` is the card's and the website's picture
const KINDS = ['logo', 'image', 'picture', 'film-direct',
  'speech'];
const SAVED = /[/\\]\.?paid-jobs[/\\]/;

/** For each send of the log, the writes made before its save. */
function between(log) {
  const lines = fs.readFileSync(log, 'utf8').split('\n').filter(Boolean);
  return lines.flatMap((line, i) => {
    if (line !== 'SEND') return [];
    const rest = lines.slice(i + 1);
    const saved = rest.findIndex((l) => SAVED.test(l));
    return [rest.slice(0, saved < 0 ? rest.length : saved)];
  });
}

for (const kind of KINDS) {
  test(`${kind}: the save is the first write after its send`, () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'save-first-'));
    try {
      const out = execFileSync(process.execPath, ['--import', 'tsx', RUN,
        kind, root], { encoding: 'utf8' });
      const got = JSON.parse(/@@(.*)/.exec(out)[1]);
      assert.equal(got.ok, true, got.why);
      const sends = between(path.join(root, 'writes.log'));
      assert.ok(sends.length > 0, 'nothing was sent');
      assert.deepEqual(sends.filter((w) => w.length), []);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });
}
