// A small built site and scripted seats for the contact check. USD 0.
import './ts-load.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { contactStep } from './contact-check.mjs';
import { withOutcome } from './run-outcome.mjs';
import { lifting } from './had-testkit.mjs';

export const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'contact-kit-'));

export const FAULT = { page: 'en/index.html', problem: 'Vague call',
  evidence: 'Go', recommendation: 'Say Call us', owner: 'copywriter',
  kind: 'judgement' };
export const WORDS = `RULING-START ${'keep every word of this. '.repeat(30)}`
  + 'NEVER promise a same-day visit RULING-END';

/** `said`: step -> answer object, raw text, or a function of the call.
 * `ruled`: the answer of the check of a changed page against a ruling. */
export function site({ findings = [FAULT], said = {} } = {}) {
  const dir = tmp();
  fs.mkdirSync(path.join(dir, 'b', 'en'), { recursive: true });
  const page = (word) => fs.writeFileSync(path.join(dir, 'b', 'en',
    'index.html'), '<meta charset="utf-8"><body>'
    + `<a href="tel:+97140000000">${word}</a></body>`);
  page('Go');
  // a built site has a front page: here the redirect to its language
  fs.writeFileSync(path.join(dir, 'b', 'index.html'),
    '<meta http-equiv="refresh" content="0; url=en/">');
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify({ orderId: 'o1', client: 'Sample',
    ownSite: true, records: [{ artifact: 'website-build', buildDir: 'b' }] }));
  const calls = [];
  const base = { 'contact-check': { summary: 'Read.', findings, leads: [] },
    'contact-sign': { sign: true },
    'contact-rule': { stands: false, words: WORDS },
    'contact-have': { confirmed: true, words: 'I have it' },
    'contact-confirm': { settled: false, words: 'still vague' },
    ruled: { settled: false, words: 'not yet' } };
  const ask = async (a) => {
    // the two seats of a "stands": these judgements are matters of taste
    const lift = lifting(a.task);
    if (lift) return { costUsd: 0, model: 'fake', text: lift };
    const step = a.task.includes("--- the manager's ruling ---") ? 'ruled'
      : a.step;
    calls.push({ ...a, step });
    let v = said[step] ?? base[step];
    if (typeof v === 'function') v = await v(a) ?? base[step];
    if (v === undefined && step === 'contact-word') {
      v = a.task.includes('"settled"')
        ? { settled: true, words: 'ok' } : '1. I will look again.';
    }
    return { costUsd: 0, model: 'fake',
      text: typeof v === 'string' ? v : JSON.stringify(v) };
  };
  const deps = { ask, jobsRoot: tmp() };
  const step = () => contactStep({ file, jobNumber: 'J-1', deps });
  const run = () => withOutcome(file, step, 'J-1');
  const next = () => {
    const o = read(file);
    o.records.push({ artifact: 'website-build', buildDir: 'b' });
    fs.writeFileSync(file, JSON.stringify(o));
  };
  const talks = () => read(file).contactTalks ?? [];
  const rows = () => (read(file).approvals ?? [])
    .filter((r) => r.kind === 'held');
  const ruled = () => talks().find((t) => t.stands === false);
  const toRuling = async () => {
    await step();
    for (let n = 0; n < 5 && !ruled(); n += 1) { next(); await step(); }
    if (!ruled()) throw new Error('no ruling was reached');
  };
  const count = (s) => calls.filter((c) => c.step === s).length;
  return { dir, file, deps, page, step, run, next, talks, rows, ruled, toRuling,
    calls, count, said };
}
