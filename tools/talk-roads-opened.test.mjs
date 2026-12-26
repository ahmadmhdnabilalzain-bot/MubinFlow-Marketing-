// Every talk a tools file opens is on a road or in the list with none: by
// its source, so a new opener that nobody listed fails here.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

const HERE = import.meta.dirname;
const read = (f) => JSON.parse(fs.readFileSync(path.join(HERE, '..', f),
  'utf8'));
const { roads, noRoad } = read('org/talk-roads.json');
const channels = read('org/talk-channels.json').channels.map((c) => c.id);
const SKIP = /(testkit|standin|cases|fixture|\.test)/;

/** An opener of a package: a tool that calls it opens its channel. */
const PACKAGE = { marketingFloorJudge: 'floor-judge',
  marketingFloorTalk: 'floor-judge', marketingBuildTalk: 'build-review',
  marketingArabicApproved: 'arabic-approve' };

/** channel -> the tools files that open it. */
function opened() {
  const found = new Map();
  for (const dir of ['', 'lib']) {
    for (const name of fs.readdirSync(path.join(HERE, dir))) {
      if (!name.endsWith('.mjs') || SKIP.test(name)) continue;
      const text = fs.readFileSync(path.join(HERE, dir, name), 'utf8')
        .replace(/^\s*(\/\/|\/?\*).*$/gm, '');
      const named = [...text.matchAll(/channel:\s*['"]([a-z-]+)['"]/g)]
        .map((m) => m[1]);
      const called = Object.entries(PACKAGE)
        .filter(([fn]) => new RegExp(`\\b${fn}\\(`).test(text))
        .map(([, id]) => id);
      for (const id of [...named, ...called]) {
        if (!channels.includes(id)) continue;
        found.set(id, [...found.get(id) ?? [], path.join(dir, name)]);
      }
    }
  }
  return found;
}

test('a channel a tools file opens is on a road, or says why none', () => {
  const got = opened();
  for (const id of ['arabic-approve', 'build-review', 'floor-judge',
    'hand-over']) {
    assert.ok(got.has(id), `${id}: the scan no longer sees its opener`);
  }
  const lost = [...got].filter(([id]) => !roads[id] && !noRoad[id])
    .map(([id, files]) => `${id} (${files.join(', ')})`);
  assert.deepEqual(lost, []);
});
