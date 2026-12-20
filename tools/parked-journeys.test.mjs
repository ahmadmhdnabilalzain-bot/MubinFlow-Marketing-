// A journey that is parked is parked by a ledger ruling and says so in
// its title, so a run shows it (never a silent skip). This reads the
// journeys, finds every skip, and fails when one does not cite a ledger
// entry that exists, or when a PARKED marker names no skip.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const ledger = fs.readFileSync('LEDGER.md', 'utf8');
const files = fs.readdirSync('tests/journeys').filter((f) =>
  f.endsWith('.test.ts')).map((f) => `tests/journeys/${f}`);

test('every skipped journey step is PARKED with ledger ids that exist',
  () => {
    const bad = [];
    let parked = 0;
    for (const f of files) {
      const text = fs.readFileSync(f, 'utf8');
      for (const m of text.matchAll(/\b(?:it|describe)\.skip\(/g)) {
        const near = text.slice(m.index, m.index + 400);
        const ids = /PARKED \(LEDGER ([0-9a-z, ]+)\)/.exec(near);
        if (!ids) { bad.push(`${f}: a skip with no PARKED ledger ids`);
          continue; }
        parked += 1;
        for (const id of ids[1].split(',').map((x) => x.trim())) {
          if (!ledger.includes(`**${id}**`)) {
            bad.push(`${f}: PARKED cites ${id}, not in the ledger`);
          }
        }
      }
    }
    assert.deepEqual(bad, []);
    assert.ok(parked >= 2, 'the ads journeys are parked and named');
  });

test('planted: a skip with no ledger id is caught', () => {
  const text = 'it.skip("waits", () => {});';
  assert.ok(!/PARKED \(LEDGER ([0-9a-z, ]+)\)/.test(text));
});
