// Rehearsal (LEDGER 4kg, 4sm): a copy of the real order goes from the
// card expansion to a built page, then one five-concept copy goes the
// same way. Stand-ins only, USD 0; the real order is only read.
//   node --import tsx lab/w-cards-4/rehearse.mjs
import '../../tools/lib/gate-testkit.mjs';
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { filed, main, needsOf, refusals } from '../../tools/visual-flow.mjs';
import { runBound } from '../../tools/lib/website-steps.mjs';
import { stateOf } from '../../tools/lib/website-state.mjs';
import { conceptOf, makersFor } from '../../tools/lib/website-makers.mjs';
import { config as loopOf, stepAsk } from
  '../../tools/lib/gen-loop-testkit.mjs';
import { arabicPart } from '../../tools/lib/arabic-headlines.mjs';
import * as fx from './fixtures.mjs';

const REAL = 'jobs/mubinflow-ae-site';
const print = () => crypto.createHash('sha256').update(fs.readFileSync(
  path.join(REAL, 'order.json'))).digest('hex').slice(0, 16);
const top = fs.mkdtempSync(path.join(os.tmpdir(), 'w-cards-4-'));
process.env.MF_JOBS_ROOT = path.join(top, 'jobs');
process.env.MF_SPEND_ROOT = path.join(top, 'spend');
const say = (s) => console.log(s);
const tmpFile = (v) => {
  const f = path.join(fs.mkdtempSync(path.join(top, 'r-')), 'r.json');
  fx.write(f, v);
  return f;
};
const at = (file, what) => say(`${what.padEnd(34)} -> next: ${
  stateOf(fx.read(file)).step}`);

/** A client move, through the flow's own command. */
async function move(file, label, cmd, choice) {
  process.exitCode = 0;
  await main([cmd, file, tmpFile(choice)]);
  if (process.exitCode) throw new Error(`${label} was refused`);
  at(file, label);
}

/** The sign-off's own gates and filing. The `step` command itself is
 * refused by the owner's judging hold (4oj), which stays. */
async function sign(file, artifact, doc, extra, ids = []) {
  await fx.standInVerdicts(file, artifact, ids);
  const order = fx.read(file);
  const rec = fx.signOff(order, artifact, extra);
  const { needs, producer, row } = needsOf(artifact, order);
  const bad = refusals(order, rec, doc, needs, producer, row);
  if (bad.length > 0) {
    throw new Error(`sign-off ${artifact}: ${bad.join(' | ')}`);
  }
  fx.write(file, filed(order, rec, doc ?? undefined));
  at(file, `sign-off ${artifact}`);
}

const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0, 0]);
const wordmark = path.join(top, 'wm.png');
fs.writeFileSync(wordmark, png);
const answer = (text) => stepAsk(async () => ({ text, costUsd: 0,
  model: 'claude-sonnet-5-5' }));
const makers = (text) => makersFor({ live: true, wordmark,
  loop: loopOf(false), ask: answer(text), lab: async () => null,
  harden: false, image: async () => ({ png, costUsd: 0 }),
  // the Arabic editor's stand-in (no seat is asked in a rehearsal)
  arabicGate: async () => ({ approved: true,
    models: ['claude-stand-in'] }) });

async function bound(file, step, text = 'a picture prompt') {
  const r = await runBound(step, { file, flow: { main }, jobNumber:
    'INT-rehearsal', makers: makers(text) });
  if (!r.ok) throw new Error(`${step}: ${r.message}`);
  const rec = fx.read(file).records.findLast((x) => x.artifact === step);
  at(file, `${step} made (design ${rec.design})`);
}

