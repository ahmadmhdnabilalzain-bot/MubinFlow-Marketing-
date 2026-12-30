// Puts a copy of a website order in `dir` with the stand-in brief and
// copy filed on it, for a free run of the real build step (no paid
// call). The order given is never changed.
import { approveAsStandIn } from
  '../fixtures/site-client-approval.mjs';
import { pagesCopyFixture } from
  '../fixtures/site-pages-copy.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { pickedIdOf } from './concept-set.mjs';
import { SCREENS, briefFixture, copyFixture } from './site-build-fixture.mjs';
import { byLanguage } from './site-page-text.mjs';
import { ownSite } from './own-site.mjs';
import { plantedDir, plantScreens } from './planted-screens.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '..', '..');
const CLIENT = path.join(ROOT, 'docs/briefs/site-v3-client');

// the samples say the same stand-in lines on every page, which the SEO
// gate refuses: each page's lines name it. The app's button is left as the
// document has it: changed here, a fault in it was found only when paid.
const named = (text, name) => text.split('\n').map((line) => (
  !line.trim() || /^(#\s|---|MubinFlow is made|DET |©)/.test(line)
    ? line : `${line} (${name})`)).join('\n');

// the client's filed Marketing line names AI twice; the word rule allows
// once on a page, so the free run words the second one differently
const oneAi = (text) => text.replace('named in AI answers',
  'named in search answers');

function distinct({ body }) {
  const filed = byLanguage('website-copy', body);
  return { body: { ...filed, pages: filed.pages.map((page) => {
    const name = page.path.replace(/\W+/g, ' ').trim() || 'home';
    const tag = (v) => `${v} (${name})`;
    const text = Object.fromEntries(Object.entries(page.text)
      .map(([code, t]) => [code, { seoTitle: tag(t.seoTitle),
        seoDescription: tag(t.seoDescription), body: named(code === 'en'
          ? oneAi(t.body) : t.body, name) }]));
    return { ...page, text };
  }) } };
}

const MARKETING = ['marketing-content-calendar', 'marketing-concepts'];

// a sample written before the form's own words were part of the copy
const withForm = (doc) => {
  doc.body.contactForm ??= pagesCopyFixture().contactForm;
  return doc;
};

// the accounts the owner confirmed, from the client's own site source
const SOCIAL = [
  ['linkedin', 'https://www.linkedin.com/company/quotesdone/'],
  ['instagram', 'https://www.instagram.com/quotesdone.technologies'],
  ['tiktok', 'https://www.tiktok.com/@quotesdone.technologies'],
  ['youtube', 'https://youtube.com/@quotesdone.technologies'],
  ['facebook', 'https://www.facebook.com/share/1Bm84ttJGy/'],
].map(([platform, url]) => ({ platform, url }));

/** { file, order, deps } for the build maker. */
export function standInOrder(dir, job = path.join(ROOT, ownSite()),
  { samples } = {}) {
  fs.mkdirSync(path.join(dir, 'docs'), { recursive: true });
  const write = (name, v) => {
    const f = path.join(dir, 'docs', name);
    fs.writeFileSync(f, JSON.stringify(v, null, 1));
    return f;
  };
  const concept = JSON.parse(fs.readFileSync(path.join(job,
    'docs/website-concept.json'), 'utf8'));
  // `samples`: the site documents' own sample brief and copy, built with
  // the concept's screens as signed
  const sample = (name) => JSON.parse(fs.readFileSync(path.join(samples,
    `${name}.json`), 'utf8'));
  if (!samples) concept.body.landingConcepts[0].screenIds = SCREENS;
  const order = plantScreens(JSON.parse(fs.readFileSync(
    path.join(job, 'order.json'), 'utf8')));
  // the order's card pick (4yg) names the concept to build
  const picked = pickedIdOf(order);
  if (picked) concept.body.landingConcepts[0].id = picked;
  order.records.push(...[['website-concept', concept], ['website-brief',
    samples ? sample('website-brief') : { body: briefFixture() }],
  ['website-copy', samples ? withForm(distinct(sample('website-copy')))
    : { body: copyFixture() }]]
    .map(([artifact, doc]) => ({ artifact, kind: 'make', done: true, talks: [],
      files: [write(`${artifact}.json`, doc)] })));
  approveAsStandIn(order);
  order.origin = 'https://mubinflow.ae';
  // a test kit's own copy of the order; the intake wrote the real one
  Object.assign(order, { brand: { ...order.brand, name: 'MubinFlow' } });
  // the business that receives the form's enquiries
  order.legalName = 'QuotesDone Technologies';
  order.socialLinks = SOCIAL;
  // the lab's intake was filed before uploads carried the door's mark, so
  // its names would be refused: the kit's order takes no upload from it
  delete order.intake;
  order.screensDir = path.join(CLIENT, 'screens/insurance-brokers');
  // the second product's screens, registered as the order's own
  if (samples) order.screenAssets = MARKETING.map((id) => ({ id,
    product: 'MubinFlow - Marketing',
    file: path.join(ROOT, plantedDir(), `${id}.png`) }));
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify(order, null, 1));
  return { file, order, deps: { brandDir: path.join(CLIENT, 'brand'),
    jobsRoot: path.join(dir, 'jobs') } };
}
