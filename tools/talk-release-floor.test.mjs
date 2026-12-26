// A floor piece whose asking dies midway keeps its row: the talk is no
// longer held, yet nobody has answered, so the alarm's way back stays.
import 'tsx';
import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';
import { holdRuled } from './lib/floor-hold.mjs';
import { heldTalk, world, WORDS } from './lib/held-testkit.mjs';
import { openRows } from './lib/held-rows.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { talkShelf } from './lib/talk-shelf.mjs';
import { held, reopen } from './lib/talk-ruling.mjs';
import { keepJson } from './lib/talks.mjs';

test('the asking was cut off midway: the next release keeps the row',
  async () => {
    const w = world({});
    const out = path.join(w.jobs, 'WL-15', 'floor', 'logo.verdict.json');
    keepJson(out, { jobNumber: 'WL-15', talk: { id: 'floor:logo' },
      orderFile: w.order });
    const shelf = talkShelf(path.dirname(out));
    shelf.put(await heldTalk('floor:logo'));
    holdRuled({ out, job: 'WL-15', kind: 'logo', subject: 'the mark' },
      { id: 'floor:logo' });
    const rows = () => openRows(w.order, 'WL-15').map((r) => r.matter);
    const [matter] = rows();
    assert.ok(matter, 'the floor filed its row');
    // a run that died after freeing the talk, before any word came
    shelf.put(reopen(shelf.get('floor:logo'), WORDS, 'account-manager'));
    assert.ok(!held(shelf.get('floor:logo')), 'freed, not yet asked');
    await releaseRow(w.order, 'WL-15',
      { matter, words: WORDS, by: 'account-manager' });
    assert.deepEqual(rows(), [matter]);
  });
