// `copy-pages <order> --review` reaches the manager's seat: after three
// noes the manager rules, both say they have it, and the writer is handed
// the ruling in the manager's words. Seats are stand-ins; nothing is paid.
import './lib/open-hold-for-tests.mjs';
import 'tsx';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { reviewNamed } from './lib/copy-review-command.mjs';
import { seatContext } from './lib/make-site-docs.mjs';

const RULING = 'Say only what is true.';
const PAGE = JSON.stringify({ heading: 'Signed drawings',
  english: ['## Drawings you can sign', 'Every drawing is signed by the '
    + 'person who drew it. You see who signed, and when.',
  '## One place for them', 'The team opens the same drawing. Nobody works '
    + 'from an old copy.'].join('\n\n'),
  ctaLabel: 'Book a demo', titleEn: 'Signed drawings',
  descriptionEn: 'Every drawing is signed.' });
const FACTS = { pages: ['Home'], live: [], products: [], languages: ['en'],
  concept: { headline: { en: 'Signed drawings', ar: 'رسومات موقعة' } } };

function answer(q) {
  const t = `${q.system ?? ''}\n${q.task ?? ''}`;
  if (q.channel !== 'copy-review') return PAGE;
  if (/"stands"/.test(t)) {
    return JSON.stringify({ stands: false, words: RULING });
  }
  if (/"confirmed"/.test(t)) {
    return JSON.stringify({ confirmed: true, words: 'I have it.' });
  }
  return /You reviewed these pages before/.test(t)
    ? '## Home\n1: not, still no proof'
    : '## Home\nSCORE: 60/100\n1. No proof.';
}

test('copy-pages --review: the manager rules and the writer has it',
  async (t) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'copy-ruled-'));
    t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
    process.env.MF_SPEND_ROOT = path.join(dir, 'spend');
    fs.mkdirSync(path.join(dir, 'docs'));
    const file = path.join(dir, 'order.json');
    // an order whose site reviews the owner has lifted (org/gen-loop.json)
    const order = { orderId: 'mubinflow-ae-site', jobNumber: 'INT-c',
      approvals: [] };
    fs.writeFileSync(file, JSON.stringify(order));
    fs.writeFileSync(path.join(dir, 'docs', 'website-copy-pages.json'),
      JSON.stringify({ pages: [{ name: 'Home',
        en: { english: 'v0', heading: 'H' } }] }));
    const asked = [];
    const ctx = { ...seatContext(order, { job: 'INT-c' },
      { file, jobsRoot: path.join(dir, 'jobs') }),
    gateRecords: new Set(),
    ask: async (q) => {
      asked.push(q);
      return { text: answer(q), costUsd: 0, model: q.model,
        units: { tokensIn: 1, tokensOut: 1 } };
    } };
    await reviewNamed({ ctx, f: FACTS, order, orderFile: file,
      names: ['Home'] });
    const talk = JSON.parse(fs.readFileSync(path.join(dir, 'docs',
      'website-copy-pages-review.json'), 'utf8')).talks[0];
    assert.equal(talk.ruler, 'managing-director');
    assert.equal(talk.stands, false);
    const ruled = asked.findIndex((q) => /"stands"/.test(q.task));
    assert.ok(ruled > 0, 'the manager was not asked');
    assert.ok(asked.slice(ruled).some((q) => q.channel !== 'copy-review'
      && `${q.system}${q.task}`.includes(RULING)),
    'the writer was not handed the ruling');
  });
