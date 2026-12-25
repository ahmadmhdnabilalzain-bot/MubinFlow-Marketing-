// A second read opens a talk, and only a seat call ends one (LEDGER
// 5dg): the fresh read comes with its seat, and is refused without one.
import test from 'node:test';
import assert from 'node:assert/strict';
import { askSenior, secondRead } from './lib/second-read.mjs';
import { freshReadSeats } from './lib/second-read-wiring.mjs';

// with no seat nothing is confirmed, nothing is paid and it stops loudly
test('5dg: a fresh read with no seat to end its talk is refused',
  async () => {
    const paid = [];
    const written = [];
    const order = {};
    await assert.rejects(secondRead({ artifact: 'copy-deliverable',
      life: { signer: 'creative-director', prod: 'copywriter' },
      doc: { record: { body: {}, envelope: { version: 1 } } },
      base: { order }, reasons: [],
      deps: { secondRead: async (c) => paid.push(c),
        write: (...a) => written.push(a) } }),
    /no seat to end its talk/);
    assert.deepEqual([paid, written, order], [[], [], {}]);
  });

// the returned piece's talk is asked as `(talk, text)`: a `(task, channel)`
// seat would send neither the piece nor the talk's channel
test('5dg: the seat the fresh read comes with asks about the piece',
  async () => {
    const asked = [];
    const seats = freshReadSeats(async (c) => (asked.push(c), {
      text: '{"settled":true,"words":"I send it on."}', model: c.model,
      costUsd: 0 }));
    const got = await seats.talkAsk({ kind: 'confirm',
      seat: 'creative-director', asker: 'copywriter', question: 'Is it on?',
      decision: 'It is.', artifact: 'copy-deliverable' }, 'THE PIECE');
    assert.equal(seats.secondRead, askSenior);
    assert.equal(got.words, 'I send it on.');
    assert.equal(asked[0].channel, 'approval-consult');
    assert.match(asked[0].task, /THE PIECE/);
  });