/** Pictures to a built page: the same calls for one concept and five. */
async function later(file, card) {
  const pics = await fx.picturesDoc(card);
  const { MarketingWebsiteConceptPictures: contract } = await import(
    '../../packages/contract/src/index.ts');
  contract.parse(pics);
  const ids = pics.body.concepts.map((c) => c.id);
  say(`pictures document passes the contract: ${ids.length} concept(s)`);
  await sign(file, 'website-concept-pictures', pics, {}, ids);
  if (!card) {
    const order = [pics.body.choice.winner,
      ...ids.filter((i) => i !== pics.body.choice.winner)];
    await move(file, 'owner picks among five', 'pick', { pick: order[0], order,
      turnedDown: [], comments: '', by: { name: 'owner', role: 'owner' } });
  }
  await move(file, 'motion choice: static', 'motion', { motion: 'static',
    by: { name: 'owner', role: 'owner' } });
  const { picks } = fx.read(file);
  say(`picks on file: ${picks.length} (${picks.at(-1).pick})`);
  // the copy has no make step on any path (not in MAKEABLE)
  const o = fx.read(file);
  fx.write(file, { ...o, signed: [...o.signed, 'website-copy'] });
  say('website-copy: marked signed by hand (no make step exists)');
  for (const step of ['website-visuals', 'website-design']) {
    await bound(file, step);
    const o = fx.read(file);
    // an owner-judged order passes its made steps on (4xe)
    if (o.signed.includes(step)) continue;
    await sign(file, step, step === 'website-design' ? { body: { brand: {
      logo: [o.brand.logo.file].flat()[0],
      colours: o.brand.colours.map((c) => c.hex) } } } : null,
    { design: picks.at(-1).pick });
  }
  // documents beside the design that no step here makes
  const now = fx.read(file);
  const missing = needsOf('website-build', now).needs
    .filter((n) => !now.signed.includes(n));
  // the real order names neither folder: set on the copy only
  const assets = path.resolve('docs/briefs/site-v3-client');
  fx.write(file, { ...now, signed: [...now.signed, ...missing],
    screensDir: path.join(assets, 'screens/insurance-brokers'),
    brandDir: path.join(assets, 'brand') });
  say('screensDir and brandDir: set on the copy');
  say(`marked signed by hand: ${missing.join(', ')}`);
  await bound(file, 'website-build', fx.PAGE);
  await reviewStands(file);
  const built = fx.read(file).records.findLast((r) =>
    r.artifact === 'website-build');
  say(`built page: ${built.files[0].split('/').slice(-2).join('/')}`);
}

/** The review of the build is the owner's approval: asked, not given. */
async function reviewStands(file) {
  say(`review: the order waits at "${stateOf(fx.read(file)).step}"`);
}

/** A copy of the real order with no card: five concepts, signed. */
function fiveCopy(ids, arabic) {
  const dir = path.join(top, 'five');
  fs.cpSync(REAL, dir, { recursive: true });
  const file = path.join(dir, 'order.json');
  const { ownerPick, ...o } = fx.read(file);
  const doc = tmpFile({ body: { landingConcepts: ids.map((id) => ({ id,
    centralIdea: id, headline: `${id} / ${arabic}`, palette: ['112233'], layout: ['hero'],
    heroTreatment: 'x', lookAndFeel: 'calm' })) } });
  fx.write(file, { ...o, signed: [...o.signed, 'website-concept',
    'concept-preview'], records: [...o.records, { artifact:
    'website-concept', kind: 'sign-off', files: [doc] }, { artifact:
    'concept-preview', kind: 'sign-off', files: [] }] });
  return file;
}

async function cardRun() {
  say('== card path: copy of the real order ==');
  const out = execFileSync('node', ['--import', 'tsx',
    'tools/visual-flow.mjs', 'cards-expand', `${REAL}/order.json`,
    '--rehearse'], { encoding: 'utf8' });
  say(out.trim().split('\n').filter((l) => /RECORDED|REHEARSAL|AWAIT/
    .test(l)).map((l) => l.replace(/ in \/\S+/, ' in a copy')).join('\n'));
  const file = path.join(out.match(/REHEARSAL \(USD 0\) in (\S+)/)[1],
    'order.json');
  at(file, 'expansion');
  const rec = fx.read(file).records.findLast((r) =>
    r.artifact === 'website-concept');
  const doc = fx.read(rec.files[0]);
  say(`concepts in the document: ${doc.body.landingConcepts.length}`);
  // makers read the concept from the newest record: it names the file
  await sign(file, 'website-concept', doc, { files: rec.files });
  const concept = conceptOf(fx.read(file));
  await later(file, concept);
  // the stand-in's Arabic half, reused: none is written here
  return arabicPart(concept.headline);
}

const before = print();
const arabic = await cardRun();
say('== five concepts: the same later steps ==');
const five = (await fx.packDoc()).body.concepts.map((c) => c.id);
const file = fiveCopy(five, arabic);
at(file, 'five signed concepts');
await later(file, null);
say(`real order unchanged: ${before === print()}`);
