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
import { madeSiteOrder } from './made-site.mjs';

// the samples say the same stand-in lines on every page, which the SEO
// gate refuses: each page's lines name it. The app's button is left as the
// document has it: changed here, a fault in it was found only when paid.
const named = (text, name) => text.split('\n').map((line) => (
  !line.trim() || /^(#\s|---|Nakhla is made|Made-up Licence|©)/.test(line)
    ? line : `${line} (${name})`)).join('\n');

function distinct({ body }) {
  const filed = byLanguage('website-copy', body);
  return { body: { ...filed, pages: filed.pages.map((page) => {
    const name = page.path.replace(/\W+/g, ' ').trim() || 'home';
    const tag = (v) => `${v} (${name})`;
    const text = Object.fromEntries(Object.entries(page.text)
      .map(([code, t]) => [code, { seoTitle: tag(t.seoTitle),
        seoDescription: tag(t.seoDescription), body: named(t.body,
          name) }]));
    return { ...page, text };
  }) } };
}

const SECOND = ['bookings-day', 'bookings-form'];

// a sample written before the form's own words were part of the copy
const withForm = (doc) => {
  doc.body.contactForm ??= pagesCopyFixture().contactForm;
  return doc;
};

// the made client's own accounts
const SOCIAL = [['linkedin', 'https://www.linkedin.com/company/nakhla-made/'],
  ['instagram', 'https://www.instagram.com/nakhla.made']]
  .map(([platform, url]) => ({ platform, url }));

// the made website order the copy is put on when none is given
const MADE = (await madeSiteOrder()).dir;

/** { file, order, deps } for the build maker. */
export function standInOrder(dir, job = MADE,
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
  const order = JSON.parse(fs.readFileSync(path.join(job, 'order.json'),
    'utf8'));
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
  order.origin = 'https://nakhla.example';
  // a test kit's own copy of the order; the intake wrote the real one
  Object.assign(order, { brand: { ...order.brand, name: 'Nakhla' } });
  // the business that receives the form's enquiries
  order.legalName = 'Nakhla Software';
  order.socialLinks = SOCIAL;
  order.screensDir = path.join(job, 'screens');
  // the second product's screens, registered as the order's own
  if (samples) order.screenAssets = SECOND.map((id) => ({ id,
    product: 'Nakhla - Bookings', demo: true,
    file: path.join(job, 'screens', `${id}.png`) }));
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify(order, null, 1));
  return { file, order, deps: { brandDir: path.join(job, 'brand'),
    jobsRoot: path.join(dir, 'jobs') } };
}
