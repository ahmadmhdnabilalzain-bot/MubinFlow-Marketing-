// Puts a copy of a website order in `dir` with the stand-in brief and
// copy filed on it, for a free run of the real build step (no paid
// call). The order given is never changed.
import fs from 'node:fs';
import path from 'node:path';
import { pickedIdOf } from './concept-set.mjs';
import { SCREENS, briefFixture, copyFixture } from './site-build-fixture.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '..', '..');
const CLIENT = path.join(ROOT, 'docs/briefs/site-v3-client');

/** { file, order, deps } for the build maker. */
export function standInOrder(dir, job = path.join(ROOT,
  'jobs/mubinflow-ae-site')) {
  fs.mkdirSync(path.join(dir, 'docs'), { recursive: true });
  const write = (name, v) => {
    const f = path.join(dir, 'docs', name);
    fs.writeFileSync(f, JSON.stringify(v, null, 1));
    return f;
  };
  const concept = JSON.parse(fs.readFileSync(path.join(job,
    'docs/website-concept.json'), 'utf8'));
  concept.body.landingConcepts[0].screenIds = SCREENS;
  const order = JSON.parse(fs.readFileSync(path.join(job, 'order.json'),
    'utf8'));
  // the order's card pick (4yg) names the concept to build
  const picked = pickedIdOf(order);
  if (picked) concept.body.landingConcepts[0].id = picked;
  order.records.push(...[['website-concept', concept], ['website-brief',
    { body: briefFixture() }], ['website-copy', { body: copyFixture() }]]
    .map(([artifact, doc]) => ({ artifact, kind: 'make', done: true,
      files: [write(`${artifact}.json`, doc)] })));
  order.origin = 'https://mubinflow.ae';
  order.brand = { ...order.brand, name: 'MubinFlow' };
  // the business that receives the form's enquiries
  order.legalName = 'QuotesDone Technologies';
  order.screensDir = path.join(CLIENT, 'screens/insurance-brokers');
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify(order, null, 1));
  return { file, order, deps: { brandDir: path.join(CLIENT, 'brand'),
    jobsRoot: path.join(dir, 'jobs') } };
}
