// The walked card preview: the writer, the picture and the reader of one
// card, one remake after a refused first reading.
import { LIVE } from '../lib/website-order.mjs';
import 'tsx';
import fs from 'node:fs';
import path from 'node:path';
import { claudeAsk } from '../lib/claude-ask.mjs';
import { previewCard } from '../lib/card-preview-run.mjs';
import { briefOf, standInWriter, SYSTEM as WRITER }
  from '../lib/card-prompt-write.mjs';
import { screenIdsOf } from '../lib/card-preview.mjs';
import { ownOrder } from '../lib/cards-test-kit.mjs';
import { PNG } from '../lib/preview-testkit.mjs';
import { makeImage } from '../lib/preview-image.mjs';
import { onRecord } from '../lib/prompt-write.mjs';
import { withUsage } from '../lib/usage.mjs';

const card = { id: 'c1', headline: 'One name. A system.',
  lead: 'Choose your system.',
  firstScreen: 'Real company fleet and client home screens rise.',
  look: '#F4F6F8 on #10151C headline. Inter with IBM Plex Sans Arabic.',
  motion: 'Still.' };
const facts = { products: ['A - One', 'A - Two'], marks: ['Live'],
  actions: ['Start Two', 'Book a demo'], rivals: ['Salesforce'],
  footer: ['DET Licence No. 1633275', '\u00a9 2026 Q'] };
const LINES = [card.headline, card.lead, ...facts.products,
  ...facts.actions, ...facts.marks, ...facts.footer];
const SAME = ['client-home', 'company-fleet'].map((id) => ({ id,
  differences: [] }));

export const fix = () => ({ answers: [
  { has: WRITER, say: standInWriter({ prompting: 'write',
    brief: briefOf(card, facts, screenIdsOf(card, ownOrder())) }).text }],
draft: JSON.stringify({ faults: [], logo: { differences: [] },
  screens: SAME, lines: LINES }) });

export default async function preview({ root }) {
  const out = path.join(root, 'cards');
  const files = path.join(root, 'files');
  for (const f of ['client-home.png', 'company-fleet.png',
    'mubinflow-wordmark-paper.svg']) {
    fs.mkdirSync(files, { recursive: true });
    fs.writeFileSync(path.join(files, f), PNG);
  }
  fs.mkdirSync(out, { recursive: true });
  // our own order file, a copy, for the sector guides
  process.env.MF_ORDER_FILE = path.join(root, 'order.json');
  fs.copyFileSync(new URL(`../../${LIVE}/order.json`,
    import.meta.url), process.env.MF_ORDER_FILE);
  const d = { model: 'claude-sonnet-5-6', ask: claudeAsk,
    image: onRecord(out, (a) => makeImage(a, { rasterise: () => PNG })),
    rasterise: () => PNG };
  const row = await withUsage({ job: 'INT-walk', step: 'cards-preview',
    role: 'creative-director', service: 'website' },
  () => previewCard({ ...card, planId: 'call-1' }, { out, facts,
    order: { brand: { logo: { file: 'mubinflow-wordmark-paper.svg' } } },
    opts: { 'screens-dir': files, 'brand-dir': files,
      'job-number': 'INT-walk' } }, d));
  if (row.outcome !== 'passed') throw new Error(JSON.stringify(row));
}
