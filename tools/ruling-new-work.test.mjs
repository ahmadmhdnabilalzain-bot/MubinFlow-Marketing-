// A ruling counts as acted on only when new work came (LEDGER 5df): a
// maker who refuses or returns the same work holds the order, and no
// record says "applied". Seats are stand-ins; nothing is paid.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { generate } from './lib/gen-loop.mjs';
import { chatAsk } from './lib/gen-loop-chat.mjs';
import { writerGate } from './lib/arabic-talk.mjs';
import { websiteCopy } from './lib/site-copy-doc.mjs';
import { config, fakeModel, fakeRender, job }
  from './lib/gen-loop-testkit.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { AR, FACTS, ORDER, ctxOf } from './lib/site-testkit.mjs';

const dir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'new-work-'));
const never = () => JSON.stringify({ settled: false, words: 'Still.' });
const HOLDS = /ruled and not acted on/;
const clean = (talks) => !JSON.stringify(talks)
  .includes('ruling was applied');

test('loop review: the same text after a ruling holds', async () => {
  const saved = [];
  const model = fakeModel({ confirm: never,
    rule: () => ruled('Cut it shorter.', false),
    adjust: () => JSON.stringify({ outcomes: [{ index: 0,
      status: 'applied' }], text: 'draft v1' }) });
  await assert.rejects(generate(job(), { config: config(false),
    render: fakeRender(), model, part: { had: null, done: () => {},
      job: 'J-test', rows: fs.mkdtempSync(path.join(os.tmpdir(), 'rn-')),
      save: (p) => saved.push(structuredClone(p.record.talks)) } }), HOLDS);
  assert.ok(clean(saved.at(-1)));
});

test('chat reply: the same reply after a ruling is not sent', async () => {
  const points = JSON.stringify({ adjustments: [{ what: 'shorter',
    where: 'all', rule: 'support/bar' }], checked: [] });
  const records = [];
  const ask = async (a) => {
    let text = 'the answer';
    if (a.system?.startsWith('Confirm or not')) text = never();
    else if (a.system?.startsWith('Review this')) text = points;
    else if (a.system?.startsWith('Rule on')) {
      text = ruled('Say it shorter.', false);
    } else if (a.system?.includes('you have this ruling')) {
      text = had('I have it.');
    }
    return { text, costUsd: 0, model: a.model };
  };
  const usage = { client: 'C-0001',
    root: fs.mkdtempSync(path.join(os.tmpdir(), 'chat-')) };
  await assert.rejects(chatAsk(ask, { services: ['support'], ask, usage,
    config: config(false), onRecord: (r) => records.push(r),
  })({ task: 'a question' }), HOLDS);
});

test('arabic gate: a writer whose rewrite changes nothing holds',
  async () => {
    const sent = [{ id: 'a', en: 'Send', ar: 'أرسل' }];
    const gate = async () => ({ approved: false, heldBecause: 'stiff',
      lines: [{ id: 'a', ar: 'أرسل' }] });
    const say = async (role, move) => ({
      read: JSON.stringify({ settled: false, words: 'Not mine.',
        open: [{ id: 'a', why: 'say it warmly' }] }),
      mend: JSON.stringify({ lines: [{ id: 'a', ar: 'أرسل' }] }),
      rule: ruled('Say it warmly.', false),
      have: had('I have it.'),
    })[move];
    const run = writerGate(gate, () => ({ dir: dir(), say, piece: 'p' }));
    await assert.rejects(run(sent), HOLDS);
  });

test('site Arabic: the same line after a ruling holds', async () => {
  const at = dir();
  const ctx = ctxOf(at);
  const plain = ctx.seat;
  let line;
  ctx.seat = async (spec) => {
    if (spec.step.startsWith('arabic-talk-confirm')) {
      return JSON.stringify({ settled: false, words: 'It says less.',
        open: [{ id: 'contactForm.send.ar', why: 'say it is the ask' }] });
    }
    if (spec.step.startsWith('arabic-talk-mend')) {
      return JSON.stringify({ lines: [{ id: 'contactForm.send.ar',
        ar: line }] });
    }
    if (spec.step.startsWith('arabic-talk-rule')) {
      return ruled('Say it is the request.', false);
    }
    if (spec.step.startsWith('arabic-talk-')) return had('I have it.');
    return plain(spec);
  };
  line = AR;
  await assert.rejects(websiteCopy(ORDER, FACTS, ctx), HOLDS);
});
