// Live run of the website order (LEDGER 4lm, 4lo, 4lc, 4kg): the real
// flow tool, on temporary copies, no paid call. One client case (an
// upgrade of an existing site, the client picks, chooses motion, pays)
// and our own case (the owner picks, the stand-in replaces the chat and
// the payment). Every skipped step shows its REFUSED line.
// Run: node lab/w-order-wiring/run.mjs > lab/w-order-wiring/output.txt
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..', '..');
const tool = path.join(root, 'tools', 'visual-flow.mjs');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'order-wiring-'));
const order = path.join(tmp, 'order.json');
const join = (v) => Array.isArray(v) ? v.map(join) : v && typeof v ===
  'object' ? (v.$lines ? v.$lines.map(join).join(' ') : Object.fromEntries(
    Object.entries(v).map(([k, x]) => [k, join(x)]))) : v;
const fixture = (id) => join(JSON.parse(fs.readFileSync(path.join(root,
  `packages/contract/tests/fixtures/marketing/${id}.json`), 'utf8')));
const rec = (artifact, o = {}) => ({ artifact, role: 'creative-director',
  kind: 'sign-off', orderFileVersion: 1, points: [], costUsd: 0,
  reviewFile: 'lab/gaps/U03/review.md', ...o });
const say = (label, r) => console.log(`## ${label}\n${(r.stdout +
  r.stderr).trim()}\n`);
const go = (args) => spawnSync('node', [tool, ...args], { encoding: 'utf8',
  cwd: root });
const file = (name, v) => {
  const f = path.join(tmp, name);
  fs.writeFileSync(f, JSON.stringify(v));
  return f;
};

function init(signed, o = {}) {
  const a = ['init', order, '--signed', signed.join(','), '--job',
    o.job ?? 'client', '--scenario', o.scenario ?? 'new', '--read',
    'lab/visual-flow/business-read.md', '--read-by', 'strategist',
    '--read-signed-by', 'creative-director'];
  if (o.standIn) a.push('--stand-in', o.standIn, '--stand-in-by',
    'managing-director');
  console.log(go(a).stdout.trim() + '\n');
}
const step = (label, record, doc) => say(label, go(['step', order,
  file('rec.json', record), ...(doc ? ['--doc', file('doc.json', doc)]
    : [])]));
const pick = (label, p) => say(label, go(['pick', order,
  file('pick.json', p)]));
const motion = (label, c) => say(label, go(['motion', order,
  file('motion.json', c)]));
const build = (label) => say(label, go(['build', order,
  file('build.json', rec('website-build', { role: 'web-developer',
    kind: 'make' }))]));
const mk = (artifact, role, design) => rec(artifact, { role, kind: 'make',
  ...(design ? { design } : {}) });
const sign = (artifact, design) => rec(artifact,
  design ? { design } : {});

const concept = fixture('website-concept');
const pics = fixture('website-concept-pictures');
const council = fixture('council-record');
const ORDER5 = ['drum-glow', 'cup-layers', 'bean-path', 'quoz-map',
  'sack-skyline'];
const by = (role) => ({ name: 'A person', role });
const pk = (p, role = 'client') => ({ pick: p, order: [p, ...ORDER5
  .filter((x) => x !== p)], by: by(role) });
// signed before this unit's steps: the intake, brand, copy, plan, brief
const EARLY = ['brand-guidelines', 'website-copy', 'measurement-plan',
  'website-brief'];

console.log('# A. the client case (an upgrade of an existing site)\n');
init(['client-brief'], { scenario: 'upgrade' });
step('A1 the concept with no council record',
  mk('website-concept', 'creative-director'));
step('A2 the council record before the website study is signed',
  mk('council-record', 'creative-director'), council);
init(['client-brief', 'assessment-website', ...EARLY],
  { scenario: 'upgrade' });
const oneVendor = structuredClone(council);
oneVendor.body.members.forEach((m) => { m.vendor = 'anthropic'; });
oneVendor.body.timing.seconds = 410;
step('A3 a council on one vendor that ran 410 seconds',
  mk('council-record', 'creative-director'), oneVendor);
step('A4 the council record, three members, two vendors, 96 seconds',
  sign('council-record'), council);
const clientConcept = structuredClone(concept);
clientConcept.body.conceptReview = { job: 'client', shownToClient: false };
const SRC = ['client-brief', 'assessment-website', 'brand-guidelines',
  'website-brief'];
