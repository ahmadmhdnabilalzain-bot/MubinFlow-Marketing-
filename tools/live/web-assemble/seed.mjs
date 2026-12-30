// The stand-in order of the R2 live proof: a fictional UAE business,
// its order file at the build step. The picture and design steps are
// filed records (each is its own unit with its own proof); the four
// site documents are made by the flow's own `make` with stand-ins, and
// the build step runs through the flow's own port. Nothing is a
// client's.
import 'tsx';
import { jobHome } from '../../lib/job-home.mjs';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { conceptFingerprint } from '../../lib/concept-fingerprint.mjs';
import { createRequire } from 'node:module';

export const STAND_IN = { client: 'stand-in-marsa', name: 'Marsa Roasters',
  origin: 'https://marsa-roasters.example' };

const INTAKE = { brief: { businessName: 'Marsa Roasters',
  city: 'Dubai, Al Quoz', summary: 'A small coffee roastery in Al Quoz, '
    + 'Dubai. It roasts single-origin beans every Thursday and sells them '
    + 'by the bag online and at the roastery door.',
  goal: 'Sell the monthly subscription and fill Saturday cupping seats.',
  audience: 'Home coffee drinkers and offices in Dubai and Abu Dhabi.',
  tone: 'Warm, precise, never loud. Calm and craft-led.',
  languages: 'English page; an Arabic page is a second file.' },
deliverables: { list: ['One English landing page that shows the name '
  + 'Marsa Roasters in its header, a hero, three sections and a footer.'] },
transcript: 'Owner: we roast every Thursday and ship fresh. We want people '
  + 'to take the monthly bag and to book a Saturday cupping seat. The '
  + 'name on the page is Marsa Roasters.' };

/** What a confirmed intake states and the documents are written from. */
const FLOOR = { pages: { value: 'Home.' },
  action: { value: 'Send the order form' },
  contact: { value: 'The owner, on +971 4 000 0000' },
  domain: { value: 'marsa-roasters.example, to be connected' },
  enquiries: { value: 'The order form, to the owner\'s email' } };

export const CONCEPT = { id: 'c1', name: 'Thursday roast',
  headline: 'Roasted on Thursday / محمّصة يوم الخميس',
  centralIdea: 'Every bag is roasted on a Thursday and shipped fresh.',
  palette: ['1F1A17', 'F2E8DC', 'C9803A'], layout: ['header with the '
    + 'wordmark Marsa Roasters', 'hero', 'the roast', 'subscription',
  'cupping'], heroTreatment: 'The client\'s own picture of the roast '
    + 'sits behind the large headline, and the roast section is a plain '
    + 'ground. The footer band carries the word Marsa formed by '
    + 'particles: place the block particle-form with the word Marsa. '
    + 'Each block holds its real text as the fallback.',
  lookAndFeel: 'Warm paper tones, deep roast brown, one copper accent; '
    + 'quiet motion, large type. Dark text on light, light on dark.' };

