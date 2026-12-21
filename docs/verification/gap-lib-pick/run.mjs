// Free scripted maker run (LIB-11): a stand-in concept, no model, no
// order. Prints the maker's input with the picked elements.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { makersFor } from '../../../tools/lib/website-makers.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pick-'));
const run = async (c) => {
  const cf = path.join(dir, `${c.id}.json`);
  fs.writeFileSync(cf, JSON.stringify({ body: { landingConcepts: [c] } }));
  const order = { client: 'stand-in', brand: { kind: 'existing' },
    orderVersion: 1, picks: [], records: [{ artifact: 'website-concept',
      files: [cf] }] };
  const m = makersFor({ live: false })['website-concept-pictures'];
  return m({ order, file: path.join(dir, 'o.json'), jobNumber: 'j' });
};
const { marketingStyleFamilies } = await import(
  '../../../packages/ui-library/src/style-catalogue.ts');
const { lookFamilies } = await import(
  '../../../packages/shader-library/src/look-catalogue.ts');
const base = { palette: ['112233'], layout: ['hero'], heroTreatment:
  'glass', lookAndFeel: 'calm', centralIdea: 'a stand-in idea' };
const pickFam = (list, w) => list.find((f) => f === w) ?? list[0];
const SF = pickFam(marketingStyleFamilies(), 'restaurants');
const LF = pickFam(lookFamilies(), 'waves');
for (const ask of [{ elementFamily: 'buttons', elementMood: 'calm' },
  { elementFamily: 'lighting', elementMood: 'calm' },
  { elementFamily: 'buttons', elementMood: 'calm',
    styleFamily: SF, lookFamily: LF },
  { elementFamily: 'sofas' }]) {
  const r = await run({ ...base, id: ask.elementFamily, ...ask });
  console.log(`== concept ask ${JSON.stringify(ask)}`);
  console.log(`ok=${r.ok} code=${r.code} message=${r.message}`);
  const t = r.plan?.task ?? '';
  console.log(t.slice(t.indexOf('[DATA elements')) || '(no maker input)');
}

// the concept step's gate: a concept must name a held family and mood
const { elementAskFaults, elementNote } = await import(
  '../../../tools/lib/concept-elements.mjs');
console.log('== writer note\n' + elementNote());
console.log('== gate faults, three stand-in concepts');
console.log(elementAskFaults([{ id: 'a', elementFamily: 'buttons',
  elementMood: 'calm' }, { id: 'b', elementFamily: 'sofas',
  elementMood: 'loud' }, { id: 'c' }]).join('\n'));
console.log('== order places a style system and a shader: both required');
console.log(elementAskFaults([{ id: 'd', elementFamily: 'buttons',
  elementMood: 'calm' }], { blocks: ['style-system', 'shader-ink'] })
  .join('\n'));
