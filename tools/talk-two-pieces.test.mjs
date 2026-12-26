// Two pieces of one order: piece A is left with its talk open, then piece B
// runs. B must get a talk of its own and A's talk must stay A's. Real
// roads, stand-in seats, USD 0.
import './lib/ts-load.mjs';
import './lib/open-hold-for-tests.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { withActions } from './lib/actions.mjs';
import { had } from './lib/had-testkit.mjs';
import { mediaTalk, returnedBy } from './lib/media-talk.mjs';
import { openTalkWorld } from './lib/open-talk-testkit.mjs';
import { makerWords } from './talk-probes/version-kit.mjs';

test('open-talk: piece B does not take up piece A\'s talk', async () => {
  let dies = true;
  const seats = (c) => {
    const mine = c.task.includes('PIECE-A: write') ? 'A' : 'B';
    if (c.agent === 'web-developer') {
      return c.task.includes('"confirmed"') ? had('I have it.')
        : 'ANSWER-FOR-A';
    }
    if (c.agent !== 'copywriter') return 'ok';
    if (!c.task.includes('## Your talks')) {
      return mine === 'B' ? 'work for piece B' : JSON.stringify({ ask:
        { to: 'web-developer', question: 'How long for A?' } });
    }
    if (dies) throw new Error('the run dies here');
    return c.task.includes('has answered') ? 'SETTLED: done.\nwork' : 'work';
  };
  const w = openTalkWorld();
  const piece = (id) => withActions({ pieceId: id },
    () => w.run(seats, 'web-copy', `PIECE-${id}: write it.`));
  await assert.rejects(piece('A'), /dies/);
  dies = false;
  const before = w.seen.length;
  await piece('B');
  assert.ok(!w.seen.slice(before).some((c) => c.task.includes('for A?')),
    'piece B was given piece A\'s talk');
});

test('media-review: piece B\'s verdict is not spoken on piece A\'s talk',
  async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'two-'));
    const order = path.join(dir, 'order.json');
    fs.writeFileSync(order, '{"jobNumber":"J1"}');
    const run = async (n, verdict) => {
      const file = path.join(dir, `${n}.png`);
      fs.writeFileSync(file, n);
      const text = `Read ${n}.\nVerdict: ${verdict}`;
      return mediaTalk({ a: { role: 'creative-director',
        maker: 'film-editor', job: 'J1', order, step: 'pictures', piece: n,
        media: [file], out: path.join(dir, `review-${n}.md`) }, text,
      returned: returnedBy(text),
      say: async (who, c) => makerWords(c.task) });
    };
    const a = await run('PIECE-A', 'returned');
    assert.notEqual(a.talk.state, 'confirmed', 'A has no open talk');
    const b = await run('PIECE-B', 'pass');
    assert.ok(!String(b.talk?.turns.map((t) => t.text).join(' '))
      .includes('PIECE-A'), 'piece B\'s talk is piece A\'s');
  });
