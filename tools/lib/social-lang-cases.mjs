// The real order seams on the stand-ins, for the language tests: the made
// social order in the languages given, `tweak` changing a stand-in first.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import './ts-load.mjs';
const { openMadeSocial } = await import('./made-social.mjs');
const { socialOrderWiring } = await import('./social-order-wiring.mjs');
const { standIns } = await import('./social-rehearsal-standins.mjs');
const { approving } = await import('./social-approved-seams.mjs');
const { fileRecords } = await import(
  '../../packages/worker-service/src/records.ts');

// the made order's ids are fixed by its file
export const C = 'nakhla-site', O = 'nakhla-site';

export async function orderIn(languages, tweak = () => {}) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'lang-'));
  const records = fileRecords(path.join(folder, 'records'));
  // opened through the flow with these languages: brand and facts too
  await openMadeSocial(records, languages);
  const fakes = standIns();
  tweak(fakes);
  const gate = [];
  const { ports } = await socialOrderWiring({ records, base: folder,
    jobsRoot: path.join(folder, 'jobs'), model: 'stand-in',
    agents: fakes.agents, pictures: fakes.pictures, motion: fakes.motion,
    genPorts: async () => fakes.film, describe: fakes.describe,
    arabicGate: async (lines) => { gate.push(lines.length);
      return { approved: true, lines, record: {} }; },
    catalogue: 'CATALOGUE', designer: fakes.designer,
    talkAsk: fakes.talkAsk });
  process.env.MARKETING_ZIPS_DIR = path.join(folder, 'zips');
  const make = async (mix) => {
    const count = Object.values(mix).reduce((a, x) => a + x, 0);
    const set = await approving(ports).makeSet(C, O, count,
      '2026-12-23T06:00:00Z',
      '2026-12-28', mix);
    assert.equal(set.ok, true, set.message);
    return set.pieces;
  };
  const written = (id) => JSON.parse(fs.readFileSync(path.join(folder,
    'pieces', C, O, `${id}.json`), 'utf8'));
  return { folder, records, ports, fakes, gate, make, written };
}
