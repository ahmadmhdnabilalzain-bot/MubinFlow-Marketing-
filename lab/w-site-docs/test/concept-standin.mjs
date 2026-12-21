// The signed concept stood in from the picked card, in the proof copy
// only: signing website-concept is W-CARDS-4's step, not this work's.
import fs from 'node:fs';
import path from 'node:path';
import { brandHeader } from '../../../tools/lib/make-concept.mjs';
import { cardConcept, pickedCard }
  from '../../../tools/lib/concept-expand.mjs';

export async function conceptStandIn(file) {
  const order = JSON.parse(fs.readFileSync(file, 'utf8'));
  const rule = await import('../../../packages/contract/src/index.ts');
  const concept = cardConcept(order, pickedCard(order), brandHeader(order),
    rule);
  const doc = path.join(path.dirname(file), 'docs',
    'website-concept-picked.json');
  fs.writeFileSync(doc, JSON.stringify({ body: { landingConcepts:
    [concept] } }, null, 2));
  order.records.push({ artifact: 'website-concept', kind: 'make',
    role: 'creative-director', files: [doc] });
  order.signed.push('website-concept');
  fs.writeFileSync(file, `${JSON.stringify(order, null, 2)}\n`);
  console.log(`picked ${concept.id}: "${concept.headline}"`);
}
