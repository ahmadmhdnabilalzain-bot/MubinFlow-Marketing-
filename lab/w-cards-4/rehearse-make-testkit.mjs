// Rehearsal (LEDGER 4kg, 4sm): four orders, each to where it should
// end: a command-line card order (a copy of the real one), an app card
// order, a five-concept copy and a logo-only order with no concepts.
// Stand-ins only, USD 0; the real order is only read.
//   node --import tsx lab/w-cards-4/rehearse-make-testkit.mjs
import '../../tools/lib/gate-testkit.mjs';
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { filed, main, makeDeps, needsOf, refusals }
  from '../../tools/visual-flow.mjs';
import { makeDispatch } from '../../tools/lib/visual-flow-make.mjs';
import { makePre } from '../../tools/lib/website-order-port.mjs';
import { inOrder, readText, says, writesRead } from
  '../../tools/lib/make-testkit.mjs';
import { runBound } from '../../tools/lib/website-steps.mjs';
import { ownerJudges } from '../../tools/lib/judge-by.mjs';
import { stateOf } from '../../tools/lib/website-state.mjs';
import { conceptOf, makersFor } from '../../tools/lib/website-makers.mjs';
import { config as loopOf, stepAsk } from
  '../../tools/lib/gen-loop-testkit.mjs';
import { arabicPart } from '../../tools/lib/arabic-headlines.mjs';
import { websiteOrderPort } from
  '../../tools/lib/website-order-port.mjs';
import { takeLockedPick } from '../../tools/lib/pick-lock.mjs';
import { cardOrder, standInDeps } from
  '../../tools/lib/card-steps-testkit.mjs';
import { beforeConcept } from '../../tools/lib/cards-test-kit.mjs';
import * as fx from './fixtures.mjs';

const REAL = 'jobs/mubinflow-ae-site';
const AT = '2026-12-21T10:00:00+04:00';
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

/** The pictures of five: signed, then the owner picks among them. */
async function fivePictures(file) {
  const pics = await fx.picturesDoc();
  const ids = pics.body.concepts.map((c) => c.id);
  await sign(file, 'website-concept-pictures', pics, {}, ids);
  const order = [pics.body.choice.winner,
    ...ids.filter((i) => i !== pics.body.choice.winner)];
  await move(file, 'owner picks among five', 'pick', { pick: order[0],
    order, turnedDown: [], comments: '', by: { name: 'owner',
      role: 'owner' } });
}

/** The pictures of a card order: code files the card's own picture. */
async function cardPictures(file) {
  process.exitCode = 0;
  await main(['make', file, 'website-concept-pictures']);
  if (process.exitCode) throw new Error('card pictures were refused');
  const rec = fx.read(file).records.at(-1);
  say(`pictures filled by code: model ${rec.model}, USD ${rec.costUsd}`);
  at(file, 'website-concept-pictures');
}

/** The read the pictures step needs, made by the flow's own
 * prerequisite and `make`, with a scripted writer and signer. */
async function makeRead(file) {
  const job = 'INT-rehearsal';
  fs.mkdirSync(path.join(process.env.MF_JOBS_ROOT, 'internal', job),
    { recursive: true });
  const flow = { main: () => makeDispatch('make', file, 'business-read',
    { 'job-number': job }, { ...makeDeps(), root: process.cwd(),
      session: inOrder(writesRead(readText()),
        says('VERDICT: approved\nGrounded.')) }) };
  const stop = await makePre(flow, file, 'website-visuals', job);
  if (stop) throw new Error(`business read: ${stop.message}`);
  say('business read: made by the flow before the pictures');
}

/** What a confirmed intake states and the site documents need. */
const FLOOR = { pages: { value: 'Home.' },
  action: { value: 'Send the order form' },
  contact: { value: 'The owner, on +971 4 000 0000' },
  domain: { value: 'acme-clinics.example, to be connected' },
  enquiries: { value: 'The order form, to the owner\'s email' } };

/** The approved brief states each product's own action. */
const withActions = (body) => ({ ...body, constraintsAndPermits: {
  ...body.constraintsAndPermits, claimsRestrictions: [
    ...body.constraintsAndPermits?.claimsRestrictions ?? [],
    ...body.offerAndSalesProcess.heroStock.map((s) =>
      `${s.product.split(' - ').at(-1)}: the action is to contact us`)] } });

