// A page written again on a ruling stays written: a run that dies after
// filing it never buys it a second time (read-back-talk).
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { factsOf, readBack } from './lib/read-back.mjs';
import { pageOf } from './lib/readback-testkit.mjs';
import { had, ruled } from './lib/had-testkit.mjs';

function order() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rb-mend-'));
  const intake = path.join(dir, 'intake.json');
  fs.writeFileSync(intake, JSON.stringify({ brief: { Scope: 'A site.' } }));
  return { client: 'c', jobNumber: 'J-1', readBackRequired: true,
    intake: { kind: 'chat', file: intake } };
}

// `spent`: the first try on the ruling changes nothing, so the run that
// dies has used the last one
for (const spent of [false, true]) {
  test(`a ruled page is not bought again${spent ? ', last try used' : ''}`,
    (t) => killed(t, spent));
}
// a reader silent once or four times buys no other page, and reads it
for (const hush of [1, 4]) {
  test(`a ruled page waits for a reader silent ${hush} times`,
    (t) => killed(t, false, hush));
}

async function killed(t, spent, hush = 0) {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  const signed = order();
  const file = path.join(path.dirname(signed.intake.file), 'order.json');
  const write = (o) => fs.writeFileSync(file, JSON.stringify(o));
  const read = () => JSON.parse(fs.readFileSync(file, 'utf8'));
  write(signed);
  const facts = factsOf(signed);
  const pages = [];
  let ruledOn = 0;
  let waste = spent;
  let die = hush === 0;
  let quiet = hush;
  const ask = async (a) => {
    if (a.system.includes('Confirm or not')) {
      if (quiet && pages.length === 2) {
        quiet -= 1;
        return { text: '' };
      }
      // only the page written on the ruling is taken
      return { text: JSON.stringify({ settled: ruledOn > 0 && JSON.stringify(a)
        .includes(`PAGE-${ruledOn}`), words: 'read' }) };
    }
    if (a.system.includes('Rule on')) {
      ruledOn = pages.length + 1;
      return { text: ruled('Redo it.', false) };
    }
    if (a.system.includes('you have this ruling')) {
      return { text: had('I have it.') };
    }
    pages.push(1);
    // the wasted try gives the page as it was
    const old = waste && ruledOn === pages.length;
    if (old) { waste = false; ruledOn += 1; }
    const n = old ? pages.length - 1 : pages.length;
    return { text: JSON.stringify({ facts,
      summary: `${pageOf(facts)} PAGE-${n}` }) };
  };
  // the state is on the order's file before the run dies
  const hold = (state) => {
    write({ ...read(), readBackTalk: state });
    if (die && pages.length === ruledOn) {
      die = false;
      throw new Error('killed');
    }
  };
  const once = async () => {
    const got = await readBack(read(), { ask, hold, file });
    if (got.order) write({ ...got.order, approvals: read().approvals });
    return got;
  };
  let last;
  for (let n = 0; n < 9; n += 1) {
    last = await once().catch((e) => e);
    t.mock.timers.tick(240 * 3600_000);
  }
  assert.equal(die, false, 'a run stopped after the ruled page');
  assert.equal(quiet, 0, 'every silence was met');
  assert.ok(last.order ?? last.ok, last.message);
  assert.equal(pages.length, ruledOn, 'the ruled page is written once');
  assert.ok(ruledOn > 0);
}
