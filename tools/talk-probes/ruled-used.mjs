// A ruled doubt on a source of a built document (lib/site-used.mjs).
import 'tsx';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { usedRows } from '../lib/site-used.mjs';
import { had, ruled } from '../lib/had-testkit.mjs';
import { counted } from './calls.mjs';
import { makes, SAME, seesNew, step, walking, walkingRuled }
  from './plant.mjs';
import { onDisk } from './shelf.mjs';
import { writerSays, writerStep } from './writer.mjs';

const AT = 'assessment-website@1';
const DOUBT = JSON.stringify({ [AT]: { words: 'It names no menu.',
  wrong: true }, own: { wrong: false } });
const store = { list: async () => ({ ok: true, records: [{ record: {
  body: { finding: 'the menu is hidden' },
  envelope: { author: 'web-developer' } } }] }) };

export default async function probe() {
  const seat = counted(async (s) => {
    if (s.step.startsWith('ruled-')) return writerSays();
    // the writer's work on the ruling: the change only where it was told
    if (s.step === 'used-remake' && walking()) {
      return JSON.stringify({ kind: 'document',
        document: { finding: `the menu is on the page${makes(s)}` } });
    }
    if (s.step === 'used-check' && walkingRuled() && !seesNew(s)) {
      return '{"settled":false,"words":"The change is not there."}';
    }
    if (s.step === 'used-check') {
      return '{"settled":true,"words":"The menu is named now."}';
    }
    if (s.step === 'used-website-brief') return DOUBT;
    if (s.step === 'used-answer') {
      return '{"wrong":false,"words":"The menu is on the page."}';
    }
    if (s.step === 'used-read') {
      return '{"settled":false,"words":"Still no menu."}';
    }
    return s.step === 'used-rule' ? ruled('Name the menu.')
      : had('I have the ruling.');
  });
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ruled-used-'));
  const order = { jobNumber: 'J1', talks: onDisk([]) };
  const save = () => fs.writeFileSync(path.join(dir, 'order.json'),
    JSON.stringify(order));
  const ctx = { order, save, seat, cacheDir: dir };
  const ask = `add to \`used\` your own sentence for ${AT}: `
    + 'what you took from it';
  await step(() => usedRows(ctx, { client: 'c1', store }, 'website-brief',
    'account-manager', [ask],
    { envelope: { builtFrom: [] }, body: { aim: 'show the menu first' } }),
  (got) => got?.hold, SAME).catch((e) => e);
  await writerStep(ctx, 'assessment-website');
  return { third: ctx.order.talks[0] };
}