/** Writes the order folder; returns the order file's path. */
export function seedOrder(out, given = {}) {
  // a bare concept (the earlier calls) or
  // { intake, concept, standIn, docs }: the site documents to make
  const c = given.centralIdea ? { concept: given } : given;
  const INTAKE_ = c.intake ?? INTAKE, CONCEPT_ = c.concept ?? CONCEPT;
  const ME = c.standIn ?? STAND_IN;
  const dir = path.join(out, 'order');
  fs.mkdirSync(dir, { recursive: true });
  const w = (n, v) => {
    const f = path.join(dir, n);
    fs.writeFileSync(f, typeof v === 'string' ? v : JSON.stringify(v));
    return f;
  };
  // a signed, confirmed intake: what the documents are written from
  const intake = w('intake.json', { floor: FLOOR, order: 'o-stand-in',
    signedBy: 'account-manager', clientConfirmedAt: '2026-12-20',
    ...INTAKE_, deliverables: { confirmedAt: '2026-12-20',
      ...INTAKE_.deliverables } });
  const b = INTAKE_.brief;
  const read = w('business-read.md', `# Business read\n\n${b.summary}\n`
    + `\nName: ${b.businessName}\nGoal: ${b.goal}\n`
    + `Audience: ${b.audience}\n`);
  const doc = w('concept.json', { body: { landingConcepts: [CONCEPT_] } });
  // the one preview made of the concept picked: the build takes its print
  const picture = w('c1-preview.txt', 'the stand-in picture of c1');
  const preview = w('preview.json', { body: {
    fingerprint: conceptFingerprint([CONCEPT_]), previews: [
      { concept: 'c1', image: picture, outcome: 'passed' }] } });
  const rec = (artifact, kind = 'make') => ({ artifact, kind, done: true,
    role: 'stand-in', orderFileVersion: 1 });
  // the council's record the concept stands on, then the steps already
  // signed (the brief is made and signed by the flow, with the site docs)
  const signed = ['council-record', 'website-concept',
    'website-concept-pictures', 'website-visuals', 'website-design',
    'website-motion-choice', 'brand-guidelines'];
  const order = { client: ME.client, sector: 'food-drink',
    brand: { kind: 'existing', name: ME.name }, orderVersion: 1,
    // the client's language answer (5bf): an English page; no Arabic is
    // written here, so the trade name stays in Latin letters
    languages: ['en'],
    names: { en: ME.name, ar: ME.name, arKept: true },
    orderId: 'o-stand-in',
    job: 'C-0001-J001', jobNumber: 'INT-w-reach-web-assemble',
    payments: [{ order: 'o-stand-in', paid: true }],
    spend: { cap: 3 }, intake: { file: intake },
    businessRead: { file: read, version: 1, writtenBy: 'strategist',
      signedBy: 'creative-director' },
    motion: { motion: 'live-3d' }, picks: [{ pick: 'c1' }], signed,
    records: [rec('council-record'),
      { ...rec('website-concept'), files: [doc] },
      { ...rec('concept-preview'), files: [preview] },
      ...signed.slice(2).map((s) => rec(s))] };
  const file = w('order.json', order);
  makeSiteDocs(file, path.join(out, 'jobs'), order.jobNumber, c.docs);
  return file;
}

function makeSiteDocs(file, jobsRoot, jobNumber, docs) {
  fs.mkdirSync(jobHome(jobsRoot, jobNumber),
    { recursive: true });
  // the order folder is the job folder, as a real order's is: the door
  // reads the brief the flow filed there
  const { orderId } = JSON.parse(fs.readFileSync(file, 'utf8'));
  fs.symlinkSync(path.dirname(file), path.join(jobsRoot, orderId));
  const kit = path.join(import.meta.dirname, 'site-docs-make-testkit.mjs');
  const run = spawnSync(process.execPath,
    ['--import', 'tsx', kit, file, jobsRoot,
      ...(docs ? [jobNumber, docs] : [])], { encoding: 'utf8' });
  if (run.status !== 0) {
    throw new Error(`site documents: ${run.stdout}${run.stderr.slice(-900)}`);
  }
}

/** The one stand-in picture of the order (the picture steps are not
 * run: no fal call): a drawn 1200x630 card made in headless Chromium. */
export async function standInPicture(out,
  name = 'marsa-roasters-copper-coffee-bean.png') {
  const req = createRequire(path.resolve('packages/site-runtime/package.json'));
  const { chromium } = req('playwright-core');
  const { findChromium } = await import(
    '../../../packages/site-look/src/chromium.ts');
  const b = await chromium.launch({ executablePath: await findChromium() });
  const page = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent('<body style="margin:0;background:#1f1a17;'
    + 'display:grid;place-items:center;height:630px"><div style="width:'
    + '420px;height:420px;border-radius:50%;background:radial-gradient('
    + 'circle at 35% 30%,#e7b27a,#c9803a 55%,#6b3b12)"></div></body>');
  const f = path.join(out, 'order', name);
  await page.screenshot({ path: f });
  await b.close();
  return f;
}
