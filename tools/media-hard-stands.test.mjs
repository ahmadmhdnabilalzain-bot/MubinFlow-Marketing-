// A "stands" that lifts nothing: the yes still owed is asked once on a
// release; the row then names who makes the new piece and how it is handed
// in, and that new make closes it.
import 'tsx';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { mediaTalk } from './lib/media-talk.mjs';
import { had, lifting, ruled } from './lib/had-testkit.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { doorSeats } from './lib/talk-seats.mjs';

test('a hard stands: asked once more, the row says who, a make closes',
  async (t) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hard-'));
    t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
    const [media, order] = ['a.png', 'order.json']
      .map((n) => path.join(dir, n));
    fs.writeFileSync(media, 'take one');
    fs.writeFileSync(order, '{"jobNumber":"J1"}');
    let yes = false;
    const asked = [];
    const say = async (who, c) => {
      // the two seats of the "stands" are no side: the fault is a hard one
      const lift = lifting(c.task, 'defect');
      if (lift) return lift;
      asked.push(`${who}: ${c.task.slice(0, 40)}`);
      if (c.task.startsWith('Rule on')) return ruled('It stands.', true);
      if (/ruling/.test(c.task)) {
        return yes || who === 'film-editor' ? had('I have it.')
          : JSON.stringify({ confirmed: false, words: 'Say it again.' });
      }
      return '{"settled":false,"words":"Not yet."}';
    };
    const a = { out: path.join(dir, 'r.md'), job: 'J1', step: 's', order,
      role: 'creative-director', maker: 'film-editor', piece: 'p1',
      media: [media] };
    t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
    // each run comes once every seat's wait is over (6 h at most)
    const run = (verdict) => {
      t.mock.timers.tick(360 * 60_000);
      return mediaTalk({ a, say, text: `Judged.\nVerdict: ${verdict}`,
        returned: verdict !== 'pass' });
    };
    const rows = () => JSON.parse(fs.readFileSync(order, 'utf8')).approvals
      ?? [];
    let got;
    for (let i = 0; i < 6 && !got?.talk.ruler; i += 1) {
      fs.writeFileSync(media, `take ${i}`);
      got = await run('returned');
    }
    await run('returned');
    assert.notEqual(got.talk.state, 'confirmed');
    yes = true;
    await releaseRow(order, 'J1', { matter: rows()[0].matter,
      words: 'Ask again.', by: 'account-manager' },
    doorSeats(async () => say('', { task: 'ruling' })));
    const before = asked.length;
    got = await run('returned');
    assert.equal(got.talk.state, 'confirmed');
    // only the side that still owes its yes is asked: the maker's yes was
    // taken while the other was held, and is kept
    assert.deepEqual(asked.slice(before).map((x) => x.split(':')[0]),
      ['creative-director']);
    assert.ok(got.talk.turns.some((x) => x.kind === 'confirm'
      && x.by === 'film-editor'));
    assert.equal(rows().length, 1);
    assert.match(rows()[0].why, /film-editor makes/);
    assert.match(rows()[0].why, /Hand it in with: /);
    fs.writeFileSync(media, 'a new make');
    await run('pass');
    assert.deepEqual(rows(), []);
  });
