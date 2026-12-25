// What the website documents' tests share (W-SITE-DOCS): a fictional
// order's facts and a free seat that answers in the page shape.
import { keeping } from './arabic-full-testkit.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { partSaid } from './site-standins-parts.mjs';

const contract = await import('../../packages/contract/src/index.ts');
export const AR = 'حدّثنا عن نشاطك التجاري';
const words = (w, n) => Array(n).fill(w).join(' ');
const page = (h1, block) => `# ${h1}\n\n${block}\n\n## ${h1} part`
  + `\n\n${block}\n\n## ${h1} more\n\n${block}`;
const EN_BLOCK = `Cakes made for your event. ${words('cake', 42)}`;
const AR_PAGE = (h1) => page(h1, words('كعك', 45));
export const ORDER = { client: 'demo-bakery', payments: [], records: [] };
export const FACTS = { client: 'Demo Bakery', sector: 'food-drink',
  pages: ['Home', 'Contact'], live: ['Demo Box'], notLive: ['Demo Later'],
  offer: null, offerWords: 'Custom cakes for events in Dubai.',
  action: 'Send the form', tools: 'One contact form.', launch: '',
  licence: '', contact: 'A person', forbidden: [], lead: '', metric: '',
  concept: { id: 'card-1', headline: { en: 'Cakes worth the table', ar: '' },
    message: 'Cakes made for your event.', centralIdea: 'The table.',
    layout: ['Hero', 'Gallery'] } };

/** The stand-in Arabic words of the contact form, one for each id. */
export const formSaid = (task) => JSON.stringify({ lines: JSON
  .parse(task.slice(task.indexOf('[{'), task.indexOf('}]') + 2))
  .map(({ id, en }) => ({ id, ar: /UAE/.test(en)
    ? 'أوافق على المعالجة خارج الإمارات' : 'أرسلوا طلبكم' })) });

/** The writer's stand-in answer on what the Arabic gate did. */
export const writerSaid = (step, task) => keeping(task, step.includes(
  '-read-') ? ARABIC_SETTLED
  : JSON.stringify({ confirmed: true, words: 'I have it.' }));

/** A seat that reads talks and finds each settled. */
export const settledSaid = (task) => JSON.stringify({ verdicts: JSON
  .parse(task.slice(task.indexOf('['), task.lastIndexOf(']') + 1))
  .map(({ id }) => ({ id, settled: true, words: 'Taken.' })) });

/** The writer's stand-in yes to the Arabic. */
export const ARABIC_SETTLED = JSON.stringify({ settled: true,
  words: 'Each line says what was meant.', open: [] });

/** A seat that answers each call, counting them; `die` names one. */
export function ctxOf(cacheDir, die = null) {
  const calls = [];
  const seat = async ({ step, task }) => {
    if (step === die) throw new Error(`died at ${step}`);
    calls.push(step);
    if (step === 'arabic-talk-confirm') return ARABIC_SETTLED;
    if (step.startsWith('arabic-talk-wrote-')) return writerSaid(step, task);
    if (step === 'headline-ar') return JSON.stringify({ arabic: AR });
    if (/^contact-form(-first)?-ar$/.test(step)) return formSaid(task);
    if (step.startsWith('legal-language-')) return '{"changes":[]}';
    if (/^(faq|home)-/.test(step)) {
      return JSON.stringify(partSaid(step, task));
    }
    const home = task.startsWith('Page "Home"');
    if (step.endsWith('-ar')) return JSON.stringify({
      arabic: AR_PAGE(home ? AR : 'اتصل'), gloss: 'Cakes for events',
      ctaLabelAr: AR, titleAr: AR, descriptionAr: AR });
    const heading = home ? 'Cakes worth the table' : 'Contact';
    return JSON.stringify({ heading, english: page(heading, EN_BLOCK),
      ctaLabel: 'Ask us', titleEn: 'Demo', descriptionEn: 'Demo page.' });
  };
  return { calls, cacheDir, seat,
    pageGate: async (lines) => ({ approved: true, lines }) };
}

/** The document passes the contract's own schema for its id. */
export function valid(artifact, document) {
  const r = contract.marketingSchemaFor(artifact).safeParse(document);
  assert.ok(r.success, JSON.stringify(r.error?.issues, null, 1));
}
