// A made-up order whose site copy waits for the client, with the brief
// and the brand sheet signed by our seats: the documents built by the
// real builders with stand-in seats, filed signed off in the order's own
// product store. No model call, USD 0.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { websiteBrief } from '../lib/site-brief-doc.mjs';
import { arabicSheet } from '../lib/site-sheet-doc.mjs';
import { websiteCopy } from '../lib/site-copy-doc.mjs';
import { openMakeHost } from '../lib/make-host.mjs';
import { SIGNER } from '../lib/site-doc-frame.mjs';
import { SITE_APPROVED } from '../lib/site-approval.mjs';
import { ARABIC_SETTLED, formSaid }
  from '../lib/site-testkit.mjs';
import { createCited } from
  '../../packages/marketing/tests/marketing/services/inputs-kit.ts';

const AR = 'حدّثنا عن نشاطك التجاري';
const words = (w, n) => Array(n).fill(w).join(' ');
const page = (h1, block) => `# ${h1}\n\n${block}\n\n## ${h1} part`
  + `\n\n${block}\n\n## ${h1} more\n\n${block}`;
const EN = `Cakes made for your event. ${words('cake', 42)}`;
const FACTS = { client: 'Demo Bakery', sector: 'food-drink',
  pages: ['Home', 'Contact'], live: ['Demo Box'], notLive: [],
  offer: null, offerWords: 'Custom cakes for events in Dubai.',
  action: 'Send the form', tools: 'One contact form.', launch: '',
  licence: '', contact: 'A person', forbidden: [], lead: '', metric: '',
  concept: { id: 'card-1', headline: { en: 'Cakes worth the table',
    ar: '' }, message: 'Cakes made for your event.',
    centralIdea: 'The table.', layout: ['Hero', 'Gallery'] } };

const seat = async ({ step, task }) => {
  if (step === 'arabic-talk-confirm') return ARABIC_SETTLED;
  if (step === 'headline-ar') return JSON.stringify({ arabic: AR });
  if (step === 'contact-form-ar') return formSaid(task);
  const home = task.startsWith('Page "Home"');
  if (step.endsWith('-ar')) return JSON.stringify({
    arabic: page(home ? AR : 'اتصل', words('كعك', 45)), gloss: 'Cakes',
    ctaLabelAr: AR, titleAr: AR, descriptionAr: AR });
  const heading = home ? 'Cakes worth the table' : 'Contact';
  return JSON.stringify({ heading, english: page(heading, EN),
    ctaLabel: 'Ask us', titleEn: 'Demo', descriptionEn: 'Demo page.' });
};

export const WORD = 'confirm';

/** <dir>/<client>/order.json with the copy waiting. */
export async function approvalOrder(client = 'demo-bakery') {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'approve-'));
  const home = path.join(dir, client);
  fs.mkdirSync(path.join(home, 'docs'), { recursive: true });
  const file = path.join(home, 'order.json');
  const intake = path.join(home, 'intake.json');
  fs.writeFileSync(intake, JSON.stringify({ floor: {
    language: { value: 'English and Arabic' } } }));
  const order = { client, orderId: `${client}-site`, records: [],
    payments: [], signed: ['measurement-plan'], awaiting: [],
    names: { en: 'Demo Bakery', ar: '' },
    intake: { kind: 'chat', file: intake },
    // the client's yes to the brief the documents are built on
    briefYes: { by: 'Demo Bakery', at: '2026-12-20T09:00:00.000Z',
      version: 1 } };
  const ctx = { cacheDir: path.join(home, 'cache'), seat,
    pageGate: async (lines) => ({ approved: true, lines }) };
  const built = [await websiteBrief(order, FACTS),
    await arabicSheet(order, FACTS, ctx),
    await websiteCopy(order, FACTS, ctx)];
  const w = await openMakeHost(file, order);
  try {
    for (const { document } of built) {
      const artifact = document.envelope.artifact;
      const envelope = { ...document.envelope, status: 'signed-off',
        signOff: { by: SIGNER[artifact],
          date: document.envelope.date } };
      const doc = { envelope, body: document.body };
      const record = { client, jobNumber: w.job, ...doc };
      const made = await createCited(w.store, client, record);
      if (!made.ok) throw new Error(made.message);
      const at = path.join(home, 'docs', `${artifact}.json`);
      fs.writeFileSync(at, JSON.stringify(doc));
      if (SITE_APPROVED.includes(artifact)) {
        order.awaiting.push({ artifact, version: 1, doc: at,
          since: '2026-12-20T10:00:00+04:00' });
      } else order.signed.push(artifact);
    }
  } finally { await w.close(); }
  fs.writeFileSync(file, JSON.stringify(order, null, 2));
  return { dir, file, order };
}

export const orderOf = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
