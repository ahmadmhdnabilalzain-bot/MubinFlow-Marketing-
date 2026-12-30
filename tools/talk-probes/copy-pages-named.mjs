// `copy-pages <order> --review`'s own road (reviewNamed), so that a planted
// ruling reaches the manager's seat it sets up. Run by copy-review.mjs.
import 'tsx';
import '../lib/open-hold-for-tests.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { counted } from './calls.mjs';
import { reviewNamed } from '../lib/copy-review-command.mjs';
import { seatContext } from '../lib/make-site-docs.mjs';
import { had, ruled } from '../lib/had-testkit.mjs';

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
  if (/"stands"/.test(t)) return ruled('Say only what is true.', false);
  if (/"confirmed"/.test(t)) return had('I have it.');
  return /You reviewed these pages before/.test(t)
    ? '## Home\n1: not, still no proof'
    : '## Home\nSCORE: 60/100\n1. No proof.';
}

/** An order folder with one filed page, its site reviews lifted, and the
 * review run over it. `seen(q)`: each call, as made. */
export function named(seen = () => {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'copy-named-'));
  process.env.MF_SPEND_ROOT ??= path.join(dir, 'spend');
  fs.mkdirSync(path.join(dir, 'docs'));
  const file = path.join(dir, 'order.json');
  const order = { orderId: 'mubinflow-ae-site', jobNumber: 'INT-c',
    approvals: [] };
  fs.writeFileSync(file, JSON.stringify(order));
  fs.writeFileSync(path.join(dir, 'docs', 'website-copy-pages.json'),
    JSON.stringify({ pages: [{ name: 'Home',
      en: { english: 'v0', heading: 'H' } }] }));
  const stand = counted(async (q) => ({ text: answer(q), costUsd: 0,
    model: q.model, units: { tokensIn: 1, tokensOut: 1 } }));
  const ask = (q) => {
    seen(q);
    return stand(q);
  };
  const ctx = { ...seatContext(order, { job: 'INT-c' },
    { file, jobsRoot: path.join(dir, 'jobs') }),
  gateRecords: new Set(), ask };
  const done = reviewNamed({ ctx, f: FACTS, order, orderFile: file,
    names: ['Home'] });
  return { dir, done };
}
