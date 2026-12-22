// The real order seams on the stand-ins, for the language tests: our
// own order in the languages given, `tweak` changing a stand-in first.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import './ts-load.mjs';
const { OWN, openOwnOrder } = await import('./social-own-order.mjs');
const { socialOrderWiring } = await import('./social-order-wiring.mjs');
const { standIns } = await import('./social-rehearsal-standins.mjs');
const { fileRecords } = await import(
  '../../packages/worker-service/src/records.ts');

export const { client: C, order: O } = OWN;

export async function orderIn(languages, tweak = () => {}) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'lang-'));
  const records = fileRecords(path.join(folder, 'records'));
  await openOwnOrder(records);
  const key = `${C}/${O}`;
  if (languages) {
    const f = await records.get('social-facts', key);
    await records.put('social-facts', key, { ...f,
      brief: { ...f.brief, languages } });
    // no filed screen has an Arabic twin: an Arabic order shows none
    const b = await records.get('social-brand', key);
    await records.put('social-brand', key, { ...b, screens: [] });
  }
  const fakes = standIns();
  tweak(fakes);
  const gate = [];
  const { ports } = await socialOrderWiring({ records, base: folder,
    jobsRoot: path.join(folder, 'jobs'), model: 'stand-in',
    agents: fakes.agents, pictures: fakes.pictures, motion: fakes.motion,
    genPorts: async () => fakes.film, describe: fakes.describe,
    arabicGate: async (lines) => { gate.push(lines.length);
      return { approved: true, lines, record: {} }; },
    catalogue: 'CATALOGUE', designer: fakes.designer });
  process.env.MARKETING_ZIPS_DIR = path.join(folder, 'zips');
  const make = async (mix) => {
    const count = Object.values(mix).reduce((a, x) => a + x, 0);
    const set = await ports.makeSet(C, O, count, '2026-12-23T06:00:00Z',
      '2026-12-28', mix);
    assert.equal(set.ok, true, set.message);
    return set.pieces;
  };
  const written = (id) => JSON.parse(fs.readFileSync(path.join(folder,
    'pieces', C, O, `${id}.json`), 'utf8'));
  return { folder, ports, fakes, gate, make, written };
}
