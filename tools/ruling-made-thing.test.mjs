// A ruling on a made thing: both makes are bought, so nothing is remade.
// The ruler is told so, and no words are filed as the maker's new work.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generate } from './lib/gen-loop.mjs';
import { config, fakeModel, job } from './lib/gen-loop-testkit.mjs';
import { openGate } from './lib/pre-make.mjs';
import { ruled } from './lib/had-testkit.mjs';

const judged = (c) => c.task.includes('--- the made thing ---');
const review = (c) => JSON.stringify({ adjustments: judged(c)
  ? [{ what: 'the handle is bent', where: 'left', rule: 'bar' }] : [],
checked: c.segments.map((s) => ({ segment: s.id, reason: 'read' })) });

test('a ruling against a made thing refuses it and asks no rework',
  async () => {
  let asked = '';
  let filed;
  let makes = 0;
  const made = generate(job({ kind: 'picture', madeBy: 'gateway',
    premakeConfig: openGate() }), { config: config(false),
    model: fakeModel({ review,
      confirm: () => '{"settled":false,"words":"Still bent."}',
      adjust: () => JSON.stringify({ outcomes: [{ index: 0,
        status: 'applied', reason: 'straightened' }], text: 'draft v2' }),
      rule: (c) => {
        asked = JSON.stringify(c);
        return ruled('It is not used.', false);
      } }),
    part: { save: (p) => { filed = p.record; }, done: () => {} },
    render: async () => {
      makes += 1;
      return { content: 'made', model: 'm',
        files: [{ name: 'x.png', bytes: Buffer.from('x') }] };
    } });
  await assert.rejects(made, /still faulty/);
  assert.match(asked, /no further make is bought/);
  assert.equal(makes, 2);
  const talk = filed.talks[0];
  const after = talk.turns.slice(talk.turns
    .findIndex((x) => x.kind === 'ruling') + 1);
  assert.deepEqual(after.filter((x) => x.kind === 'answer'), []);
  });
