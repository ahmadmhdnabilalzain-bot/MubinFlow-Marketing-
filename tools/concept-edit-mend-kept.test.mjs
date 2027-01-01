// An edit reworked on a ruling stays reworked: where the director's reading
// of it is not answered, the next run shows the director the same five, and
// the editor is not asked to rework them a second time. The same where the
// run is killed as the reading is asked.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { run } from './talk-probes/concept-edit.mjs';
import { onDisk } from './talk-probes/shelf.mjs';
import { killer } from './lib/killed-testkit.mjs';

for (const how of ['silent', 'killed']) {
  test(`a reworked edit waits for its reading: ${how}`,
    (t) => reworked(t, how));
}

async function reworked(t, how) {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  let edits = 0;
  let ruled = false;
  let readings = 0;
  let kill;
  const over = ({ task, text }) => {
    if (kill.dead()) kill.die();
    if (task.startsWith('Rule on this talk')) ruled = true;
    // every edit asked for carries its number on the five
    if (text.includes('"narrowWhy":"a list"')) {
      edits += 1;
      return text.replaceAll('"a list"', `"edit ${edits}"`);
    }
    if (ruled && task.startsWith('Confirm or not.')) {
      readings += 1;
      if (readings === 1 && how === 'killed') kill.die();
      if (readings === 1) return '';
      return JSON.stringify({ settled: true, words: 'taken' });
    }
    return null;
  };
  const held = { talks: onDisk([]) };
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'edit-mend-'));
  kill = killer(root, [held.talks]);
  const once = () => run(() => false, held, root, over);
  await once().catch(() => {});
  const asked = edits;
  assert.equal(readings, 1, 'the ruled edit was handed to be read');
  if (how === 'killed') kill.revive();
  t.mock.timers.tick(10 * 60_000);
  const got = await once();
  assert.equal(edits, asked, 'nothing is edited a second time');
  assert.ok(got.ok, JSON.stringify(got).slice(0, 300));
  assert.deepEqual([...new Set(got.directions.map((d) => d.narrowWhy))],
    [`edit ${asked}`], 'the reworked edit is what goes on');
}