/** What the app holds for the made-up order: the brief the client
 * approved, filed on its docs (order-inputs), and its intake. */
function fileBrief(file) {
  const to = path.join(path.dirname(file), 'docs', 'client-brief.json');
  if (fs.existsSync(to)) return;
  const order = fx.read(file);
  const rec = order.records.findLast((r) => r.artifact === 'client-brief');
  const date = AT.slice(0, 10);
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fx.write(to, { envelope: { artifact: 'client-brief', version: 1, date,
    status: 'signed-off', signOff: { by: 'account-manager', date },
    clientApproval: { name: 'client', role: 'client', date,
      proof: 'the made-up order: approved in the app' } },
  body: withActions(fx.read(rec.files[0]).body) });
  fx.write(order.intake.file, { floor: FLOOR, order: order.orderId, uploads: [],
    signedBy: 'account-manager', clientConfirmedAt: date,
    deliverables: { confirmedAt: date, list: ['One landing page.'] } });
  fx.write(file, { ...order, records: order.records.map((r) =>
    (r === rec ? { ...r, files: [to] } : r)) });
}

/** An order its owner judges keeps its signed concept, and its copy is
 * not made here; a client's card order now has the copy made. */
const BY_HAND = ['website-copy'];
const SIDE = ['website-brief', 'measurement-plan', 'arabic-brand-sheet'];

function signByHand(file, docs, why) {
  const order = fx.read(file);
  const due = docs.filter((a) => !order.signed.includes(a));
  if (due.length === 0) return;
  fx.write(file, { ...order, signed: [...order.signed, ...due] });
  say(`marked signed by hand (${why}): ${due.join(', ')}`);
}

/** The documents beside the design. A client's order has them made by
 * the flow's `make` and the client's one approval, in the stand-in
 * kit's own process (4tr). An order its owner judges stays by hand:
 * its plan stands at in-review and no stand-in answers for the owner. */
function makeSiteDocs(file) {
  if (ownerJudges(fx.read(file))) {
    signByHand(file, SIDE, 'the owner judges this order');
    return signByHand(file, BY_HAND, 'the owner judges this order');
  }
  fileBrief(file);
  const before = fx.read(file).signed;
  const job = 'INT-rehearsal';
  const { orderId } = fx.read(file);
  fs.mkdirSync(path.join(process.env.MF_JOBS_ROOT, 'internal', job),
    { recursive: true });
  if (orderId) {
    const link = path.join(process.env.MF_JOBS_ROOT, orderId);
    fs.rmSync(link, { force: true });
    fs.symlinkSync(path.dirname(file), link);
  }
  execFileSync('node', ['--import', 'tsx',
    'tools/live/web-assemble/site-docs-make-testkit.mjs', file,
    process.env.MF_JOBS_ROOT, job, [...SIDE, ...BY_HAND].join()],
  { encoding: 'utf8' });
  const made = fx.read(file).signed.filter((a) => !before.includes(a));
  say(`made and approved by the flow: ${made.join(', ')}`);
}

