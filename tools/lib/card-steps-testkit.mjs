// The card steps' recorded set-up for tests and the rehearsal (USD 0): a
// paid order marked for cards with a client logo, and stand-ins for the
// writers, the pictures, the reader and the expansion that count each
// call they are asked.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { cardFacts } from './card-preview.mjs';
import { standInWriter } from './card-prompt-write.mjs';
import { modelsOf } from './cards-command.mjs';
import { readerModel } from './card-preview-command.mjs';
import { standInAsk } from './cards-standin.mjs';
import { otherOrder } from './cards-test-kit.mjs';
import { PNG } from './preview-testkit.mjs';

/** An order's intake that says nothing: the steps must be able to read it. */
function intake(dir) {
  const file = path.join(dir, 'intake.json');
  fs.writeFileSync(file, '{}');
  return file;
}

/** A made-up paid order on the card path; returns its file. */
export function cardOrder(more = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'card-order-'));
  const base = otherOrder();
  const file = path.join(dir, 'order.json');
  // the recorded stand-in cards carry two products
  const brief = path.join(dir, 'client-brief.json');
  const body = JSON.parse(fs.readFileSync(base.records[0].files[0], 'utf8'));
  body.body.offerAndSalesProcess.heroStock.length = 2;
  fs.writeFileSync(brief, JSON.stringify(body));
  base.records = [{ artifact: 'client-brief', files: [brief] }];
  fs.writeFileSync(path.join(dir, 'acme.svg'), PNG);
  fs.writeFileSync(file, JSON.stringify({ ...base, conceptPath: 'cards',
    job: 'client', brandDir: dir, sector: 'software',
    // the stand-in reader takes every card for a software platform
    freshEyes: { sector: ['software', 'platform'], offer: ['platform',
      'systems'] }, orderVersion: 1,
    orderId: 'acme-clinics', signed: ['client-brief'],
    payments: [{ order: 'acme-clinics', paid: true }],
    intake: { file: intake(dir) }, ...more }));
  return file;
}

/** The stand-in seams. `failImageFor`: the index of the card the reader
 * always finds a fault in. `calls`: 'ask' and 'image' in order. */
export function standInDeps(file, o = {}) {
  const calls = [], expanded = [];
  const order = JSON.parse(fs.readFileSync(file, 'utf8'));
  const writers = standInAsk(order);
  const facts = cardFacts(order);
  const shownId = () => JSON.parse(fs.readFileSync(path.join(path.dirname(
    file), 'docs', 'concept-cards.json'), 'utf8')).shown;
  const reading = (q) => {
    const rec = JSON.parse(fs.readFileSync(path.join(path.dirname(file),
      'docs', 'concept-cards.json'), 'utf8'));
    const card = rec.kept.find((k) => k.id === q.card).filled;
    const bad = o.failImageFor !== undefined
      && shownId()[o.failImageFor] === q.card;
    return { costUsd: 0, text: JSON.stringify({ faults: bad
      ? ['garbled lettering'] : [], logo: { differences: [] },
    screens: (q.files ?? []).map((x) => /^screen-(.+)\.\w+$/.exec(x.name)?.[1])
      .filter(Boolean).map((id) => ({ id, differences: [] })),
    lines: [card.headline, card.lead,
      ...facts.products, ...facts.actions, ...facts.marks] }) };
  };
  const deps = { models: modelsOf(), readerModel: readerModel(),
    brandDir: path.dirname(file), jobsRoot: path.dirname(file),
    ask: async (q) => {
      if (q.prompting) return standInWriter(q);
      calls.push('ask');
      return q.card ? reading(q) : writers(q);
    },
    image: async () => {
      calls.push('image');
      return { png: PNG, costUsd: 0 };
    },
    // the author's own sentence on what a card record was built from
    seat: async ({ task }) => JSON.stringify(Object.fromEntries(
      [...task.matchAll(/^## (\S+@\d+)$/gm)]
        .map(([, at]) => [at, { words: `I built on what ${at} states.`,
          wrong: false }])
        .concat([['own', { wrong: false }]]))),
    expand: async ({ card, pick }) => {
      expanded.push(pick);
      return { concept: { ...card, id: pick, status: 'approved' },
        costUsd: 0, model: 'stand-in' };
    } };
  return { deps, calls, expanded };
}
