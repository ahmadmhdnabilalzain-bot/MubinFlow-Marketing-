// A writer who never accepts and a manager who always says "stands": the
// brief's talk must end held. The limit is counted, not timed: in asks and
// in looks at the list of talks, since the loop it caught asked nobody.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { confirmBrief } from './lib/brief-arabic-talk.mjs';
import { openRows } from './lib/held-rows.mjs';
import { atHome } from './lib/talk-home.mjs';
import { releaseRow } from './lib/talk-release.mjs';

const LIMIT = 60;
const said = (o) => JSON.stringify(o);

function world(rows) {
  const w = { asks: [], made: 0, kept: { talks: [], open: [] }, order: {},
    accepts: false, ar: ['عرض'] };
  const ask = async ({ system }) => {
    w.asks.push(system.slice(0, 40));
    if (system.includes('Rule on')) {
      return { text: said({ stands: true, words: 'Say the offer.' }) };
    }
    if (system.includes('you have this ruling')) {
      return { text: said({ confirmed: true, words: 'I have it.' }) };
    }
    if (w.accepts) {
      // a writer who was refused before declares what the text puts right
      return { text: said({ settled: true, words: 'It says it.', open: [],
        putRight: true }) };
    }
    return { text: said({ settled: false, words: 'Not meant.',
      open: [{ id: 'line-1', why: 'says another thing' }] }) };
  };
  atHome(w.kept.talks, rows ? { rows: rows.file, job: 'J1' }
    : { on: w.order, job: 'J1' });
  let looks = 0;
  w.kept.talks.findIndex = function counted(...a) {
    if ((looks += 1) > LIMIT) throw new Error('the loop does not end');
    return Array.prototype.findIndex.apply(this, a);
  };
  w.run = () => confirmBrief({ id: 'x', lines: ['Offer'], ar: w.ar, rows,
    kept: w.kept, ask, seat: 'arabic-editor',
    // filed beside the order, where a release opens it
    save: () => rows && fs.writeFileSync(path.join(path.dirname(rows.file),
      'brief.json'), said(w.kept)),
    translate: async () => ({ ar: [`نص${'ا'.repeat(w.made += 1)}`] }) });
  return w;
}

test('a second "stands" never asks a third time: held, one row',
  async () => {
    const w = world();
    await assert.rejects(w.run(), /brief-arabic: /);
    const ruled = w.kept.talks.filter((t) => t.turns
      .some((x) => x.kind === 'ruling'));
    assert.equal(ruled.length, 2, 'two rulings, never a third');
    assert.ok(w.asks.length + w.made < LIMIT, 'paid asks stay counted');
    assert.equal(w.order.approvals?.length, 1, 'one row');
    const paid = w.asks.length + w.made;
    await assert.rejects(w.run(), /brief-arabic: /);
    assert.equal(w.asks.length + w.made, paid, 'run again: nothing is asked');
    assert.equal(w.order.approvals.length, 1);
  });

test('released, mended and accepted by the checker: filed, the row gone',
  async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'brief-released-'));
    const file = path.join(dir, 'order.json');
    fs.writeFileSync(file, '{"jobNumber":"J1"}');
    const w = world({ file, order: 'J1' });
    await assert.rejects(w.run(), /brief-arabic: /);
    const rows = openRows(file, 'J1');
    assert.equal(rows.length, 1, 'held on one row');
    const refused = w.ar[0];
    await releaseRow(file, 'J1', { matter: rows[0].matter,
      words: 'Write it again.', by: 'account-manager' });
    Object.assign(w.kept, JSON.parse(fs.readFileSync(path.join(dir,
      'brief.json'), 'utf8')));
    atHome(w.kept.talks, { rows: file, job: 'J1' });
    w.accepts = true;
    const made = w.made;
    const filed = await w.run();
    assert.equal(w.made, made + 1, 'one new text is written');
    assert.notEqual(filed[0], refused, 'the refused text is not filed');
    assert.deepEqual(openRows(file, 'J1'), []);
  });
