// Lettering ruled against: the designer is told the ruling and draws once
// more, and the drawing stands only where the judge then takes it.
import 'tsx';
import assert from 'node:assert/strict';
import test from 'node:test';
import './lib/logo-tsx.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { upSeats } from './lib/judge-talk.mjs';
import { options } from './lib/lettering-draw.mjs';
import { letterName } from './lib/lettering-pick.mjs';
import { TALK_FORM } from './lib/gen-loop-talk.mjs';

const ORDER = 'Cut the other letter.';
const [first, ...others] = options('inter', 'Zaytoon');
const [other] = others;

async function run(takes) {
  const talks = [];
  const tasks = [];
  let drawn = 0;
  const got = await letterName({ name: 'Zaytoon', face: 'inter', talks,
    ask: async (task) => {
      tasks.push(task);
      // once ruled on, another of the offered changes each time
      const ruledOnce = task.includes(ORDER);
      const next = ruledOnce ? others[drawn++ % others.length] : first;
      const choice = next.id;
      return JSON.stringify({ choice, why: 'the cut leans like a leaf' });
    },
    judge: async () => {
      const ok = takes && tasks.at(-1).includes(ORDER);
      return { ok, reasons: [ok ? 'it reads well' : 'weak'] };
    },
    up: upSeats(async (_, c) => (c.task.startsWith(TALK_FORM.rule)
      ? ruled(ORDER, false) : had('I have it.'))) });
  return { got, talk: talks.at(-1), tasks };
}

test('the designer is told the ruling and the judge takes it', async () => {
  const { got, talk, tasks } = await run(true);
  assert.equal(got.ok, true, got.faults?.join());
  assert.equal(got.change.letter, other.letter);
  assert.equal(tasks.filter((t) => t.includes(`ruled: ${ORDER}`)).length, 1);
  assert.ok(talk.acted);
  const last = talk.turns.findLast((t) => t.kind === 'confirm'
    && t.by === 'creative-director');
  assert.equal(last.text, 'it reads well');
});

// free work: the judge's no sends it back, and after two the manager is
// asked again for one more drawing (talk-ruling.mjs)
test('a ruled drawing the judge keeps refusing is not used', async () => {
  const { got, talk } = await run(false);
  assert.equal(got.ok, false);
  assert.equal(talk.acted, undefined);
  const tries = talk.turns.filter((t) => /^A try /.test(t.text)).length;
  assert.ok(tries >= 1 && tries <= 3, `${tries} tries`);
});