/** Pictures to a built page: one card or five. */
async function later(file, pictures) {
  await pictures(file);
  const who = fx.read(file).job === 'client' ? 'client' : 'owner';
  await move(file, 'motion choice: static', 'motion', { motion: 'static',
    by: { name: who, role: who } });
  const { picks } = fx.read(file);
  say(`picks on file: ${picks.length} (${picks.at(-1).pick})`);
  await makeRead(file);
  makeSiteDocs(file);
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
  const now = fx.read(file);
  // the real order names neither folder: set on the copy only
  const assets = path.resolve('docs/briefs/site-v3-client');
  fx.write(file, { ...now,
    screensDir: path.join(assets, 'screens/insurance-brokers'),
    brandDir: path.join(assets, 'brand') });
  say('screensDir and brandDir: set on the copy');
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

/** The real order as it stood before its concept: no pick, no showing. */
const fresh = (o) => ({ ...beforeConcept(o), picks: [], shown: [] });

/** A copy of the real order with no card: five concepts, signed. */
function fiveCopy(ids, arabic) {
  const dir = path.join(top, 'five');
  fs.cpSync(REAL, dir, { recursive: true });
  const file = path.join(dir, 'order.json');
  const o = fresh(fx.read(file));
  const doc = tmpFile({ body: { landingConcepts: ids.map((id) => ({ id,
    centralIdea: id, headline: `${id} / ${arabic}`, palette: ['112233'], layout: ['hero'],
    heroTreatment: 'x', lookAndFeel: 'calm' })) } });
  fx.write(file, { ...o, signed: [...o.signed, 'website-concept',
    'concept-preview'], records: [...o.records, { artifact:
    'website-concept', kind: 'sign-off', files: [doc] }, { artifact:
    'concept-preview', kind: 'sign-off', files: [] }] });
  return file;
}

/** Expands the picked card with stand-ins, signs it, goes on. Returns
 * the Arabic half of the stand-in's headline (none is written here). */
async function expandAndBuild(order) {
  const out = execFileSync('node', ['--import', 'tsx',
    'tools/visual-flow.mjs', 'cards-expand', order, '--rehearse'],
  { encoding: 'utf8' });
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
  await later(file, cardPictures);
  return arabicPart(concept.headline);
}

async function cliRun() {
  say('== 1. command-line card order: copy of the real order ==');
  const dir = path.join(top, 'cli');
  fs.cpSync(REAL, dir, { recursive: true });
  const file = path.join(dir, 'order.json');
  fx.write(file, fresh(fx.read(file)));
  await main(['owner-pick', file, path.join(dir, 'docs/card-pick.json'),
    '--by', 'owner']);
  const kept = fx.read(file).shown.findLast((e) =>
    e.step === 'concept-card-pick');
  say(`owner-pick: ${kept.picked} of ${kept.shown.length} cards shown`);
  return expandAndBuild(file);
}

/** The app's steps through the worker's own port, then the same. */
async function appRun() {
  say('== 2. app card order: made-up paid order ==');
  // the trade name kept in Latin letters (no Arabic is written here)
  const file = cardOrder({ jobNumber: 'job-1', names: {
    en: 'Acme Clinics', ar: 'Acme Clinics', arKept: true } });
  // the testkit order names an intake file it never writes
  fx.write(fx.read(file).intake.file, { uploads: [] });
  // and a brand with no origins: a real order records them at intake
  const made = fx.read(file);
  const from = 'client-upload';
  fx.write(file, { ...made, brand: { ...made.brand,
    confirmedByClient: true,
    logo: { ...made.brand.logo, from },
    colours: made.brand.colours.map((c) => ({ ...c, from })),
    tone: made.brand.tone.map((t) => ({ ...t, from })) } });
  const { deps } = standInDeps(file);
  const port = websiteOrderPort('acme', { 'job-1': file }, { main }, false,
    makersFor({ cards: deps }));
  for (const step of ['concept-cards', 'card-preview']) {
    const r = await port.run('acme', 'job-1', step);
    if (!r.ok) throw new Error(`${step}: ${r.message}`);
    at(file, step);
  }
  const shown = fx.read(file).shortlist;
  const taken = takeLockedPick(file, { pick: shown[0], order: shown,
    comments: '', by: { name: 'client' }, lockedAt: AT }, AT);
  say(`app pick: ${taken.status}; stored as the card pick ${
    fx.read(file).ownerPick.card.id}`);
  at(file, 'client picks a card');
  // as the app holds them before the concept: the approved brief and
  // the signed intake, which the card's lines are written from
  fileBrief(file);
  await expandAndBuild(file);
}

async function logoRun() {
  say('== 4. logo-only order: no concepts ==');
  const out = execFileSync('npx', ['vitest', 'run', '-c',
    'vitest.journeys.config.ts', 'tests/journeys/logo.test.ts'],
  { encoding: 'utf8' });
  say(out.split('\n').filter((l) => /Test Files|Tests /.test(l))
    .map((l) => l.trim()).join('; '));
}

const before = print();
const arabic = await cliRun();
await appRun();
say('== 3. five concepts: the same later steps ==');
const five = (await fx.packDoc()).body.concepts.map((c) => c.id);
const file = fiveCopy(five, arabic);
at(file, 'five signed concepts');
await later(file, fivePictures);
await logoRun();
say(`real order unchanged: ${before === print()}`);
