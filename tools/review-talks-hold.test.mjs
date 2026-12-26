import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { later } from './lib/hand-over-later-testkit.mjs';
import { test } from 'node:test';
import { handOvers, runHandOvers } from './lib/hand-over.mjs';
import { roleText } from './lib/lean-door.mjs';
import { folderTalkProblems } from './lib/talk-gate.mjs';

const ARTS = new URL('../org/artifacts.json', import.meta.url);
const make = (x) => ({ kind: 'make', artifact: x.id, role: x.producer });
const signed = (x) => ({ kind: 'sign-off', verdict: 'approved',
  artifact: x.id, version: 1, files: [] });
/** A reader handed three or more sold documents, and three of them. */
function busyReader(sold) {
  const all = handOvers({ records: [...sold.map(make), ...sold.map(signed)] });
  for (const { reader } of all) {
    const ids = new Set(all.filter((h) => h.reader === reader)
      .map((h) => h.artifact));
    const docs = sold.filter((x) => ids.has(x.id)).slice(0, 3);
    if (docs.length === 3) return { reader, docs };
  }
  return assert.fail('no reader is handed three sold documents');
}
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'rev-hold-'));

test('a torn talk file holds the delivery wherever it is filed', () => {
  for (const name of ['talks.json', 'J-1-s.talks.json',
    'talk-arabic-gate-ab.json', 'brief-signoff-talks.json']) {
    const dir = tmp();
    fs.writeFileSync(path.join(dir, name), '[{"asker":"copy');
    assert.equal(folderTalkProblems(dir).length, 1, name);
  }
});

test('a hand-over verdict already paid for is not asked again',
  async () => {
    const dir = tmp();
    const file = path.join(dir, 'order.json');
    const sold = JSON.parse(fs.readFileSync(ARTS, 'utf8')).artifacts
      .filter((x) => x.inProduct);
    const { reader, docs } = busyReader(sold);
    fs.writeFileSync(file, JSON.stringify({ records: [
      ...sold.map(make), ...docs.map(signed)] }));
    const list = handOvers(JSON.parse(fs.readFileSync(file, 'utf8')))
      .filter((h) => h.reader === reader);
    assert.ok(list.length > 2, 'one reader, several documents');
    const mine = roleText(reader, null).skill;
    const asked = [];
    let lost = true;
    const ask = async ({ task, system }) => {
      asked.push({ task, system });
      if (task.includes('Answer the open question')) {
        if (lost) throw new Error('lost run');
        return { text: 'It is monthly.' };
      }
      const names = [...task.matchAll(/^## (\S+) v/gm)].map((m) => m[1]);
      return { text: JSON.stringify(Object.fromEntries((names.length
        ? names : [list[0].artifact]).map((n, i) => [n, { words: 'ok.',
        usable: names.length === 0 || system !== mine
          || n !== list[0].artifact }]))) };
    };
    await assert.rejects(runHandOvers(file, {}, { ask }), /lost run/);
    lost = false;
    later(file, 11);
    const before = asked.length;
    await runHandOvers(file, {}, { ask });
    const paid = (from, to) => asked.slice(from, to)
      .filter((x) => x.task.includes('These documents are handed to you'))
      .flatMap((x) => [...x.task.matchAll(/^## (\S+) v/gm)]
        .map((m) => [x.system, m[1]]));
    const had = (p, h) => p.some(([who, a]) => who === h[0] && a === h[1]);
    const first = paid(0, before);
    assert.ok(first.some(([, a]) => a === list[2].artifact), 'never paid');
    assert.ok(asked.length > before, 'the resumed run asked nothing');
    assert.deepEqual(paid(before).filter((p) => had(first, p))
      .map((p) => p[1]), []);
  });
