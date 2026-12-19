// Kit for the tests of the concept previews (LEDGER 4qe): a concept, a
// page the code gates accept (and faulty variants), and the fake seams
// of a run (maker, browser, capture, floor judge). Nothing is paid and
// no model or network is reached.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const ROOT = path.resolve(path.dirname(new URL(import.meta.url)
  .pathname), '..', '..');
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADU'
  + 'lEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');

export const concept = (change = {}) => ({ id: 'council-1',
  headline: 'The velvet harbour way', palette: ['C9A227', '10151C'],
  lookAndFeel: 'Calm look.', type: { families: 'Inter', scale: '1.25' },
  heroTreatment: 'One clear action.', motion: 'Still under reduced motion.',
  layout: ['Header', 'Hero', 'Products'], screenIds: [], ...change });

/** A page the gates accept; `css` and `body` replace parts of it. */
export function page({ css = '', body = '', lang = 'en', dir = '' } = {}) {
  return `<!doctype html><html lang="${lang}"${dir ? ` dir="${dir}"` : ''}>`
    + '<head><meta charset="utf-8"><style>body{margin:0;font-family:'
    + '"Inter",sans-serif;background:#10151C;color:#C9A227}'
    + `${css}</style></head><body><header><a href="#a">Products</a>`
    + '</header><section><h1>The velvet harbour way</h1><p>One suite, '
    + `shown plainly.</p></section><section><p>Second part.</p></section>`
    + `<section><p>Third part.</p>${body}</section></body></html>`;
}

export const block = (name, text) => `<<<FILE ${name}>>>\n${text}\n<<<END>>>`;

/** A capture folder as the web capture writes one. */
export function fakeCapture(_url, out) {
  fs.mkdirSync(out, { recursive: true });
  const views = ['desktop', 'phone'].map((size) => {
    fs.writeFileSync(path.join(out, `${size}-full.png`), PNG);
    return { size, pictures: { full: `${size}-full.png` } };
  });
  fs.writeFileSync(path.join(out, 'manifest.json'), JSON.stringify(
    { views }));
  return out;
}

export const verdict = (outcome, round = 1) => ({ kind: 'page', round,
  outcome, falls: outcome === 'pass' ? [] : [{ criterion: 'type',
    ours: 3, floor: 5 }], reskin: [], costUsd: 0.2 });

/** The seams of a run: `pages` the maker answers in turn (the last
 * repeats), `verdicts` the floor judge's in turn, `loads` what the
 * browser finds for each family. */
export function seams({ pages, verdicts = [verdict('pass')],
  loads = { used: true, loaded: true } }) {
  const calls = { ask: 0, floor: 0, tasks: [] };
  return { calls, d: {
    ask: async ({ task }) => {
      calls.tasks.push(task);
      return { text: pages[Math.min(calls.ask++, pages.length - 1)],
        costUsd: 0.05 };
    },
    serve: async () => ({ url: 'http://127.0.0.1:1/', close: async () => {} }),
    probe: async (_u, fams) => ({ families: Object.fromEntries(
      fams.map((f) => [f, loads])) }),
    capture: async (...a) => fakeCapture(...a),
    floor: async (a) => ({ ...verdicts[Math.min(calls.floor++,
      verdicts.length - 1)], round: a.round }) } };
}

/** The facts of a run over a temporary folder. */
export function facts(order = {}, change = {}) {
  const docs = fs.mkdtempSync(path.join(os.tmpdir(), 'preview-'));
  return { order, opts: {}, root: ROOT, docs, model: 'claude-sonnet-5-5',
    system: 'system', shared: 'shared', context: 'context',
    guidelines: [{ id: 'g1', sentence: 'Type is set with care.',
      check: 'picture' }], suite: undefined, m: change.m, sector: 'food',
    job: 'INT-test', tmp: fs.mkdtempSync(path.join(os.tmpdir(), 'cap-')),
    limits: { maxCostMicros: 6_000_000 }, ...change };
}