clientConcept.body.sourcesRead = SRC.map((source) => ({ source }));
step('A5 the concept, from the intake, the study and the council',
  sign('website-concept'), clientConcept);
step('A6 the pictures, shortlisted by the creative director',
  sign('website-concept-pictures'), pics);
pick('A7 the owner picks on a client job', pk('drum-glow', 'owner'));
pick('A8 a picture the director did not let through', pk('quoz-map'));
step('A9 pictures built before any pick', mk('website-visuals',
  'generation-specialist', 'drum-glow'));
motion('A10 the motion chosen before the pick', {
  motion: 'static', by: by('client') });
pick('A11 the client picks past the director\'s winner', pk('cup-layers'));
step('A12 the visuals built on the winner, not the pick',
  mk('website-visuals', 'generation-specialist', 'drum-glow'));
step('A13 the visuals built on the pick, signed',
  sign('website-visuals', 'cup-layers'));
motion('A14 the owner chooses the motion on a client job', {
  motion: 'animated', by: by('owner') });
motion('A15 a motion that is not offered', {
  motion: 'parallax', by: by('client') });
motion('A16 the client chooses static', { motion: 'static',
  by: by('client') });
step('A17 motion made for a static site', mk('website-motion',
  'web-developer', 'cup-layers'));
motion('A18 the client changes to animated', { motion: 'animated',
  by: by('client') });
build('A19 the build before the order is paid');
go(['paid', order]);
build('A20 paid, but the design and the motion are not signed');
step('A21 the design, signed', sign('website-design', 'cup-layers'));
build('A22 paid, the motion not signed (animated)');
step('A23 the motion, signed', sign('website-motion', 'cup-layers'));
build('A24 paid, everything signed: the build starts');

console.log('# B. the client case, a new site (no website study)\n');
init(['client-brief', ...EARLY]);
step('B1 the council record', sign('council-record'), council);
const cites = (list) => { const d = structuredClone(clientConcept);
  d.body.sourcesRead = ['client-brief', ...list].map((source) => ({
    source }));
  return d; };
step('B2 the concept leaves out the brand and the brief it could cite',
  sign('website-concept'), cites(['marketing-strategy']));
step('B3 the concept cites what is signed (brand, brief)',
  sign('website-concept'), cites(['brand-guidelines', 'website-brief']));
init(['client-brief']);
step('B4 intake and council only: strategy and brand are not required',
  sign('council-record'), council);
step('B5 the concept with nothing to cite',
  sign('website-concept'), cites([]));

console.log('# C. our own site: the owner picks; stand-in, no payment\n');
const own = structuredClone(concept);
const SUITE = { live: ['Marketing', 'Insurance Brokers'], coming: [
  'Projects Management', 'Legal', 'F&B', 'Event Management',
  'Facilities Management', 'Factories'], how: 'one wall of the suite' };
for (const c of own.body.landingConcepts) c.suite = SUITE;
own.body.sourcesRead = SRC.map((source) => ({ source }));
own.body.conceptReview = { job: 'agency-only',
  bench: 'lab/visual-flow/bench-fixture.json',
  ownerGo: { sheet: 'sheets/five-concepts.pdf', set: ['bean-path',
    'drum-glow', 'quoz-map', 'cup-layers', 'sack-skyline'],
  fingerprint: '7746eb63a07fd', by: { name: 'The owner', role: 'owner' },
  date: '2026-12-19' } };
init(['client-brief', 'assessment-website', ...EARLY],
  { job: 'agency-only', scenario: 'upgrade', standIn: 'lab/client-zero/'
    + 'work/brief.md' });
step('C1 the council record', sign('council-record'), council);
step('C2 the concept, with the owner\'s go on the five',
  sign('website-concept'), own);
step('C3 the pictures', sign('website-concept-pictures'), pics);
pick('C4 the client picks on our own site', pk('drum-glow', 'client'));
pick('C5 the owner picks', pk('drum-glow', 'owner'));
motion('C6 the owner chooses static', { motion: 'static',
  by: by('owner') });
step('C7 the visuals on the owner\'s pick, signed',
  sign('website-visuals', 'drum-glow'));
step('C8 the design', sign('website-design', 'drum-glow'));
build('C9 our own build, unpaid: the stand-in is recorded');
init(['client-brief', 'assessment-website', 'website-concept-pictures',
  'website-design', 'website-visuals', 'website-motion-choice',
  ...EARLY], { job: 'agency-only', scenario: 'upgrade' });
build('C10 our own site with no stand-in recorded, unpaid');
