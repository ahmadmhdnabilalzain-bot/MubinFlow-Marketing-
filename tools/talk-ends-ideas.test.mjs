// The writer's same ideas again, after a ruling, are a counted try: forty
// runs leave the talk held with one row and the asking bounded.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import 'tsx';
import { openRows } from './lib/held-rows.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { TALK_FORM } from './lib/gen-loop-talk.mjs';
import { ideaChooser } from './lib/social-ideas-first.mjs';
import { fileTalks } from './lib/talk-seat.mjs';

const RUNS = 40;
const P = { buyer: { say: 'The owner of a UAE florist', source: 'test' },
  today: [{ say: 'Orders sit in a phone', source: 'test' }],
  cost: [{ say: 'A wedding date is missed', source: 'test' }],
  difference: [{ say: 'One book for orders', source: 'test' }] };
const SAME = { ideas: [1, 2, 3, 4].map((n) => ({ line: `line ${n}`,
  scene: `Scene ${n}`, contrast: 'two books', difference: P.difference[0].say,
  opens: { who: 'buyer', at: 'workplace' } })) };

test('the same ideas again: a counted try, one row, asking stops',
  async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ends-ideas-'));
    let asks = 0;
    const ask = async ({ task }) => {
      asks += 1;
      if (task.startsWith(TALK_FORM.rule) || task.includes('"stands"')) {
        return { text: ruled('Say the wedding date.', false) };
      }
      if (task.startsWith(TALK_FORM.have) || task.includes('"confirmed"')) {
        return { text: had('I have it.') };
      }
      if (!task.includes('<ideas>')) return { text: JSON.stringify(SAME) };
      return { text: '{"pick":0,"why":"None is about the date."}' };
    };
    const talks = () => fileTalks(path.join(dir, 'talks.json'));
    for (let n = 0; n < RUNS; n += 1) {
      await ideaChooser(ask)({ brief: { positioning: P }, piece: 'p1',
        door: (_s, _r, fn) => fn(), ...talks() }).catch(() => {});
    }
    const turns = talks().talks.flatMap((t) => t.turns);
    assert.ok(turns.some((x) => x.text === 'No new work came on the ruling.'),
      'the same ideas are a counted try');
    assert.equal(openRows(path.join(dir, 'order.json')).length, 1);
    assert.ok(asks < RUNS, `${asks} asks`);
  });
