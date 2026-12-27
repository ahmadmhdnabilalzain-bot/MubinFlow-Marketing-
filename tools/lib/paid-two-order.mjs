// A made website order with a signed concept and a wordmark, for the
// two-runs test.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';
import { PNG } from './preview-testkit.mjs';

export function websiteOrder(
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'web-two-'))) {
  fs.mkdirSync(dir, { recursive: true });
  const doc = path.join(dir, 'concept.json');
  fs.writeFileSync(doc, JSON.stringify({ body: { landingConcepts: [{
    id: 'c1', centralIdea: 'one idea', palette: ['112233'],
    layout: ['hero'], heroTreatment: 'glass', lookAndFeel: 'calm' }] } }));
  const file = path.join(dir, 'order.json');
  writeAtomic(file, JSON.stringify({ client: 'c', orderId: 'o1',
    brand: { kind: 'existing' }, orderVersion: 1,
    signed: ['website-concept'], picks: [], spend: { cap: 3 },
    payments: [{ order: 'o1', paid: true }], records: [
      { artifact: 'council-record' }, { artifact: 'concept-preview' },
      { artifact: 'website-concept', files: [doc] }] }));
  const wordmark = path.join(dir, 'wm.png');
  fs.writeFileSync(wordmark, PNG);
  return { dir, file, wordmark, log: path.join(dir, 'fal.log') };
}
