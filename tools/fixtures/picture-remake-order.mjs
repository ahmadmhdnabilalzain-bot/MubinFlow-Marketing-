// A scratch client order standing where a picture step is made: used by
// the remake's test and rehearsal. English headline only.
import fs from 'node:fs';
import path from 'node:path';

const FIVE = ['i1', 'i2', 'i3', 'i4', 'i5'];
const SIGNED = ['council-record', 'website-concept',
  'website-concept-pictures'];

export function orderAtPictures(dir, records) {
  const concept = path.join(dir, 'concept.json');
  fs.writeFileSync(concept, JSON.stringify({ body: { landingConcepts: [
    { id: 'i3', headline: 'Scratch headline' }] } }));
  return { client: 'c', brand: { kind: 'existing' }, orderVersion: 1,
    job: 'client', orderId: 'o1', pictures: 5, shortlist: FIVE,
    payments: [{ order: 'o1', paid: true }], spend: { cap: 3 },
    intake: { standIn: 'scratch brief' }, signed: SIGNED,
    picks: [{ pick: 'i3', order: FIVE, by: { role: 'owner' } }],
    records: [...['council-record', 'concept-preview',
      'website-concept-pictures'].map((artifact) =>
      ({ artifact, kind: 'sign-off' })), { artifact: 'website-concept',
      kind: 'sign-off', files: [concept] }, ...records] };
}
