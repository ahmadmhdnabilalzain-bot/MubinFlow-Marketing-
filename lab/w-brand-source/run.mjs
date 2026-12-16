// Live run of the brand source on website jobs (LEDGER 4lu, 4lc, 4kg):
// the real flow tool on temporary copies, no paid call.
//  A. an upgrade of an existing site: the brand (logo file, colours,
//     fonts) is taken from a real public UAE site, confirmed by the
//     client, and kept by the concept and the design.
//  B. a new business with no logo: the job records a linked logo order,
//     waits for it, and is released when the logo is approved.
// Run: node lab/w-brand-source/run.mjs > lab/w-brand-source/output.txt
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..', '..');
const tool = path.join(root, 'tools', 'visual-flow.mjs');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'brand-source-'));
const order = path.join(tmp, 'order.json');
const join = (v) => Array.isArray(v) ? v.map(join) : v && typeof v ===
  'object' ? (v.$lines ? v.$lines.map(join).join(' ') : Object.fromEntries(
    Object.entries(v).map(([k, x]) => [k, join(x)]))) : v;
const fixture = (id) => join(JSON.parse(fs.readFileSync(path.join(root,
  `packages/contract/tests/fixtures/marketing/${id}.json`), 'utf8')));
const go = (args) => spawnSync('node', [tool, ...args], { encoding: 'utf8',
  cwd: root });
const say = (label, r) => console.log(`## ${label}\n${(r.stdout +
  r.stderr).trim()}\n`);
const file = (name, v) => {
  const f = path.join(tmp, name);
  fs.writeFileSync(f, JSON.stringify(v));
  return f;
};
const rec = (artifact, o = {}) => ({ artifact, role: 'creative-director',
  kind: 'sign-off', orderFileVersion: 1, points: [], costUsd: 0,
  reviewFile: 'lab/gaps/U03/review.md', ...o });
const step = (label, record, doc) => say(label, go(['step', order,
  file('rec.json', record), ...(doc ? ['--doc', file('doc.json', doc)]
    : [])]));
const next = (label) => say(label, go(['next', order]));

// The brand of a real public UAE site, read on 16 Dec 2026 from its home
// page and stylesheet: the logo file it serves, the orange and grey its
// stylesheet uses most, and the font it names.
const SITE = 'https://www.ajmanbank.ae/site/';
const BRAND = { kind: 'existing', confirmedByClient: true,
  logo: { file: `${SITE}assets/img/logo/logo-gray.png`,
    from: 'current-site' },
  colours: [{ hex: 'FF5600', from: 'current-site' },
    { hex: '525356', from: 'current-site' }],
  fonts: [{ name: 'Atkinson Hyperlegible', from: 'current-site' }],
  tone: [{ note: 'plain, direct, accessible', from: 'client-upload' }] };
const SRC = ['client-brief', 'assessment-website', 'website-brief']
  .map((source) => ({ source }));
const council = fixture('council-record');
const base = fixture('website-concept');
const mine = (brand, o = {}) => {
  const d = structuredClone(base);
  d.body.conceptReview = { job: 'client', shownToClient: false };
  d.body.sourcesRead = SRC;
  d.body.landingConcepts.forEach((c) => {
    if (o.keep) {
      c.logo = brand.logo.file;
      c.palette = [...brand.colours.map((x) => x.hex),
        ...c.palette].slice(0, 8);
    }
  });
  return d;
};
const READ = ['--read', 'lab/visual-flow/business-read.md', '--read-by',
  'strategist', '--read-signed-by', 'creative-director'];
const init = (args) => console.log(go(['init', order, ...args])
  .stdout.trim() + '\n');

console.log('# A. an upgrade: the client has a brand, we keep it\n');
init(['--scenario', 'upgrade', '--brand', 'existing', '--brand-file',
  file('brand.json', BRAND), '--signed',
  'client-brief,assessment-website,website-visuals,website-copy', ...READ]);
next('A1 the next step with a confirmed brand');
step('A2 the council record', rec('council-record'), council);
step('A3 a concept that changes the palette and the logo',
  rec('website-concept'), mine(BRAND));
step('A4 a concept that keeps the logo and both brand colours',
  rec('website-concept'), mine(BRAND, { keep: true }));
const design = (colours, logo) => ({ body: { brand: { logo, colours } } });
step('A5 the design with a new logo and one colour', rec('website-design',
  { design: 'drum-glow' }), design(['FF5600'], 'new-logo.svg'));
const unconfirmed = { ...BRAND, confirmedByClient: false };
init(['--scenario', 'upgrade', '--brand', 'existing', '--brand-file',
  file('unconfirmed.json', unconfirmed), '--signed',
  'client-brief,assessment-website,council-record', ...READ]);
step('A6 the same brand, not yet confirmed by the client',
  rec('website-concept', { kind: 'make' }));

console.log('# B. a new business with no logo: the logo job first\n');
init(['--brand', 'none', '--logo-order', 'L-0007', '--signed',
  'client-brief,council-record', ...READ]);
next('B1 the website job waits on the linked logo order');
step('B2 the concept before any logo',
  rec('website-concept', { kind: 'make' }), mine({ kind: 'none' }));
const LOGO = { file: 'logo-job/final-mark.svg',
  colours: ['0F4C5C', 'E36414'], approvedBy: { role: 'client' } };
say('B3 a logo the client has not approved',
  go(['logo', order, file('l0.json', { ...LOGO,
    approvedBy: { role: 'creative-director' } })]));
say('B4 the logo job delivered and approved by the client',
  go(['logo', order, file('l1.json', LOGO)]));
next('B5 the next step once the logo is approved');
const kept = { kind: 'none' };
const own = mine(kept);
own.body.landingConcepts.forEach((c) => {
  c.logo = LOGO.file;
  c.palette = [...LOGO.colours, ...c.palette].slice(0, 8);
});
step('B6 the concept on the approved logo and its colours',
  rec('website-concept'), own);
