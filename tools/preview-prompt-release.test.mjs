// The council path's concept preview shares the card's gate: a prompt
// refused twice holds the concept with nothing bought; a go-on has the
// writer asked anew with the refusal and the words, once. Stand-ins only.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import 'tsx';
import { run } from './lib/concept-flow-kit.mjs';
import { filed } from './lib/preview-flowkit.mjs';
import { PNG, verdict } from './lib/preview-testkit.mjs';
import { standInReading } from './lib/prompt-write.mjs';
import { openRows } from './lib/held-rows.mjs';
import { releaseRow } from './lib/talk-release.mjs';

/** The first concept's writer answers with a claim no prompt may make
 * while `bad.on`. `n` counts its writings and every picture. */
async function preview(name) {
  const f = await filed(name);
  const { headline } = f.kept.find((c) => c.id === f.ids[0]);
  const bad = { on: true }, n = { images: 0, writes: [] };
  let writer = 0;
  const make = () => run('make', f.w.file, 'concept-preview', { ...f.w.o,
    model: 'claude-sonnet-5-5', 'screens-dir': f.shots }, {
    ask: async (q) => {
      if (q.review) return standInReading(q);
      const hex = /Palette hex values to name: (.*)/.exec(q.task)?.[1];
      const mine = q.task.includes(headline);
      if (mine) n.writes.push(q.task);
      return { text: `A 16:9 desktop shot ${writer += 1}, header and hero,`
        + ` with a language switch EN / AR and a hero in ${hex}.${mine
          && bad.on ? ' A badge reading certified.' : ''}`, costUsd: 0,
      callId: `writer-${writer}` };
    },
    talkAsk: async () => ({ text: '{"confirmed":true,"words":"Yes."}',
      costUsd: 0 }),
    image: async () => {
      n.images += 1;
      return { png: PNG, costUsd: 0 };
    },
    floorGate: async (a) => {
      fs.writeFileSync(`${a.out}.answers.txt`, 'The picture, as read.');
      return { ...verdict('pass', a.round), jobNumber: a.job };
    }, wordmark: f.wordmark });
  const job = f.w.o['job-number'];
  const rows = () => openRows(f.w.file, job)
    .filter((r) => r.matter.includes(f.ids[0]));
  const goOn = (words) => releaseRow(f.w.file, job,
    { matter: rows()[0].matter, words, by: 'account-manager' });
  return { f, n, bad, make, rows, goOn };
}

test('refused twice, then a go-on: asked anew, one picture', async () => {
  const p = await preview('release-prompt');
  await p.make();
  const before = p.n.images, asked = p.n.writes.length;
  assert.equal(p.rows().length, 1, JSON.stringify(p.rows()));
  p.bad.on = false;
  await p.goOn('Set the cup larger.');
  await p.make();
  await p.make();
  assert.equal(p.n.writes.length, asked + 1);
  assert.match(p.n.writes.at(-1), /Set the cup larger\./);
  assert.match(p.n.writes.at(-1), /after this refusal: .*compliance/);
  assert.equal(p.n.images, before + 1);
  assert.equal(p.rows().length, 0);
});

test('refused again: held, one row, and not asked on its own', async () => {
  const p = await preview('release-prompt-again');
  await p.make();
  const before = p.n.images, asked = p.n.writes.length;
  await p.goOn('Larger.');
  await p.make();
  const once = p.n.writes.length;
  assert.equal(once, asked + 2);
  await p.make();
  assert.equal(p.n.writes.length, once);
  assert.equal(p.n.images, before);
  assert.equal(p.rows().length, 1, JSON.stringify(p.rows()));
});

const takesGate = (file) => /delete \w+(\.paid)?\.gate\b/.test(
  fs.readFileSync(file, 'utf8'));

test('the ledger keeps the release until it buys or is refused', () => {
  const lib = new URL('./lib/', import.meta.url);
  // only the gate's own file may take a release or lift a refusal
  const takes = fs.readdirSync(lib).filter((x) => x.endsWith('.mjs')
    && x !== 'paid-pictures.mjs' && takesGate(new URL(x, lib)));
  // the pattern still finds the gate's own file
  assert.ok(takesGate(new URL('paid-pictures.mjs', lib)));
  assert.deepEqual(takes, []);
});
