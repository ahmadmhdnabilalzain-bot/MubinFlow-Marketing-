// A manager's ruling on a contact finding reaches the one who mends the
// page: the words whole with the finding, and the pages as they were built.
// Stand-in seats and builder, USD 0.
import './lib/open-hold-for-tests.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { contactStep } from './lib/contact-check.mjs';
import { barCompareStep } from './lib/sector-bar-step.mjs';
import { deps, read, world } from './lib/sector-bar-step-testkit.mjs';

const WORDS = 'RULED: put the call button above the price list.';
const FAULT = { page: 'index.html', problem: 'Vague call', evidence: '1',
  recommendation: 'Say Call us', owner: 'web-developer', kind: 'judgement' };

const page = (n) => `<!doctype html><a href="tel:+97140000000">${n}</a>`;

const answers = { 'contact-check': { summary: 'Read.', leads: [],
  findings: [FAULT] }, 'contact-sign': { sign: true },
'contact-confirm': { settled: false, words: 'still vague' },
'contact-rule': { stands: false, words: WORDS },
'contact-have': { confirmed: true, words: 'I have it' } };
const ask = async (a) => ({ model: a.model, costUsd: 0,
  text: answers[a.step] ? JSON.stringify(answers[a.step])
    : a.task.includes('"settled"') ? '{"settled":true,"words":"ok"}'
      : '1. I will look again.' });

test('the builder gets the ruling whole and the built page', async () => {
  const w = world({ contactChecks: [] });
  fs.writeFileSync(path.join(w.dir, 'build', 'index.html'), page(1));
  const handed = [];
  let n = 1;
  const isRuled = () => (read(w.file).contactTalks ?? [])
    .some((t) => t.stands === false);
  const maker = async (q) => {
    handed.push({ words: String(q.differences), page: q.refused
      && fs.readFileSync(path.join(q.refused, 'index.html'), 'utf8') });
    n += 1;
    fs.writeFileSync(path.join(w.dir, 'build', 'index.html'), page(n));
    return { records: [{ artifact: 'website-build', buildDir: 'build',
      finished: `r${n}` }], doc: { envelope: { version: 1 }, body: {} } };
  };
  const flow = { main: async ([, at, rec]) => {
    const o = read(at);
    fs.writeFileSync(at, JSON.stringify({ ...o, records: [...o.records,
      read(rec)] }));
  } };
  const ruled = () => handed.filter((h) => h.words.includes(WORDS));
  // each round is a new build of the page, made by hand
  for (let i = 0; i < 8 && !isRuled(); i += 1) {
    n += 1;
    fs.writeFileSync(path.join(w.dir, 'build', 'index.html'), page(n));
    const o = read(w.file);
    o.records.push({ artifact: 'website-build', buildDir: 'build',
      finished: `h${n}` });
    fs.writeFileSync(w.file, JSON.stringify(o));
    await contactStep({ file: w.file, jobNumber: 'J1', deps: deps(w, ask) });
  }
  assert.ok(isRuled(), 'no ruling was reached');
  await barCompareStep({ file: w.file, jobNumber: 'J1', flow, maker,
    deps: deps(w, ask) });
  assert.ok(ruled().length, 'the builder was never given the ruling');
  const [first] = ruled();
  assert.match(first.words, /Vague call/);
  assert.match(first.page ?? '', /tel:\+97140000000/,
    'no built page was handed');
});
