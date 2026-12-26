// Both contact-check talks that are ruled on hand the manager the checked
// pages whole, beside the signed brief and the client's own words.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { tempDir } from './lib/cards-test-kit.mjs';
import { contactStep } from './lib/contact-check.mjs';
import { ruledTask } from './lib/ruling-case.mjs';

const PAGE = '<html><body><a href="tel:+97140000000">THE PAGE WHOLE</a>'
  + '</body></html>';
const put = (file, v) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, typeof v === 'string' ? v : JSON.stringify(v));
};

function world(findings, { signed }) {
  const dir = tempDir('contact-ruled-');
  put(path.join(dir, 'b', 'en', 'index.html'), PAGE);
  const file = path.join(dir, 'order.json');
  put(file, { orderId: 'o1', client: 'Sample', ownSite: true,
    records: [{ artifact: 'website-build', buildDir: 'b' }] });
  const jobsRoot = path.join(dir, 'jobs');
  const job = path.join(jobsRoot, 'internal', 'J-1');
  put(path.join(job, 'docs', 'client-brief.json'), { envelope: {
    status: 'signed-off', signOff: {}, clientApproval: {}, version: 2,
    date: '2026-12-01' }, body: { aim: 'THE BRIEF AIM' } });
  const intake = path.join(job, 'intake.json');
  put(intake, {});
  put(path.join(job, 'order.json'), {
    intake: { kind: 'chat', file: intake },
    amendments: [{ date: '2026-12-01', by: 'client',
      said: 'THE CLIENT SAID THIS', changes: [] }] });
  const ruled = [];
  const said = (v) => ({ text: JSON.stringify(v), costUsd: 0 });
  const ask = async (a) => {
    if (a.step === 'contact-rule') {
      ruled.push(ruledTask(a.task, { job: 'J-1', root: jobsRoot }));
      return said({ stands: true, words: 'File it as it is.' });
    }
    if (a.step === 'contact-sign') {
      return said(signed ? { sign: true } : { sign: false,
        why: 'a page was missed' });
    }
    if (a.step === 'contact-confirm') {
      return said({ settled: false, words: 'still vague' });
    }
    if (a.step === 'contact-have') {
      return said({ confirmed: true, words: 'I have it' });
    }
    if (a.step === 'contact-word') return { text: '1. It still stands.' };
    return said({ summary: 'THE AUDIT SUMMARY', findings, leads: [] });
  };
  const run = () => contactStep({ file, jobNumber: 'J-1',
    deps: { ask, jobsRoot } });
  const rebuild = () => {
    const o = JSON.parse(fs.readFileSync(file, 'utf8'));
    o.records.push({ artifact: 'website-build', buildDir: 'b' });
    fs.writeFileSync(file, JSON.stringify(o));
  };
  return { run, rebuild, ruled };
}

const WHOLE = [/THE BRIEF AIM/, /THE CLIENT SAID THIS/,
  /the work as it stands[\s\S]*THE PAGE WHOLE/];

test('a ruling on the signature has the audit and pages', async () => {
  const w = world([], { signed: false });
  await w.run();
  assert.ok(w.ruled.length, 'no ruling was asked');
  for (const part of [...WHOLE, /THE AUDIT SUMMARY/]) {
    assert.match(w.ruled[0], part);
  }
});

test('a ruling on an unmended finding has the pages', async () => {
  const w = world([{ page: 'en/index.html', problem: 'Vague call',
    evidence: 'Go', recommendation: 'Say Call us', owner: 'copywriter',
    kind: 'judgement' }], { signed: true });
  for (let n = 0; n < 6 && !w.ruled.length; n += 1) {
    await w.run().catch(() => {});
    w.rebuild();
  }
  assert.ok(w.ruled.length, 'no ruling was asked');
  for (const part of WHOLE) assert.match(w.ruled[0], part);
});
